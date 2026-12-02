-- Engagement: reminders that send, anonymous "with you" counts, season cohorts,
-- and recent anonymous Proof Board wins.
-- Paste this whole file in the testing project SQL editor (id starts with mwxc).
-- Safe to re-run.
-- Does not publish medical copy. Pro and affiliates stay off.

-- Reminder timezone + send ledger ---------------------------------------------

alter table public.profiles
  add column if not exists reminder_timezone text;

alter table public.profiles
  drop constraint if exists profiles_reminder_timezone_shape;

alter table public.profiles
  add constraint profiles_reminder_timezone_shape
  check (
    reminder_timezone is null
    or reminder_timezone ~ '^[A-Za-z0-9_/+-]{1,64}$'
  );

update public.profiles
set reminder_timezone = 'America/Los_Angeles'
where reminder_time is not null
  and reminder_timezone is null;

create table if not exists public.reminder_sends (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles (id) on delete cascade,
  send_date date not null,
  send_hhmm text not null,
  channel text not null,
  mission_slug text,
  created_at timestamptz not null default now(),
  constraint reminder_sends_hhmm check (send_hhmm ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  constraint reminder_sends_channel check (channel in ('email', 'push')),
  constraint reminder_sends_once unique (member_id, send_date, channel)
);

alter table public.reminder_sends enable row level security;

revoke all on table public.reminder_sends from public, anon, authenticated;
grant select, insert, update, delete on table public.reminder_sends to service_role;

create or replace function public.set_reminder(p_time text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  cleaned text := nullif(btrim(coalesce(p_time, '')), '');
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if cleaned is null then
    update public.profiles
    set reminder_time = null
    where id = uid;
    return jsonb_build_object('ok', true, 'reminder', null);
  end if;

  if cleaned !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose a time like 7:30.');
  end if;

  update public.profiles
  set
    reminder_time = cleaned::time,
    reminder_timezone = coalesce(nullif(btrim(reminder_timezone), ''), 'America/Los_Angeles')
  where id = uid;

  return jsonb_build_object('ok', true, 'reminder', cleaned);
end;
$$;

-- Due reminder rows for the hourly cron (service_role only).
-- p_hhmm may be HH:00; any reminder in that hour is due once per local day.
create or replace function public.due_reminders(p_local_date date, p_hhmm text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cleaned text := nullif(btrim(coalesce(p_hhmm, '')), '');
  hour_text text;
begin
  if cleaned is null or cleaned !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then
    return jsonb_build_object('ok', false, 'message', 'Choose a time like 07:30.');
  end if;

  if p_local_date is null then
    return jsonb_build_object('ok', false, 'message', 'Missing local date.');
  end if;

  hour_text := split_part(cleaned, ':', 1);

  return jsonb_build_object(
    'ok', true,
    'members', coalesce((
      select jsonb_agg(item order by item->>'memberId')
      from (
        select jsonb_build_object(
          'memberId', profiles.id,
          'email', users.email,
          'reminder', to_char(profiles.reminder_time, 'HH24:MI'),
          'timezone', coalesce(profiles.reminder_timezone, 'America/Los_Angeles'),
          'missionSlug', active.slug,
          'missionName', active.name
        ) as item
        from public.profiles
        join auth.users users on users.id = profiles.id
        left join lateral (
          select missions.slug, missions.name
          from public.enrollments
          join public.missions on missions.id = enrollments.mission_id
          where enrollments.member_id = profiles.id
            and enrollments.status = 'active'
          order by enrollments.started_at desc
          limit 1
        ) active on true
        where profiles.reminder_time is not null
          and to_char(profiles.reminder_time, 'HH24') = hour_text
          and profiles.suspended_at is null
          and users.email is not null
          and not exists (
            select 1
            from public.reminder_sends
            where reminder_sends.member_id = profiles.id
              and reminder_sends.send_date = p_local_date
              and reminder_sends.channel = 'email'
          )
      ) due
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.record_reminder_send(
  p_member_id uuid,
  p_local_date date,
  p_hhmm text,
  p_channel text,
  p_mission_slug text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_channel is distinct from 'email' and p_channel is distinct from 'push' then
    return jsonb_build_object('ok', false, 'message', 'Unknown channel.');
  end if;

  insert into public.reminder_sends (member_id, send_date, send_hhmm, channel, mission_slug)
  values (p_member_id, p_local_date, p_hhmm, p_channel, nullif(btrim(coalesce(p_mission_slug, '')), ''))
  on conflict (member_id, send_date, channel) do nothing;

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.due_reminders(date, text) from public, anon, authenticated;
revoke all on function public.record_reminder_send(uuid, date, text, text, text) from public, anon, authenticated;
grant execute on function public.due_reminders(date, text) to service_role;
grant execute on function public.record_reminder_send(uuid, date, text, text, text) to service_role;
grant execute on function public.set_reminder(text) to authenticated;

-- Anonymous challenge presence ------------------------------------------------

create or replace function public.challenge_with_you(p_mission_id uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer
  from public.enrollments
  where mission_id = p_mission_id
    and status = 'active';
$$;

create or replace function public.challenge_checked_in_today(p_mission_id uuid, p_today date)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer
  from public.daily_logs
  join public.enrollments on enrollments.id = daily_logs.enrollment_id
  where enrollments.mission_id = p_mission_id
    and enrollments.status = 'active'
    and daily_logs.log_date = p_today;
$$;

revoke all on function public.challenge_with_you(uuid) from public;
revoke all on function public.challenge_checked_in_today(uuid, date) from public;
grant execute on function public.challenge_with_you(uuid) to authenticated;
grant execute on function public.challenge_checked_in_today(uuid, date) to authenticated;

create or replace function public.browse_missions()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_active_member() then
    return '[]'::jsonb;
  end if;

  return coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'id', missions.id,
        'slug', missions.slug,
        'name', missions.name,
        'type', missions.type,
        'category', missions.category,
        'rows', missions.browse_rows,
        'target', missions.target_metric,
        'days', missions.duration_days,
        'difficulty', missions.difficulty,
        'conditions', public.condition_slugs(missions.id),
        'copyApproved', missions.content_review_status = 'approved',
        'withYou', public.challenge_with_you(missions.id)
      )
      order by missions.name
    )
    from public.missions
    where status in ('live', 'unlisted')
  ), '[]'::jsonb);
end;
$$;

create or replace function public.my_missions()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  today date := (timezone('America/Los_Angeles', now()))::date;
begin
  if uid is null or not public.is_active_member() then
    return '[]'::jsonb;
  end if;

  return coalesce((
    select jsonb_agg(item order by item->>'status', item->>'startedAt' desc)
    from (
      select jsonb_build_object(
        'id', enrollments.id,
        'missionId', missions.id,
        'slug', missions.slug,
        'name', missions.name,
        'target', missions.target_metric,
        'conditions', public.condition_slugs(missions.id),
        'durationDays', missions.duration_days,
        'type', missions.type,
        'status', enrollments.status,
        'startedAt', enrollments.started_at,
        'endedAt', enrollments.ended_at,
        'share', enrollments.share_results,
        'resultTag', enrollments.result_tag,
        'logDates', coalesce((
          select jsonb_agg(daily_logs.log_date order by daily_logs.log_date)
          from public.daily_logs
          where daily_logs.enrollment_id = enrollments.id
        ), '[]'::jsonb),
        'checkInWeeks', coalesce((
          select jsonb_agg(check_ins.week_number order by check_ins.week_number)
          from public.check_ins
          where check_ins.enrollment_id = enrollments.id
        ), '[]'::jsonb),
        'withYou', public.challenge_with_you(missions.id),
        'checkedInToday', public.challenge_checked_in_today(missions.id, today)
      ) as item
      from public.enrollments
      join public.missions on missions.id = enrollments.mission_id
      where enrollments.member_id = uid
    ) listed
  ), '[]'::jsonb);
end;
$$;

create or replace function public.mark_done(p_enrollment_id uuid, p_today date)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  mission uuid;
  checked integer := 0;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if p_today is null or p_today < current_date - 1 or p_today > current_date + 1 then
    return jsonb_build_object('ok', false, 'code', 'bad_date', 'message', 'That date does not look right.');
  end if;

  select mission_id into mission
  from public.enrollments
  where id = p_enrollment_id and member_id = uid and status = 'active';

  if mission is null then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That mission is not active.');
  end if;

  insert into public.daily_logs (enrollment_id, log_date)
  values (p_enrollment_id, p_today)
  on conflict (enrollment_id, log_date) do nothing;

  checked := public.challenge_checked_in_today(mission, p_today);

  return jsonb_build_object('ok', true, 'checkedInToday', checked);
end;
$$;

grant execute on function public.browse_missions() to authenticated;
grant execute on function public.my_missions() to authenticated;
grant execute on function public.mark_done(uuid, date) to authenticated;

-- Season cohort counts --------------------------------------------------------

create or replace function public.season_cohorts()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_active_member() then
    return '[]'::jsonb;
  end if;

  return coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'seasonId', seasons.id,
        'slug', seasons.slug,
        'enrolled', (
          select count(*)::integer
          from public.season_entries
          where season_entries.season_id = seasons.id
        )
      )
      order by seasons.starts_on
    )
    from public.seasons
  ), '[]'::jsonb);
end;
$$;

revoke all on function public.season_cohorts() from public;
grant execute on function public.season_cohorts() to authenticated;

-- Recent anonymous proof wins -------------------------------------------------

create or replace function public.recent_proof_wins()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_active_member() then
    return '[]'::jsonb;
  end if;

  return coalesce((
    select jsonb_agg(item order by item->>'endedAt' desc)
    from (
      select jsonb_build_object(
        'missionSlug', missions.slug,
        'missionName', missions.name,
        'target', missions.target_metric,
        'absolute', change.absolute,
        'diastolicAbsolute', change.diastolic_absolute,
        'percent', change.pct,
        'endedAt', enrollments.ended_at
      ) as item
      from public.enrollments
      join public.missions on missions.id = enrollments.mission_id
      cross join lateral public.pooled_change(enrollments.id) change
      where enrollments.status = 'completed'
        and enrollments.share_results is true
        and enrollments.ended_at is not null
        and change.absolute is not null
      order by enrollments.ended_at desc
      limit 12
    ) wins
  ), '[]'::jsonb);
end;
$$;

revoke all on function public.recent_proof_wins() from public;
grant execute on function public.recent_proof_wins() to authenticated;

notify pgrst, 'reload schema';
