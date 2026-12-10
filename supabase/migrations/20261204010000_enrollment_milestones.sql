-- Private milestone completions on a challenge enrollment (race / walk / task challenges).
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.

alter table public.enrollments
  add column if not exists milestone_completions jsonb not null default '{}'::jsonb;

alter table public.enrollments
  drop constraint if exists enrollments_milestone_completions_object;

alter table public.enrollments
  add constraint enrollments_milestone_completions_object
  check (jsonb_typeof(milestone_completions) = 'object');

comment on column public.enrollments.milestone_completions is
  'Member-only map of milestone_key → completed_at ISO timestamp. Never included in Proof Board or public surfaces.';

create or replace function public.complete_enrollment_milestone(
  p_enrollment_id uuid,
  p_milestone_key text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  cleaned text;
  current jsonb;
  stamped text := to_char(timezone('utc', now()), 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  cleaned := lower(nullif(btrim(coalesce(p_milestone_key, '')), ''));

  if cleaned is null or cleaned !~ '^[a-z0-9][a-z0-9_-]{0,62}$' then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Pick a milestone to mark.');
  end if;

  select coalesce(milestone_completions, '{}'::jsonb)
  into current
  from public.enrollments
  where id = p_enrollment_id
    and member_id = uid
    and status = 'active'
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That challenge is not yours.');
  end if;

  if jsonb_typeof(current) <> 'object' then
    current := '{}'::jsonb;
  end if;

  if current ? cleaned then
    return jsonb_build_object('ok', true, 'milestoneCompletions', current);
  end if;

  current := current || jsonb_build_object(cleaned, stamped);

  update public.enrollments
  set milestone_completions = current
  where id = p_enrollment_id
    and member_id = uid;

  return jsonb_build_object('ok', true, 'milestoneCompletions', current);
end;
$$;

revoke all on function public.complete_enrollment_milestone(uuid, text) from public;
grant execute on function public.complete_enrollment_milestone(uuid, text) to authenticated;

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
        'milestoneCompletions', coalesce(enrollments.milestone_completions, '{}'::jsonb),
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
      'privatePlan', enrollment.private_plan,
      'milestoneCompletions', coalesce(enrollment.milestone_completions, '{}'::jsonb),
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
