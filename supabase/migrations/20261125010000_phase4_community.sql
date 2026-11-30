-- Collective Proof — Phase 4 community experiments, flags, and the review desk.
-- Safe to run again. Run this whole file in the TESTING project
-- (id starts with mwxc and ends with kiyv).
-- SQL Editor → paste the entire file → Run with nothing highlighted.
-- Do not run the Phase 1 foundation again.
--
-- This file also sets the testing user dmangels to admin when that
-- username exists and is not already an admin. It does not approve the
-- 10 science-backed mission instructions.

alter table public.missions add column if not exists amount_note text;
alter table public.missions add column if not exists idea_source text;
alter table public.missions add column if not exists triage_lane text;
alter table public.missions add column if not exists triage_reason text;
alter table public.missions add column if not exists hidden_from public.mission_status;
alter table public.missions add column if not exists grade_public boolean not null default false;

alter table public.events add column if not exists hidden_from public.event_status;
alter table public.events add column if not exists staff_note text;

alter table public.ratings add column if not exists hold_reason text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'missions_idea_source') then
    alter table public.missions
      add constraint missions_idea_source
      check (idea_source is null or idea_source in ('study', 'doctor', 'article', 'personal'));
  end if;

  if not exists (select 1 from pg_constraint where conname = 'missions_triage_lane') then
    alter table public.missions
      add constraint missions_triage_lane
      check (triage_lane is null or triage_lane in ('green', 'yellow', 'red'));
  end if;

  if not exists (select 1 from pg_constraint where conname = 'missions_amount_note') then
    alter table public.missions
      add constraint missions_amount_note
      check (amount_note is null or char_length(amount_note) <= 200);
  end if;

  if not exists (select 1 from pg_constraint where conname = 'missions_triage_reason') then
    alter table public.missions
      add constraint missions_triage_reason
      check (triage_reason is null or char_length(triage_reason) <= 400);
  end if;

  if not exists (select 1 from pg_constraint where conname = 'ratings_hold_reason_length') then
    alter table public.ratings
      add constraint ratings_hold_reason_length
      check (hold_reason is null or char_length(hold_reason) <= 300);
  end if;
end $$;

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  constraint notifications_body check (char_length(body) between 1 and 500)
);

alter table public.notifications enable row level security;

drop policy if exists notifications_select_own on public.notifications;
create policy notifications_select_own
  on public.notifications
  for select
  to authenticated
  using (member_id = auth.uid());

grant select on table public.notifications to authenticated;
revoke insert, update, delete on table public.notifications from anon, authenticated;

-- Members flag through a function so three flags hide the item in the database.
revoke insert on table public.flags from authenticated;

create or replace function public.slugify(p_name text)
returns text
language sql
immutable
as $$
  select left(
    coalesce(
      nullif(trim(both '-' from regexp_replace(lower(coalesce(p_name, '')), '[^a-z0-9]+', '-', 'g')), ''),
      'experiment'
    ),
    60
  );
$$;

create or replace function public.notify_member(p_member uuid, p_body text, p_href text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_member is null or nullif(btrim(p_body), '') is null then
    return;
  end if;

  insert into public.notifications (member_id, body, href)
  values (p_member, left(btrim(p_body), 500), nullif(btrim(p_href), ''));
end;
$$;

create or replace function public.staff_audit(
  p_action text,
  p_type text,
  p_id uuid,
  p_details jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_moderator() then
    raise exception 'not allowed';
  end if;

  insert into public.audit_log (actor_id, action, target_type, target_id, details)
  values (auth.uid(), p_action, p_type, p_id, coalesce(p_details, '{}'::jsonb));
end;
$$;

create or replace function public.promote_community_experiment(p_mission_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  mission public.missions%rowtype;
  members integer;
begin
  select * into mission
  from public.missions
  where id = p_mission_id;

  if not found or mission.type <> 'community' or mission.status <> 'unlisted' then
    return;
  end if;

  select count(distinct enrollments.member_id)::integer into members
  from public.enrollments
  where enrollments.mission_id = p_mission_id;

  if coalesce(members, 0) < 10 then
    return;
  end if;

  update public.missions
  set status = 'live'
  where id = p_mission_id
    and status = 'unlisted';

  perform public.notify_member(
    mission.proposer_id,
    'Your experiment is public. 10 members have joined.',
    '/missions/' || mission.slug
  );
end;
$$;

-- Letter grades can be published without publishing the draft instructions.
create or replace function public.score_for_mission(p_mission_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  mission public.missions%rowtype;
  stars numeric;
  star_count integer;
  science text;
begin
  select * into mission from public.missions where id = p_mission_id;

  if not found then
    return '{}'::jsonb;
  end if;

  select round(avg(ratings.stars)::numeric, 1), count(*)::integer
  into stars, star_count
  from public.ratings
  join public.enrollments on enrollments.id = ratings.enrollment_id
  where enrollments.mission_id = mission.id
    and ratings.hidden is not true;

  if coalesce(star_count, 0) = 0 then
    stars := null;
  end if;

  if mission.type = 'community' then
    science := 'not_studied';
  elsif mission.grade_public
    and mission.science_grade::text in ('A', 'B', 'C', 'D')
    and coalesce(mission.science_note, '') not ilike '%draft%'
    and coalesce(mission.science_note, '') not ilike '%sample%'
  then
    science := mission.science_grade::text;
  else
    science := 'in_review';
  end if;

  return jsonb_build_object(
    'science', science,
    'stars', stars,
    'starCount', coalesce(star_count, 0),
    'lowerIsBetter', mission.target_metric is distinct from 'hdl',
    'clean', public.pooled_stats(mission.id, 'clean'),
    'combo', public.pooled_stats(mission.id, 'combo')
  );
end;
$$;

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
        'copyApproved', missions.content_review_status = 'approved'
      )
      order by missions.name
    )
    from public.missions
    where (
      missions.type = 'science_backed' and missions.status in ('live', 'unlisted')
    ) or (
      missions.type = 'community' and missions.status = 'live'
    )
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
        'type', missions.type,
        'target', missions.target_metric,
        'conditions', public.condition_slugs(missions.id),
        'durationDays', missions.duration_days,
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
        ), '[]'::jsonb)
      ) as item
      from public.enrollments
      join public.missions on missions.id = enrollments.mission_id
      where enrollments.member_id = uid
    ) listed
  ), '[]'::jsonb);
end;
$$;

create or replace function public.mission_detail(p_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  mission public.missions%rowtype;
  enrollment public.enrollments%rowtype;
  has_enrollment boolean := false;
  approved boolean;
  show_note boolean;
  reminder time;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  select * into mission
  from public.missions
  where slug = p_slug
    and (
      status in ('live', 'unlisted')
      or proposer_id = uid
      or public.is_moderator()
      or exists (
        select 1
        from public.enrollments
        where enrollments.member_id = uid
          and enrollments.mission_id = missions.id
      )
    );

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing');
  end if;

  approved := mission.content_review_status = 'approved';
  show_note := mission.grade_public
    and coalesce(mission.science_note, '') not ilike '%draft%'
    and coalesce(mission.science_note, '') not ilike '%sample%';

  select reminder_time into reminder
  from public.profiles
  where id = uid;

  select * into enrollment
  from public.enrollments
  where member_id = uid
    and mission_id = mission.id
  order by (status = 'active') desc, started_at desc
  limit 1;

  has_enrollment := found;

  return jsonb_build_object(
    'ok', true,
    'reminder', to_char(reminder, 'HH24:MI'),
    'mission', jsonb_build_object(
      'id', mission.id,
      'slug', mission.slug,
      'name', mission.name,
      'type', mission.type,
      'category', mission.category,
      'target', mission.target_metric,
      'days', mission.duration_days,
      'difficulty', mission.difficulty,
      'conditions', public.condition_slugs(mission.id),
      'copyApproved', approved,
      'status', mission.status,
      'steps', case
        when mission.type = 'community' then mission.how_it_works
        when approved then mission.how_it_works
        else '[]'::jsonb
      end,
      'doctorWarning', case when approved then mission.doctor_warning else null end,
      'scienceGrade', case
        when mission.grade_public then mission.science_grade::text
        when approved then mission.science_grade::text
        else null
      end,
      'scienceNote', case
        when show_note then mission.science_note
        when approved then mission.science_note
        else null
      end,
      'cost', case when approved then mission.estimated_cost else null end,
      'proposer', case
        when mission.type = 'community' then (
          select profiles.username from public.profiles where profiles.id = mission.proposer_id
        )
        else null
      end,
      'amount', case when mission.type = 'community' then mission.amount_note else null end,
      'ideaSource', case when mission.type = 'community' then mission.idea_source else null end,
      'memberCount', (
        select count(distinct enrollments.member_id)::integer
        from public.enrollments
        where enrollments.mission_id = mission.id
      ),
      'flaggedByMe', exists (
        select 1
        from public.flags
        where flags.member_id = uid
          and flags.target_type = 'mission'
          and flags.target_id = mission.id
      )
    ),
    'enrollment', case when has_enrollment then jsonb_build_object(
      'id', enrollment.id,
      'status', enrollment.status,
      'startedAt', enrollment.started_at,
      'endedAt', enrollment.ended_at,
      'share', enrollment.share_results,
      'resultTag', enrollment.result_tag,
      'logDates', coalesce((
        select jsonb_agg(daily_logs.log_date order by daily_logs.log_date)
        from public.daily_logs
        where daily_logs.enrollment_id = enrollment.id
      ), '[]'::jsonb),
      'checkInWeeks', coalesce((
        select jsonb_agg(check_ins.week_number order by check_ins.week_number)
        from public.check_ins
        where check_ins.enrollment_id = enrollment.id
      ), '[]'::jsonb)
    ) else null end,
    'readings', case when has_enrollment then coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'metric', readings.metric,
          'value', readings.value,
          'unit', readings.unit,
          'measuredAt', readings.measured_at,
          'enteredAt', readings.entered_at
        )
        order by readings.measured_at desc
      )
      from public.readings
      where readings.member_id = uid
        and (
          readings.enrollment_id = enrollment.id
          or (
            readings.enrollment_id is null
            and readings.measured_at >= enrollment.started_at - interval '30 days'
            and readings.measured_at <= coalesce(enrollment.ended_at, now())
          )
        )
    ), '[]'::jsonb) else '[]'::jsonb end
  );
end;
$$;

create or replace function public.start_mission(p_mission_id uuid, p_share boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  slug text;
  new_id uuid;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  select missions.slug into slug
  from public.missions
  where id = p_mission_id
    and status in ('live', 'unlisted');

  if slug is null then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That mission is not available.');
  end if;

  if exists (
    select 1
    from public.enrollments
    where member_id = uid
      and mission_id = p_mission_id
      and status = 'active'
  ) then
    return jsonb_build_object('ok', false, 'code', 'already_active', 'message', 'You already started this mission.');
  end if;

  insert into public.enrollments (member_id, mission_id, share_results)
  values (uid, p_mission_id, coalesce(p_share, false))
  returning id into new_id;

  perform public.promote_community_experiment(p_mission_id);

  return jsonb_build_object('ok', true, 'enrollmentId', new_id, 'slug', slug);
end;
$$;

create or replace function public.review_catalog()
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
    select jsonb_agg(entry order by entry->>'name')
    from (
      select jsonb_build_object(
        'kind', 'mission',
        'id', missions.id,
        'slug', missions.slug,
        'name', missions.name,
        'category', missions.category::text,
        'type', missions.type::text,
        'conditions', public.condition_slugs(missions.id),
        'target', missions.target_metric,
        'drugClass', null,
        'score', public.score_for_mission(missions.id)
      ) as entry
      from public.missions
      where (
        missions.type = 'science_backed' and missions.status in ('live', 'unlisted')
      ) or (
        missions.type = 'community' and missions.status = 'live'
      )
      union all
      select jsonb_build_object(
        'kind', 'item',
        'id', review_items.id,
        'slug', review_items.slug,
        'name', review_items.name,
        'category', review_items.category::text,
        'type', 'review',
        'conditions', coalesce((
          select jsonb_build_array(conditions.slug)
          from public.conditions
          where conditions.id = review_items.condition_id
        ), '[]'::jsonb),
        'target', coalesce(review_items.target_metric, 'other'),
        'drugClass', case
          when review_items.drug_class is null or review_items.drug_class ilike '%draft%' then null
          else review_items.drug_class
        end,
        'score', public.score_for_item(review_items.id)
      )
      from public.review_items
    ) listed
  ), '[]'::jsonb);
end;
$$;

create or replace function public.similar_missions(p_name text, p_except uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  term text := lower(btrim(coalesce(p_name, '')));
  safe text;
begin
  if uid is null or not public.is_active_member() or length(term) < 3 then
    return '[]'::jsonb;
  end if;

  safe := replace(replace(replace(term, '\', ''), '%', ''), '_', '');

  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'name', found.name,
      'slug', found.slug,
      'status', found.status
    ))
    from (
      select missions.name, missions.slug, missions.status
      from public.missions
      where (p_except is null or missions.id <> p_except)
        and (
          missions.status = 'live'
          or (missions.proposer_id = uid and missions.status in ('draft', 'unlisted'))
        )
        and (
          lower(missions.name) = term
          or (length(safe) >= 4 and lower(missions.name) like '%' || safe || '%')
        )
      order by missions.name
      limit 5
    ) found
  ), '[]'::jsonb);
end;
$$;

create or replace function public.my_proposals()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  return jsonb_build_object(
    'ok', true,
    'notes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', notes.id,
        'body', notes.body,
        'href', notes.href
      ) order by notes.created_at desc)
      from public.notifications notes
      where notes.member_id = uid
        and notes.read_at is null
    ), '[]'::jsonb),
    'proposals', coalesce((
      select jsonb_agg(item order by item->>'createdAt' desc)
      from (
        select jsonb_build_object(
          'id', missions.id,
          'slug', missions.slug,
          'name', missions.name,
          'status', missions.status,
          'lane', missions.triage_lane,
          'reason', missions.triage_reason,
          'createdAt', missions.created_at,
          'memberCount', (
            select count(distinct enrollments.member_id)::integer
            from public.enrollments
            where enrollments.mission_id = missions.id
          ),
          'what', missions.instructions,
          'amount', coalesce(missions.amount_note, ''),
          'days', missions.duration_days,
          'target', missions.target_metric,
          'source', coalesce(missions.idea_source, 'personal'),
          'condition', coalesce(public.condition_slugs(missions.id)->>0, 'blood_pressure'),
          'score', public.score_for_mission(missions.id)
        ) as item
        from public.missions
        where missions.proposer_id = uid
          and missions.type = 'community'
      ) listed
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.mark_notes()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    return jsonb_build_object('ok', false, 'message', 'Sign in to continue.');
  end if;

  update public.notifications
  set read_at = now()
  where member_id = uid
    and read_at is null;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.withdraw_proposal(p_mission_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  mission public.missions%rowtype;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'message', 'Sign in to continue.');
  end if;

  select * into mission
  from public.missions
  where id = p_mission_id
    and proposer_id = uid
    and type = 'community';

  if not found then
    return jsonb_build_object('ok', false, 'message', 'That proposal was not found.');
  end if;

  if mission.status = 'live' then
    return jsonb_build_object('ok', false, 'message', 'A public experiment can only be removed by a reviewer.');
  end if;

  if mission.status not in ('draft', 'unlisted') then
    return jsonb_build_object('ok', false, 'message', 'This proposal is already closed.');
  end if;

  update public.missions
  set status = 'rejected',
      triage_lane = null,
      triage_reason = 'You withdrew this proposal.'
  where id = mission.id;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.flag_content(p_type text, p_id uuid, p_reason text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  flags_count integer;
  mission public.missions%rowtype;
  rating public.ratings%rowtype;
  event public.events%rowtype;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'message', 'Sign in to continue.');
  end if;

  if p_type not in ('mission', 'event', 'review') or p_id is null then
    return jsonb_build_object('ok', false, 'message', 'That item was not found.');
  end if;

  if p_reason is not null and char_length(btrim(p_reason)) > 300 then
    return jsonb_build_object('ok', false, 'message', 'Keep the note under 300 characters.');
  end if;

  if p_type = 'mission' then
    select * into mission from public.missions where id = p_id and status in ('live', 'unlisted', 'hidden');
    if not found then
      return jsonb_build_object('ok', false, 'message', 'That experiment was not found.');
    end if;
    if mission.proposer_id = uid then
      return jsonb_build_object('ok', false, 'message', 'You cannot flag your own experiment.');
    end if;
  elsif p_type = 'review' then
    select * into rating from public.ratings where id = p_id;
    if not found then
      return jsonb_build_object('ok', false, 'message', 'That rating was not found.');
    end if;
    if rating.member_id = uid then
      return jsonb_build_object('ok', false, 'message', 'You cannot flag your own rating.');
    end if;
  else
    select * into event from public.events where id = p_id;
    if not found then
      return jsonb_build_object('ok', false, 'message', 'That event was not found.');
    end if;
    if event.suggested_by = uid then
      return jsonb_build_object('ok', false, 'message', 'You cannot flag your own event.');
    end if;
  end if;

  begin
    insert into public.flags (member_id, target_type, target_id, reason)
    values (uid, p_type::public.flag_target, p_id, nullif(btrim(p_reason), ''));
  exception
    when unique_violation then
      return jsonb_build_object('ok', false, 'message', 'You already flagged this.');
  end;

  select count(*)::integer into flags_count
  from public.flags
  where target_type = p_type::public.flag_target
    and target_id = p_id;

  if flags_count >= 3 then
    if p_type = 'mission' and mission.status in ('live', 'unlisted') then
      update public.missions
      set hidden_from = mission.status,
          status = 'hidden'
      where id = mission.id;
    elsif p_type = 'review' then
      update public.ratings
      set hidden = true
      where id = rating.id;
    elsif p_type = 'event' and event.status in ('live', 'pending_review') then
      update public.events
      set hidden_from = event.status,
          status = 'hidden'
      where id = event.id;
    end if;
  end if;

  return jsonb_build_object('ok', true, 'hidden', flags_count >= 3);
end;
$$;

-- The Next server calls this with the secret key after the model answers.
-- Members cannot set the lane themselves.
create or replace function public.apply_proposal(
  p_member_id uuid,
  p_mission_id uuid,
  p_name text,
  p_what text,
  p_amount text,
  p_days integer,
  p_target text,
  p_source text,
  p_condition text,
  p_lane text,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  mission public.missions%rowtype;
  next_status public.mission_status;
  next_slug text;
  base text;
  n integer := 1;
  condition_id uuid;
  pending_count integer;
  clean_name text := btrim(coalesce(p_name, ''));
  clean_what text := btrim(coalesce(p_what, ''));
  clean_amount text := btrim(coalesce(p_amount, ''));
  clean_reason text := left(btrim(coalesce(p_reason, '')), 400);
begin
  if auth.role() is distinct from 'service_role' then
    return jsonb_build_object('ok', false, 'message', 'That action is not available.');
  end if;

  if not exists (
    select 1 from public.profiles
    where id = p_member_id and suspended_at is null
  ) then
    return jsonb_build_object('ok', false, 'message', 'Sign in to continue.');
  end if;

  if char_length(clean_name) < 3 or char_length(clean_name) > 80 then
    return jsonb_build_object('ok', false, 'message', 'Name the experiment in 3 to 80 characters.');
  end if;

  if char_length(clean_what) < 10 or char_length(clean_what) > 1000 then
    return jsonb_build_object('ok', false, 'message', 'Say what to do in 10 to 1000 characters.');
  end if;

  if char_length(clean_amount) < 1 or char_length(clean_amount) > 200 then
    return jsonb_build_object('ok', false, 'message', 'Say how much or how often.');
  end if;

  if p_days is null or p_days < 1 or p_days > 3650 then
    return jsonb_build_object('ok', false, 'message', 'Choose a length between 1 day and 10 years.');
  end if;

  if p_target not in ('blood_pressure', 'ldl', 'triglycerides', 'other') then
    return jsonb_build_object('ok', false, 'message', 'Choose a target.');
  end if;

  if p_source not in ('study', 'doctor', 'article', 'personal') then
    return jsonb_build_object('ok', false, 'message', 'Choose where the idea came from.');
  end if;

  if p_condition not in ('blood_pressure', 'cholesterol') then
    return jsonb_build_object('ok', false, 'message', 'Choose blood pressure or cholesterol.');
  end if;

  if p_lane not in ('green', 'yellow', 'red') or clean_reason = '' then
    return jsonb_build_object('ok', false, 'message', 'The check did not return a result.');
  end if;

  select id into condition_id
  from public.conditions
  where slug = p_condition;

  if condition_id is null then
    return jsonb_build_object('ok', false, 'message', 'That condition is not available.');
  end if;

  next_status := case p_lane
    when 'green' then 'unlisted'::public.mission_status
    when 'yellow' then 'draft'::public.mission_status
    else 'rejected'::public.mission_status
  end;

  if p_mission_id is not null then
    select * into mission
    from public.missions
    where id = p_mission_id
      and proposer_id = p_member_id
      and type = 'community';

    if not found then
      return jsonb_build_object('ok', false, 'message', 'That proposal was not found.');
    end if;

    if mission.status not in ('draft', 'unlisted') then
      return jsonb_build_object('ok', false, 'message', 'This proposal can no longer be edited.');
    end if;
  end if;

  if next_status = 'draft' and (p_mission_id is null or mission.status is distinct from 'draft') then
    select count(*)::integer into pending_count
    from public.missions
    where proposer_id = p_member_id
      and type = 'community'
      and status = 'draft';

    if pending_count >= 3 then
      return jsonb_build_object('ok', false, 'message', 'You can have 3 proposals waiting for review at once.');
    end if;
  end if;

  if p_mission_id is null then
    base := public.slugify(clean_name);
    next_slug := base;

    while exists (select 1 from public.missions where slug = next_slug) loop
      n := n + 1;
      next_slug := left(base, 54) || '-' || n::text;
      if n > 30 then
        next_slug := left(base, 48) || '-' || substr(md5(clock_timestamp()::text), 1, 8);
        exit;
      end if;
    end loop;

    insert into public.missions (
      slug,
      name,
      type,
      category,
      browse_rows,
      target_metric,
      instructions,
      how_it_works,
      duration_days,
      amount_note,
      idea_source,
      science_grade,
      sources,
      status,
      proposer_id,
      triage_lane,
      triage_reason
    ) values (
      next_slug,
      clean_name,
      'community',
      'lifestyle',
      array['community']::text[],
      p_target,
      clean_what,
      jsonb_build_array(clean_what),
      p_days,
      clean_amount,
      p_source,
      'not_yet_studied'::public.science_grade,
      '[]'::jsonb,
      next_status,
      p_member_id,
      p_lane,
      clean_reason
    )
    returning * into mission;
  else
    update public.missions
    set name = clean_name,
        target_metric = p_target,
        instructions = clean_what,
        how_it_works = jsonb_build_array(clean_what),
        duration_days = p_days,
        amount_note = clean_amount,
        idea_source = p_source,
        status = next_status,
        triage_lane = p_lane,
        triage_reason = clean_reason,
        science_grade = 'not_yet_studied'::public.science_grade
    where id = mission.id
    returning * into mission;
  end if;

  delete from public.mission_conditions where mission_id = mission.id;
  insert into public.mission_conditions (mission_id, condition_id)
  values (mission.id, condition_id);

  return jsonb_build_object(
    'ok', true,
    'lane', p_lane,
    'status', mission.status,
    'slug', mission.slug,
    'missionId', mission.id,
    'reason', clean_reason
  );
end;
$$;

create or replace function public.hold_written_review(
  p_member_id uuid,
  p_enrollment_id uuid,
  p_item_id uuid,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  held uuid;
begin
  if auth.role() is distinct from 'service_role' then
    return jsonb_build_object('ok', false, 'message', 'That action is not available.');
  end if;

  if p_member_id is null or (p_enrollment_id is null and p_item_id is null) then
    return jsonb_build_object('ok', false, 'message', 'That rating was not found.');
  end if;

  update public.ratings
  set hidden = true,
      hold_reason = left(btrim(coalesce(p_reason, 'A reviewer will check this note.')), 300)
  where member_id = p_member_id
    and (
      (p_enrollment_id is not null and enrollment_id = p_enrollment_id)
      or (p_item_id is not null and review_item_id = p_item_id)
    )
  returning id into held;

  if held is null then
    return jsonb_build_object('ok', false, 'message', 'That rating was not found.');
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.staff_queue()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_moderator() then
    return jsonb_build_object('ok', false, 'code', 'forbidden', 'message', 'This page is for reviewers.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'experiments', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', missions.id,
        'name', missions.name,
        'slug', missions.slug,
        'what', missions.instructions,
        'amount', missions.amount_note,
        'days', missions.duration_days,
        'target', missions.target_metric,
        'source', missions.idea_source,
        'lane', missions.triage_lane,
        'reason', missions.triage_reason,
        'proposer', profiles.username,
        'createdAt', missions.created_at
      ) order by missions.created_at)
      from public.missions
      join public.profiles on profiles.id = missions.proposer_id
      where missions.type = 'community'
        and missions.status = 'draft'
    ), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', events.id,
        'name', events.name,
        'startsAt', events.starts_at,
        'officialUrl', events.official_url,
        'status', events.status,
        'note', events.staff_note
      ) order by events.starts_at)
      from public.events
      where events.status = 'pending_review'
        or (events.status = 'live' and nullif(btrim(events.official_url), '') is null)
    ), '[]'::jsonb),
    'reviews', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', ratings.id,
        'text', ratings.review_text,
        'stars', ratings.stars,
        'username', profiles.username,
        'reason', ratings.hold_reason,
        'createdAt', ratings.created_at,
        'targetName', coalesce(missions.name, review_items.name, 'Rating')
      ) order by ratings.created_at)
      from public.ratings
      join public.profiles on profiles.id = ratings.member_id
      left join public.enrollments on enrollments.id = ratings.enrollment_id
      left join public.missions on missions.id = enrollments.mission_id
      left join public.review_items on review_items.id = ratings.review_item_id
      where ratings.hidden is true
        and ratings.hold_reason is not null
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.staff_flags()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_moderator() then
    return jsonb_build_object('ok', false, 'code', 'forbidden', 'message', 'This page is for reviewers.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'targetType', grouped.target_type,
        'targetId', grouped.target_id,
        'count', grouped.flag_count,
        'reasons', grouped.reasons,
        'title', coalesce(missions.name, events.name, left(ratings.review_text, 80), 'Item'),
        'author', coalesce(proposers.username, raters.username, suggesters.username),
        'authorId', coalesce(missions.proposer_id, ratings.member_id, events.suggested_by),
        'hidden', case
          when grouped.target_type = 'mission' then missions.status = 'hidden'
          when grouped.target_type = 'review' then coalesce(ratings.hidden, false)
          when grouped.target_type = 'event' then events.status = 'hidden'
          else false
        end
      ) order by grouped.flag_count desc)
      from (
        select
          flags.target_type,
          flags.target_id,
          count(*)::integer as flag_count,
          coalesce(jsonb_agg(flags.reason) filter (where flags.reason is not null), '[]'::jsonb) as reasons
        from public.flags
        group by flags.target_type, flags.target_id
      ) grouped
      left join public.missions
        on grouped.target_type = 'mission' and missions.id = grouped.target_id
      left join public.profiles proposers on proposers.id = missions.proposer_id
      left join public.ratings
        on grouped.target_type = 'review' and ratings.id = grouped.target_id
      left join public.profiles raters on raters.id = ratings.member_id
      left join public.events
        on grouped.target_type = 'event' and events.id = grouped.target_id
      left join public.profiles suggesters on suggesters.id = events.suggested_by
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.staff_experiment(p_id uuid, p_action text, p_note text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  mission public.missions%rowtype;
  note text := left(btrim(coalesce(p_note, '')), 400);
  doctor text := ' Talk to a doctor before changing a medicine.';
begin
  if auth.uid() is null or not public.is_moderator() then
    return jsonb_build_object('ok', false, 'message', 'This page is for reviewers.');
  end if;

  select * into mission
  from public.missions
  where id = p_id
    and type = 'community'
    and status = 'draft';

  if not found then
    return jsonb_build_object('ok', false, 'message', 'That proposal is not waiting for review.');
  end if;

  if p_action = 'approve' then
    update public.missions
    set status = 'unlisted',
        triage_lane = 'green'
    where id = mission.id;

    perform public.notify_member(
      mission.proposer_id,
      'Your experiment is approved. It stays unlisted until 10 members join.',
      '/missions/' || mission.slug
    );
    perform public.staff_audit('approve_experiment', 'mission', mission.id, jsonb_build_object('status', 'unlisted'));
    return jsonb_build_object('ok', true);
  end if;

  if p_action not in ('reject', 'changes') or char_length(note) < 3 then
    return jsonb_build_object('ok', false, 'message', 'Choose a reason.');
  end if;

  if p_action = 'reject' then
    update public.missions
    set status = 'rejected',
        triage_lane = 'red',
        triage_reason = note
    where id = mission.id;

    perform public.notify_member(
      mission.proposer_id,
      left('We can''t post this one. ' || note || doctor, 500),
      '/missions'
    );
    perform public.staff_audit('reject_experiment', 'mission', mission.id, jsonb_build_object('status', 'rejected'));
  else
    update public.missions
    set triage_reason = note
    where id = mission.id;

    perform public.notify_member(
      mission.proposer_id,
      left('A reviewer asked for a change: ' || note, 500),
      '/missions/propose?id=' || mission.id
    );
    perform public.staff_audit('request_changes', 'mission', mission.id, jsonb_build_object('status', 'draft'));
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.staff_event(p_id uuid, p_action text, p_url text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  event public.events%rowtype;
  next_url text := nullif(btrim(coalesce(p_url, '')), '');
begin
  if auth.uid() is null or not public.is_moderator() then
    return jsonb_build_object('ok', false, 'message', 'This page is for reviewers.');
  end if;

  select * into event from public.events where id = p_id;

  if not found then
    return jsonb_build_object('ok', false, 'message', 'That event was not found.');
  end if;

  if next_url is not null and next_url !~ '^https://' then
    return jsonb_build_object('ok', false, 'message', 'The official link must start with https://');
  end if;

  if p_action = 'approve' then
    if coalesce(next_url, nullif(btrim(event.official_url), '')) is null then
      return jsonb_build_object('ok', false, 'message', 'Add the official link before approving this event.');
    end if;

    update public.events
    set status = 'live',
        official_url = coalesce(next_url, official_url)
    where id = event.id;

    perform public.staff_audit('approve_event', 'event', event.id, jsonb_build_object('status', 'live'));
    return jsonb_build_object('ok', true);
  end if;

  if p_action = 'reject' then
    update public.events
    set status = 'rejected'
    where id = event.id;

    perform public.staff_audit('reject_event', 'event', event.id, jsonb_build_object('status', 'rejected'));
    return jsonb_build_object('ok', true);
  end if;

  return jsonb_build_object('ok', false, 'message', 'Choose approve or reject.');
end;
$$;

create or replace function public.staff_review(p_id uuid, p_action text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  rating public.ratings%rowtype;
begin
  if auth.uid() is null or not public.is_moderator() then
    return jsonb_build_object('ok', false, 'message', 'This page is for reviewers.');
  end if;

  select * into rating from public.ratings where id = p_id;

  if not found then
    return jsonb_build_object('ok', false, 'message', 'That rating was not found.');
  end if;

  if p_action = 'restore' then
    update public.ratings
    set hidden = false,
        hold_reason = null
    where id = rating.id;

    perform public.staff_audit('restore_review', 'review', rating.id, '{}'::jsonb);
    return jsonb_build_object('ok', true);
  end if;

  if p_action = 'remove' then
    update public.ratings
    set hidden = true,
        review_text = null,
        hold_reason = null
    where id = rating.id;

    perform public.staff_audit('remove_review', 'review', rating.id, '{}'::jsonb);
    return jsonb_build_object('ok', true);
  end if;

  return jsonb_build_object('ok', false, 'message', 'Choose restore or remove.');
end;
$$;

create or replace function public.staff_flag(p_type text, p_id uuid, p_action text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  mission public.missions%rowtype;
  event public.events%rowtype;
begin
  if auth.uid() is null or not public.is_moderator() then
    return jsonb_build_object('ok', false, 'message', 'This page is for reviewers.');
  end if;

  if p_type not in ('mission', 'event', 'review') or p_id is null then
    return jsonb_build_object('ok', false, 'message', 'That item was not found.');
  end if;

  if p_action = 'hide' and p_type = 'mission' then
    select * into mission from public.missions where id = p_id;
    if not found then
      return jsonb_build_object('ok', false, 'message', 'That experiment was not found.');
    end if;
    if mission.status in ('live', 'unlisted', 'draft') then
      update public.missions
      set hidden_from = mission.status,
          status = 'hidden'
      where id = mission.id;
    end if;
  elsif p_action = 'restore' and p_type = 'mission' then
    update public.missions
    set status = coalesce(hidden_from, 'unlisted'::public.mission_status),
        hidden_from = null
    where id = p_id
      and status = 'hidden';
    delete from public.flags
    where target_type = 'mission' and target_id = p_id;
  elsif p_action = 'remove' and p_type = 'mission' then
    update public.missions
    set status = 'rejected',
        hidden_from = null,
        triage_reason = 'A reviewer removed this experiment.'
    where id = p_id;
    delete from public.flags
    where target_type = 'mission' and target_id = p_id;
  elsif p_action = 'hide' and p_type = 'review' then
    update public.ratings set hidden = true where id = p_id;
  elsif p_action = 'restore' and p_type = 'review' then
    update public.ratings
    set hidden = false,
        hold_reason = null
    where id = p_id;
    delete from public.flags
    where target_type = 'review' and target_id = p_id;
  elsif p_action = 'remove' and p_type = 'review' then
    update public.ratings
    set hidden = true,
        review_text = null,
        hold_reason = null
    where id = p_id;
    delete from public.flags
    where target_type = 'review' and target_id = p_id;
  elsif p_action = 'hide' and p_type = 'event' then
    select * into event from public.events where id = p_id;
    if found and event.status in ('live', 'pending_review') then
      update public.events
      set hidden_from = event.status,
          status = 'hidden'
      where id = event.id;
    end if;
  elsif p_action = 'restore' and p_type = 'event' then
    update public.events
    set status = coalesce(hidden_from, 'pending_review'::public.event_status),
        hidden_from = null
    where id = p_id
      and status = 'hidden';
    delete from public.flags
    where target_type = 'event' and target_id = p_id;
  elsif p_action = 'remove' and p_type = 'event' then
    update public.events
    set status = 'rejected',
        hidden_from = null
    where id = p_id;
    delete from public.flags
    where target_type = 'event' and target_id = p_id;
  else
    return jsonb_build_object('ok', false, 'message', 'Choose hide, restore, or remove.');
  end if;

  perform public.staff_audit(p_action || '_flagged', p_type, p_id, jsonb_build_object('action', p_action));
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.staff_suspend(p_member_id uuid, p_suspend boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  person public.profiles%rowtype;
begin
  if auth.uid() is null or not public.is_moderator() then
    return jsonb_build_object('ok', false, 'message', 'This page is for reviewers.');
  end if;

  if p_member_id = auth.uid() then
    return jsonb_build_object('ok', false, 'message', 'You cannot suspend your own account.');
  end if;

  select * into person from public.profiles where id = p_member_id;

  if not found then
    return jsonb_build_object('ok', false, 'message', 'That member was not found.');
  end if;

  if person.role = 'admin' and not public.is_admin() then
    return jsonb_build_object('ok', false, 'message', 'A moderator cannot suspend an admin.');
  end if;

  update public.profiles
  set suspended_at = case when p_suspend then now() else null end
  where id = person.id;

  perform public.staff_audit(
    case when p_suspend then 'suspend_member' else 'restore_member' end,
    'profile',
    person.id,
    jsonb_build_object('username', person.username)
  );

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.staff_missions()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'code', 'forbidden', 'message', 'This page is for admins.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'missions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', missions.id,
        'name', missions.name,
        'grade', missions.science_grade,
        'note', case
          when coalesce(missions.science_note, '') ilike '%draft%'
            or coalesce(missions.science_note, '') ilike '%sample%' then ''
          else coalesce(missions.science_note, '')
        end,
        'public', missions.grade_public
      ) order by missions.name)
      from public.missions
      where missions.type = 'science_backed'
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.staff_save_grade(
  p_id uuid,
  p_grade text,
  p_note text,
  p_sources jsonb,
  p_approve boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  note text := nullif(btrim(coalesce(p_note, '')), '');
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'message', 'This page is for admins.');
  end if;

  if p_grade not in ('A', 'B', 'C', 'D') then
    return jsonb_build_object('ok', false, 'message', 'Choose a grade from A to D.');
  end if;

  if p_approve and (coalesce(note, '') ilike '%draft%' or coalesce(note, '') ilike '%sample%') then
    return jsonb_build_object('ok', false, 'message', 'Replace the draft note before approving the grade.');
  end if;

  if not exists (
    select 1 from public.missions where id = p_id and type = 'science_backed'
  ) then
    return jsonb_build_object('ok', false, 'message', 'That mission was not found.');
  end if;

  update public.missions
  set science_grade = p_grade::public.science_grade,
      science_note = note,
      sources = case
        when jsonb_typeof(p_sources) = 'array' then p_sources
        else '[]'::jsonb
      end,
      grade_public = coalesce(p_approve, false)
  where id = p_id;

  perform public.staff_audit(
    'save_grade',
    'mission',
    p_id,
    jsonb_build_object('grade', p_grade, 'public', coalesce(p_approve, false))
  );

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.staff_articles()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'code', 'forbidden', 'message', 'This page is for admins.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'articles', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', articles.id,
        'title', articles.title,
        'section', articles.section,
        'body', articles.body,
        'credit', coalesce(articles.reviewer_credit, ''),
        'reviewed', articles.last_reviewed,
        'published', articles.published
      ) order by articles.updated_at desc)
      from public.articles
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.staff_save_article(
  p_id uuid,
  p_title text,
  p_section text,
  p_body text,
  p_credit text,
  p_reviewed date,
  p_publish boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  article_title text := btrim(coalesce(p_title, ''));
  article_body text := btrim(coalesce(p_body, ''));
  reviewer text := btrim(coalesce(p_credit, ''));
  base text;
  next_slug text;
  n integer := 1;
  saved uuid;
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'message', 'This page is for admins.');
  end if;

  if p_section not in ('start_here', 'mission_guide', 'meds_procedures', 'myth_vs_fact') then
    return jsonb_build_object('ok', false, 'message', 'Choose a section.');
  end if;

  if char_length(article_title) < 3 or char_length(article_title) > 120 or char_length(article_body) < 20 then
    return jsonb_build_object('ok', false, 'message', 'Add a title and a short article.');
  end if;

  if p_publish and (char_length(reviewer) < 2 or p_reviewed is null) then
    return jsonb_build_object('ok', false, 'message', 'Add the reviewer credit and the last-reviewed date before publishing.');
  end if;

  if p_id is null then
    base := public.slugify(article_title);
    next_slug := base;
    while exists (select 1 from public.articles where slug = next_slug) loop
      n := n + 1;
      next_slug := left(base, 54) || '-' || n::text;
    end loop;

    insert into public.articles (
      slug, title, section, body, reviewer_credit, last_reviewed,
      published, content_review_status, content_review_label
    ) values (
      next_slug,
      article_title,
      p_section::public.article_section,
      article_body,
      nullif(reviewer, ''),
      p_reviewed,
      coalesce(p_publish, false),
      case when p_publish then 'approved'::public.content_review_status else 'draft'::public.content_review_status end,
      case when p_publish then 'Approved' else 'DRAFT, needs review' end
    )
    returning id into saved;
  else
    update public.articles
    set title = article_title,
        section = p_section::public.article_section,
        body = article_body,
        reviewer_credit = nullif(reviewer, ''),
        last_reviewed = p_reviewed,
        published = coalesce(p_publish, false),
        content_review_status = case
          when p_publish then 'approved'::public.content_review_status
          else 'draft'::public.content_review_status
        end,
        content_review_label = case when p_publish then 'Approved' else 'DRAFT, needs review' end
    where id = p_id
    returning id into saved;

    if saved is null then
      return jsonb_build_object('ok', false, 'message', 'That article was not found.');
    end if;
  end if;

  perform public.staff_audit('save_article', 'article', saved, jsonb_build_object('published', coalesce(p_publish, false)));
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.staff_products()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'code', 'forbidden', 'message', 'This page is for admins.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'products', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', affiliate_products.id,
        'name', affiliate_products.name,
        'url', affiliate_products.url,
        'disclosure', affiliate_products.disclosure,
        'mission', missions.slug,
        'clicks', (
          select count(*)::integer
          from public.affiliate_clicks
          where affiliate_clicks.product_id = affiliate_products.id
        )
      ) order by affiliate_products.name)
      from public.affiliate_products
      left join public.missions on missions.id = affiliate_products.mission_id
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.staff_save_product(
  p_id uuid,
  p_name text,
  p_url text,
  p_mission_slug text,
  p_disclosure text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  product_name text := btrim(coalesce(p_name, ''));
  product_url text := btrim(coalesce(p_url, ''));
  disclosure text := coalesce(nullif(btrim(coalesce(p_disclosure, '')), ''), 'We may earn a commission');
  mission_id uuid;
  saved uuid;
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'message', 'This page is for admins.');
  end if;

  if char_length(product_name) < 2 or product_url !~ '^https://' then
    return jsonb_build_object('ok', false, 'message', 'Add a name and an https link.');
  end if;

  if nullif(btrim(coalesce(p_mission_slug, '')), '') is not null then
    select id into mission_id
    from public.missions
    where slug = btrim(p_mission_slug);

    if mission_id is null then
      return jsonb_build_object('ok', false, 'message', 'That mission slug was not found.');
    end if;
  end if;

  if p_id is null then
    insert into public.affiliate_products (mission_id, name, url, disclosure)
    values (mission_id, product_name, product_url, disclosure)
    returning id into saved;
  else
    update public.affiliate_products
    set mission_id = mission_id,
        name = product_name,
        url = product_url,
        disclosure = disclosure
    where id = p_id
    returning id into saved;

    if saved is null then
      return jsonb_build_object('ok', false, 'message', 'That product was not found.');
    end if;
  end if;

  perform public.staff_audit('save_product', 'affiliate_product', saved, jsonb_build_object('name', product_name));
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.staff_delete_product(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'message', 'This page is for admins.');
  end if;

  if not exists (select 1 from public.affiliate_products where id = p_id) then
    return jsonb_build_object('ok', false, 'message', 'That product was not found.');
  end if;

  delete from public.affiliate_products where id = p_id;
  perform public.staff_audit('delete_product', 'affiliate_product', p_id, '{}'::jsonb);
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.staff_members(p_query text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  safe text := replace(replace(replace(lower(btrim(coalesce(p_query, ''))), '\', ''), '%', ''), '_', '');
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'code', 'forbidden', 'message', 'This page is for admins.');
  end if;

  if length(safe) < 2 then
    return jsonb_build_object('ok', true, 'members', '[]'::jsonb);
  end if;

  return jsonb_build_object(
    'ok', true,
    'members', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', profiles.id,
        'username', profiles.username,
        'role', profiles.role,
        'suspended', profiles.suspended_at is not null,
        'pro', profiles.is_pro,
        'createdAt', profiles.created_at
      ) order by profiles.username)
      from (
        select *
        from public.profiles
        where lower(profiles.username) like '%' || safe || '%'
        order by profiles.username
        limit 20
      ) profiles
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.staff_metrics()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  signups integer;
  active_missions integer;
  finished integer;
  completed integer;
  eligible integer;
  checked integer;
  pro_count integer;
  clicks integer;
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'code', 'forbidden', 'message', 'This page is for admins.');
  end if;

  select count(*)::integer into signups from public.profiles;
  select count(*)::integer into active_missions from public.enrollments where status = 'active';
  select count(*)::integer into finished from public.enrollments where status in ('completed', 'ended_early');
  select count(*)::integer into completed from public.enrollments where status = 'completed';
  select count(*)::integer into eligible
  from public.enrollments
  where started_at <= now() - interval '7 days';
  select count(*)::integer into checked
  from public.enrollments
  where started_at <= now() - interval '7 days'
    and exists (
      select 1 from public.check_ins where check_ins.enrollment_id = enrollments.id
    );
  select count(*)::integer into pro_count from public.profiles where is_pro;
  select count(*)::integer into clicks from public.affiliate_clicks;

  return jsonb_build_object(
    'ok', true,
    'signups', signups,
    'activeMissions', active_missions,
    'completionRate', case when finished = 0 then null else round((completed::numeric / finished) * 100, 1) end,
    'checkInRate', case when eligible = 0 then null else round((checked::numeric / eligible) * 100, 1) end,
    'proSubscribers', pro_count,
    'affiliateClicks', clicks
  );
end;
$$;

create or replace function public.staff_prepare_delete(p_username text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  person public.profiles%rowtype;
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'message', 'This page is for admins.');
  end if;

  select * into person
  from public.profiles
  where lower(username) = lower(btrim(coalesce(p_username, '')));

  if not found then
    return jsonb_build_object('ok', false, 'message', 'No member has that username.');
  end if;

  if person.id = auth.uid() then
    return jsonb_build_object('ok', false, 'message', 'You cannot delete your own account here.');
  end if;

  if person.role = 'admin' then
    return jsonb_build_object('ok', false, 'message', 'An admin account cannot be deleted here.');
  end if;

  perform public.staff_audit('delete_member', 'profile', person.id, jsonb_build_object('username', person.username));
  return jsonb_build_object('ok', true, 'memberId', person.id, 'username', person.username);
end;
$$;

revoke all on function public.slugify(text) from public, anon, authenticated;
revoke all on function public.notify_member(uuid, text, text) from public, anon, authenticated;
revoke all on function public.staff_audit(text, text, uuid, jsonb) from public, anon, authenticated;
revoke all on function public.promote_community_experiment(uuid) from public, anon, authenticated;
revoke all on function public.score_for_mission(uuid) from public, anon, authenticated;

revoke all on function public.similar_missions(text, uuid) from public, anon, authenticated;
revoke all on function public.my_proposals() from public, anon, authenticated;
revoke all on function public.mark_notes() from public, anon, authenticated;
revoke all on function public.withdraw_proposal(uuid) from public, anon, authenticated;
revoke all on function public.flag_content(text, uuid, text) from public, anon, authenticated;

revoke all on function public.apply_proposal(uuid, uuid, text, text, text, integer, text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.hold_written_review(uuid, uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.apply_proposal(uuid, uuid, text, text, text, integer, text, text, text, text, text) to service_role;
grant execute on function public.hold_written_review(uuid, uuid, uuid, text) to service_role;

revoke all on function public.staff_queue() from public, anon, authenticated;
revoke all on function public.staff_flags() from public, anon, authenticated;
revoke all on function public.staff_experiment(uuid, text, text) from public, anon, authenticated;
revoke all on function public.staff_event(uuid, text, text) from public, anon, authenticated;
revoke all on function public.staff_review(uuid, text) from public, anon, authenticated;
revoke all on function public.staff_flag(text, uuid, text) from public, anon, authenticated;
revoke all on function public.staff_suspend(uuid, boolean) from public, anon, authenticated;
revoke all on function public.staff_missions() from public, anon, authenticated;
revoke all on function public.staff_save_grade(uuid, text, text, jsonb, boolean) from public, anon, authenticated;
revoke all on function public.staff_articles() from public, anon, authenticated;
revoke all on function public.staff_save_article(uuid, text, text, text, text, date, boolean) from public, anon, authenticated;
revoke all on function public.staff_products() from public, anon, authenticated;
revoke all on function public.staff_save_product(uuid, text, text, text, text) from public, anon, authenticated;
revoke all on function public.staff_delete_product(uuid) from public, anon, authenticated;
revoke all on function public.staff_members(text) from public, anon, authenticated;
revoke all on function public.staff_metrics() from public, anon, authenticated;
revoke all on function public.staff_prepare_delete(text) from public, anon, authenticated;

grant execute on function public.similar_missions(text, uuid) to authenticated;
grant execute on function public.my_proposals() to authenticated;
grant execute on function public.mark_notes() to authenticated;
grant execute on function public.withdraw_proposal(uuid) to authenticated;
grant execute on function public.flag_content(text, uuid, text) to authenticated;
grant execute on function public.staff_queue() to authenticated;
grant execute on function public.staff_flags() to authenticated;
grant execute on function public.staff_experiment(uuid, text, text) to authenticated;
grant execute on function public.staff_event(uuid, text, text) to authenticated;
grant execute on function public.staff_review(uuid, text) to authenticated;
grant execute on function public.staff_flag(text, uuid, text) to authenticated;
grant execute on function public.staff_suspend(uuid, boolean) to authenticated;
grant execute on function public.staff_missions() to authenticated;
grant execute on function public.staff_save_grade(uuid, text, text, jsonb, boolean) to authenticated;
grant execute on function public.staff_articles() to authenticated;
grant execute on function public.staff_save_article(uuid, text, text, text, text, date, boolean) to authenticated;
grant execute on function public.staff_products() to authenticated;
grant execute on function public.staff_save_product(uuid, text, text, text, text) to authenticated;
grant execute on function public.staff_delete_product(uuid) to authenticated;
grant execute on function public.staff_members(text) to authenticated;
grant execute on function public.staff_metrics() to authenticated;
grant execute on function public.staff_prepare_delete(text) to authenticated;

-- Moderators may suspend a member. They still cannot change role or Pro.
create or replace function public.protect_profile()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.role() = 'service_role' or public.is_admin() then
    new.updated_at = now();
    return new;
  end if;

  new.id = old.id;
  new.role = old.role;
  new.is_pro = old.is_pro;
  new.date_of_birth = old.date_of_birth;
  new.created_at = old.created_at;

  if old.onboarding_completed_at is not null then
    new.onboarding_completed_at = old.onboarding_completed_at;
  end if;

  if not public.is_moderator() then
    new.suspended_at = old.suspended_at;
  end if;

  new.updated_at = now();
  return new;
end;
$$;

alter table public.profiles disable trigger profiles_protect;

update public.profiles
set role = 'admin'
where lower(username) = 'dmangels'
  and role is distinct from 'admin';

alter table public.profiles enable trigger profiles_protect;

notify pgrst, 'reload schema';
