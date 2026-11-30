-- Local events for Find Challenges.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- Click Run with nothing highlighted. Safe to re-run.
--
-- RunSignup and Eventbrite stay in event_sources with status needs_review.
-- Do not call those APIs until each source has a key and a terms review.

create table if not exists public.event_sources (
  id text primary key,
  name text not null,
  status text not null,
  note text not null,
  constraint event_sources_status check (status in ('needs_review', 'ready', 'paused'))
);

comment on table public.event_sources is
  'Feed structure only. needs_review means the source is not connected. No listings are pulled from it.';

insert into public.event_sources (id, name, status, note)
values
  (
    'runsignup',
    'RunSignup',
    'needs_review',
    'Needs an API key and a terms review before race listings can be stored. Not connected.'
  ),
  (
    'eventbrite',
    'Eventbrite',
    'needs_review',
    'Needs an API key and a terms review before listings can be stored. Not connected.'
  )
on conflict (id) do update
set name = excluded.name,
    status = excluded.status,
    note = excluded.note;

create or replace function public.miles_between(
  lat1 double precision,
  lng1 double precision,
  lat2 double precision,
  lng2 double precision
)
returns numeric
language sql
immutable
as $$
  select case
    when lat1 is null or lng1 is null or lat2 is null or lng2 is null then null
    else round((
      3958.7613 * acos(least(1::double precision, greatest(-1::double precision,
        cos(radians(lat1)) * cos(radians(lat2)) * cos(radians(lng2) - radians(lng1))
        + sin(radians(lat1)) * sin(radians(lat2))
      )))
    )::numeric, 1)
  end;
$$;

create or replace function public.save_zip(p_zip text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  cleaned text := nullif(btrim(coalesce(p_zip, '')), '');
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'message', 'Sign in to continue.');
  end if;

  if cleaned is not null and cleaned !~ '^[0-9]{5}$' then
    return jsonb_build_object('ok', false, 'message', 'Use a 5-digit US zip code.');
  end if;

  update public.profiles
  set zip_code = cleaned
  where id = uid;

  return jsonb_build_object('ok', true, 'zip', cleaned);
end;
$$;

create or replace function public.suggest_event(
  p_name text,
  p_starts_at timestamptz,
  p_address text,
  p_zip text,
  p_latitude double precision,
  p_longitude double precision,
  p_description text,
  p_event_type text,
  p_mission_id uuid,
  p_is_free boolean,
  p_cost_cents integer,
  p_official_url text,
  p_recurrence text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  cleaned_name text := nullif(btrim(coalesce(p_name, '')), '');
  cleaned_address text := nullif(btrim(coalesce(p_address, '')), '');
  cleaned_zip text := nullif(btrim(coalesce(p_zip, '')), '');
  cleaned_description text := nullif(btrim(coalesce(p_description, '')), '');
  cleaned_url text := nullif(btrim(coalesce(p_official_url, '')), '');
  cleaned_type text := nullif(btrim(coalesce(p_event_type, '')), '');
  cleaned_recurrence text := coalesce(nullif(btrim(coalesce(p_recurrence, '')), ''), 'none');
  promo boolean;
  good_url boolean;
  next_status public.event_status;
  new_id uuid;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'message', 'Sign in to continue.');
  end if;

  if cleaned_name is null or char_length(cleaned_name) < 3 or char_length(cleaned_name) > 120 then
    return jsonb_build_object('ok', false, 'message', 'Give the event a name.');
  end if;

  if p_starts_at is null or p_starts_at < now() - interval '2 hours' or p_starts_at > now() + interval '2 years' then
    return jsonb_build_object('ok', false, 'message', 'Choose a date that has not already passed.');
  end if;

  if cleaned_address is null or char_length(cleaned_address) > 200 then
    return jsonb_build_object('ok', false, 'message', 'Add the address.');
  end if;

  if cleaned_zip is null or cleaned_zip !~ '^[0-9]{5}$' then
    return jsonb_build_object('ok', false, 'message', 'Use the event''s 5-digit US zip code.');
  end if;

  if p_latitude is null or p_longitude is null
    or p_latitude < -15 or p_latitude > 72
    or p_longitude < -180 or p_longitude > 146 then
    return jsonb_build_object('ok', false, 'message', 'Use a US zip code so the event can be placed.');
  end if;

  if cleaned_description is null or char_length(cleaned_description) > 600 then
    return jsonb_build_object('ok', false, 'message', 'Add a short description.');
  end if;

  if cleaned_type is null or cleaned_type not in ('run', 'walking_group', 'food_fair', 'bp_screening', 'other') then
    return jsonb_build_object('ok', false, 'message', 'Choose an event type.');
  end if;

  if cleaned_recurrence not in ('none', 'weekly', 'monthly') then
    return jsonb_build_object('ok', false, 'message', 'Choose how often it repeats.');
  end if;

  if p_mission_id is not null and not exists (
    select 1 from public.missions
    where id = p_mission_id and status in ('live', 'unlisted')
  ) then
    return jsonb_build_object('ok', false, 'message', 'Choose a challenge this event supports.');
  end if;

  if p_is_free is not true and p_cost_cents is not null and (p_cost_cents < 0 or p_cost_cents > 100000) then
    return jsonb_build_object('ok', false, 'message', 'Check the cost.');
  end if;

  if (
    select count(*) from public.events
    where suggested_by = uid and status = 'pending_review'
  ) >= 5 then
    return jsonb_build_object('ok', false, 'message', 'You already have 5 events waiting for review.');
  end if;

  promo := lower(cleaned_name || ' ' || cleaned_description) ~ '(supplement|coupon|discount code|buy now|shop now|% off|promo code|affiliate|limited-time|order now|sale price)';
  good_url := cleaned_url is not null
    and char_length(cleaned_url) <= 500
    and cleaned_url ~* '^https://[a-z0-9]([a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}(/[^[:space:]]*)?$';
  next_status := case when good_url and not promo then 'live'::public.event_status else 'pending_review'::public.event_status end;

  insert into public.events (
    name,
    starts_at,
    address,
    zip_code,
    latitude,
    longitude,
    description,
    event_type,
    mission_id,
    is_free,
    cost_cents,
    official_url,
    recurrence,
    status,
    source,
    suggested_by
  )
  values (
    cleaned_name,
    p_starts_at,
    cleaned_address,
    cleaned_zip,
    p_latitude,
    p_longitude,
    cleaned_description,
    cleaned_type::public.event_type,
    p_mission_id,
    coalesce(p_is_free, true),
    case when coalesce(p_is_free, true) then null else p_cost_cents end,
    cleaned_url,
    cleaned_recurrence::public.event_recurrence,
    next_status,
    'member',
    uid
  )
  returning id into new_id;

  return jsonb_build_object(
    'ok', true,
    'id', new_id,
    'status', next_status,
    'message', case
      when next_status = 'live' then 'Your event is listed.'
      else 'Thanks. A reviewer will check this before it is listed.'
    end
  );
end;
$$;

create or replace function public.set_event_rsvp(p_event_id uuid, p_action text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  event public.events%rowtype;
  mission_name text;
  occurrence timestamptz;
  log_day date;
  enrollment uuid;
  counted boolean := false;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'message', 'Sign in to continue.');
  end if;

  if p_action not in ('going', 'went', 'clear') then
    return jsonb_build_object('ok', false, 'message', 'That action is not available.');
  end if;

  select * into event from public.events where id = p_event_id;

  if event.id is null or event.status <> 'live' then
    return jsonb_build_object('ok', false, 'message', 'That event is not listed.');
  end if;

  occurrence := event.starts_at;

  if event.recurrence = 'weekly' and occurrence < now() then
    occurrence := event.starts_at + (
      floor(extract(epoch from (now() - event.starts_at)) / (7 * 86400)) * interval '7 days'
    );
  elsif event.recurrence = 'monthly' and occurrence < now() then
    while occurrence + interval '1 month' <= now() loop
      occurrence := occurrence + interval '1 month';
    end loop;
  end if;

  if p_action = 'clear' then
    delete from public.event_rsvps
    where event_id = event.id and member_id = uid and status = 'going';
    return jsonb_build_object('ok', true, 'message', 'You are no longer marked going.');
  end if;

  if p_action = 'going' then
    if event.recurrence = 'none' and exists (
      select 1 from public.event_rsvps
      where event_id = event.id and member_id = uid and status = 'went'
    ) then
      return jsonb_build_object('ok', false, 'message', 'You already saved that you went.');
    end if;

    if event.recurrence = 'none' and event.starts_at < now() - interval '12 hours' then
      return jsonb_build_object('ok', false, 'message', 'That event has already passed.');
    end if;

    insert into public.event_rsvps (event_id, member_id, status)
    values (event.id, uid, 'going')
    on conflict (event_id, member_id) do update
    set status = 'going';

    return jsonb_build_object('ok', true, 'message', 'You are going.');
  end if;

  if not exists (
    select 1 from public.event_rsvps
    where event_id = event.id and member_id = uid and status = 'going'
  ) then
    return jsonb_build_object('ok', false, 'message', 'Mark that you are going before the event.');
  end if;

  if occurrence > now() + interval '12 hours' then
    return jsonb_build_object('ok', false, 'message', 'That event has not happened yet.');
  end if;

  if now() - occurrence > interval '14 days' then
    return jsonb_build_object('ok', false, 'message', 'That event is no longer waiting for a check-in.');
  end if;

  update public.event_rsvps
  set status = 'went'
  where event_id = event.id and member_id = uid;

  if event.mission_id is not null then
    select missions.name into mission_name
    from public.missions
    where id = event.mission_id and status in ('live', 'unlisted');

    select enrollments.id into enrollment
    from public.enrollments
    where member_id = uid
      and mission_id = event.mission_id
      and status = 'active'
    order by started_at desc
    limit 1;

    if enrollment is not null then
      log_day := (occurrence at time zone 'America/Los_Angeles')::date;
      begin
        insert into public.daily_logs (enrollment_id, log_date)
        values (enrollment, log_day)
        on conflict (enrollment_id, log_date) do nothing;
        counted := true;
      exception
        when sqlstate 'P0001' then
          counted := false;
      end;
    end if;
  end if;

  return jsonb_build_object(
    'ok', true,
    'counted', counted,
    'message', case
      when counted then 'Saved. This day counts toward ' || coalesce(mission_name, 'that challenge') || '.'
      when event.mission_id is null then 'Saved.'
      when enrollment is null then 'Saved. Start that challenge if you want this day to count.'
      else 'Saved. That day is outside the challenge, so it is not counted.'
    end
  );
end;
$$;

create or replace function public.nearby_events(
  p_latitude double precision,
  p_longitude double precision
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'message', 'Sign in to continue.');
  end if;

  if p_latitude is not null and (p_latitude < -15 or p_latitude > 72 or p_longitude < -180 or p_longitude > 146) then
    return jsonb_build_object('ok', false, 'message', 'That zip code could not be placed.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'events', coalesce((
      select jsonb_agg(row_to_json(listed))
      from (
        select
          events.id,
          events.name,
          events.starts_at as "startsAt",
          events.address,
          events.zip_code as zip,
          events.description,
          events.event_type as "eventType",
          events.mission_id as "missionId",
          case
            when missions.status in ('live', 'unlisted') then missions.name
            else null
          end as "missionName",
          case
            when missions.status in ('live', 'unlisted') then missions.slug
            else null
          end as "missionSlug",
          coalesce(public.condition_slugs(events.mission_id), '[]'::jsonb) as conditions,
          events.is_free as "isFree",
          events.cost_cents as "costCents",
          events.official_url as "officialUrl",
          events.recurrence,
          events.status,
          case
            when p_latitude is null then null
            else public.miles_between(p_latitude, p_longitude, events.latitude, events.longitude)
          end as "distanceMiles",
          (
            select count(*)
            from public.event_rsvps
            where event_rsvps.event_id = events.id
              and event_rsvps.status = 'going'
          ) as "goingCount",
          (
            select event_rsvps.status
            from public.event_rsvps
            where event_rsvps.event_id = events.id
              and event_rsvps.member_id = uid
          ) as "myStatus",
          events.suggested_by = uid as mine
        from public.events
        left join public.missions on missions.id = events.mission_id
        where events.status in ('live', 'pending_review')
          and (
            (
              events.status = 'live'
              and p_latitude is not null
              and events.latitude is not null
              and public.miles_between(p_latitude, p_longitude, events.latitude, events.longitude) <= 30
              and (
                events.recurrence <> 'none'
                or events.starts_at >= now() - interval '12 hours'
              )
            )
            or (events.suggested_by = uid and events.status in ('live', 'pending_review'))
            or (
              events.status = 'live'
              and exists (
                select 1 from public.event_rsvps
                where event_rsvps.event_id = events.id
                  and event_rsvps.member_id = uid
              )
              and (
                events.recurrence <> 'none'
                or events.starts_at >= now() - interval '14 days'
              )
            )
          )
        order by
          (events.suggested_by = uid) desc,
          public.miles_between(p_latitude, p_longitude, events.latitude, events.longitude) nulls last,
          events.starts_at
        limit 100
      ) listed
    ), '[]'::jsonb)
  );
end;
$$;

alter table public.event_sources enable row level security;

drop policy if exists event_sources_staff on public.event_sources;
create policy event_sources_staff on public.event_sources
  for select using (public.is_moderator());

revoke all on table public.event_sources from public, anon, authenticated;
grant select on table public.event_sources to authenticated;
grant select, insert, update, delete on table public.event_sources to service_role;

revoke all on function public.miles_between(double precision, double precision, double precision, double precision) from public, anon, authenticated;
revoke all on function public.save_zip(text) from public, anon, authenticated;
revoke all on function public.suggest_event(text, timestamptz, text, text, double precision, double precision, text, text, uuid, boolean, integer, text, text) from public, anon, authenticated;
revoke all on function public.set_event_rsvp(uuid, text) from public, anon, authenticated;
revoke all on function public.nearby_events(double precision, double precision) from public, anon, authenticated;

grant execute on function public.miles_between(double precision, double precision, double precision, double precision) to authenticated;
grant execute on function public.save_zip(text) to authenticated;
grant execute on function public.suggest_event(text, timestamptz, text, text, double precision, double precision, text, text, uuid, boolean, integer, text, text) to authenticated;
grant execute on function public.set_event_rsvp(uuid, text) to authenticated;
grant execute on function public.nearby_events(double precision, double precision) to authenticated;

notify pgrst, 'reload schema';
