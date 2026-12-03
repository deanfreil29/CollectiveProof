-- Skip days on a challenge. A skip is not a completed day and not a missed day.
-- At most 3 skips for the whole enrollment.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.

alter table public.daily_logs
  add column if not exists skipped boolean not null default false;

comment on column public.daily_logs.skipped is
  'True when the member skipped this day. done stays false. A skip is not a completed check-in.';

alter table public.daily_logs
  drop constraint if exists daily_logs_skip_not_done;

alter table public.daily_logs
  add constraint daily_logs_skip_not_done check (not skipped or not done);

create or replace function public.protect_daily_log()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  owner uuid;
  started date;
  duration integer;
  state public.enrollment_status;
  used integer;
begin
  if auth.uid() is null then
    raise exception 'Sign in to continue.';
  end if;

  select enrollments.member_id, enrollments.started_at::date, missions.duration_days, enrollments.status
  into owner, started, duration, state
  from public.enrollments
  join public.missions on missions.id = enrollments.mission_id
  where enrollments.id = new.enrollment_id;

  if owner is null or owner <> auth.uid() then
    raise exception 'That mission is not yours.';
  end if;

  if state <> 'active' then
    raise exception 'That mission has ended.';
  end if;

  if new.log_date < started - 1 or new.log_date > started + duration then
    raise exception 'That day is outside this mission.';
  end if;

  if new.log_date > current_date + 1 then
    raise exception 'You cannot check off a future day.';
  end if;

  if coalesce(new.skipped, false) then
    select count(*) into used
    from public.daily_logs
    where enrollment_id = new.enrollment_id
      and skipped
      and log_date is distinct from new.log_date;

    if used >= 3 then
      raise exception 'This challenge already has 3 skips.';
    end if;

    new.done := false;
    new.skipped := true;
  else
    new.done := true;
    new.skipped := false;
  end if;

  return new;
end;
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
    and daily_logs.log_date = p_today
    and not daily_logs.skipped;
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
            and not daily_logs.skipped
        ), '[]'::jsonb),
        'skipDates', coalesce((
          select jsonb_agg(daily_logs.log_date order by daily_logs.log_date)
          from public.daily_logs
          where daily_logs.enrollment_id = enrollments.id
            and daily_logs.skipped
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
      'instructions', case
        when mission.instructions ilike 'DRAFT, needs review.%' then null
        when mission.instructions ilike '%placeholder%' then null
        when approved or public.is_moderator() then mission.instructions
        else null
      end,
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
          and not daily_logs.skipped
      ), '[]'::jsonb),
      'skipDates', coalesce((
        select jsonb_agg(daily_logs.log_date order by daily_logs.log_date)
        from public.daily_logs
        where daily_logs.enrollment_id = enrollment.id
          and daily_logs.skipped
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
          or exists (
            select 1
            from public.reading_enrollments linked
            where linked.reading_id = readings.id
              and linked.enrollment_id = enrollment.id
          )
          or (
            readings.enrollment_id is null
            and readings.link_mode = 'window'
            and readings.measured_at >= enrollment.started_at - interval '30 days'
            and readings.measured_at <= coalesce(enrollment.ended_at, now())
          )
        )
    ), '[]'::jsonb) else '[]'::jsonb end
  );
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

  if exists (
    select 1
    from public.daily_logs
    where enrollment_id = p_enrollment_id
      and log_date = p_today
      and skipped
  ) then
    return jsonb_build_object('ok', false, 'code', 'skipped', 'message', 'Today is a skip, so it is not marked done.');
  end if;

  insert into public.daily_logs (enrollment_id, log_date)
  values (p_enrollment_id, p_today)
  on conflict (enrollment_id, log_date) do nothing;

  checked := public.challenge_checked_in_today(mission, p_today);

  return jsonb_build_object('ok', true, 'checkedInToday', checked);
end;
$$;

create or replace function public.mark_skip(p_enrollment_id uuid, p_today date)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  mission uuid;
  existing_skipped boolean;
  used integer := 0;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if p_today is null or p_today < current_date - 1 or p_today > current_date + 1 then
    return jsonb_build_object('ok', false, 'code', 'bad_date', 'message', 'That date does not look right.');
  end if;

  select mission_id into mission
  from public.enrollments
  where id = p_enrollment_id and member_id = uid and status = 'active'
  for update;

  if mission is null then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That challenge is not active.');
  end if;

  select skipped into existing_skipped
  from public.daily_logs
  where enrollment_id = p_enrollment_id and log_date = p_today;

  if found and existing_skipped then
    select count(*)::integer into used
    from public.daily_logs
    where enrollment_id = p_enrollment_id and skipped;

    return jsonb_build_object('ok', true, 'skipsUsed', used, 'skipsLeft', greatest(0, 3 - used));
  end if;

  if found then
    return jsonb_build_object('ok', false, 'code', 'already_done', 'message', 'Today is already checked in as done.');
  end if;

  select count(*)::integer into used
  from public.daily_logs
  where enrollment_id = p_enrollment_id and skipped;

  if used >= 3 then
    return jsonb_build_object('ok', false, 'code', 'no_skips', 'message', 'No skips left.', 'skipsUsed', used, 'skipsLeft', 0);
  end if;

  insert into public.daily_logs (enrollment_id, log_date, done, skipped)
  values (p_enrollment_id, p_today, false, true);

  used := used + 1;

  return jsonb_build_object('ok', true, 'skipsUsed', used, 'skipsLeft', greatest(0, 3 - used));
end;
$$;

revoke all on function public.mark_skip(uuid, date) from public;
grant execute on function public.mark_skip(uuid, date) to authenticated;
