-- Starting a challenge again keeps the finished run.
-- Its logged days stay on that enrollment, and the leaderboard counts every run.
-- A race counts as finished when both milestones are logged.
-- A day challenge counts as finished the day after its last day.
-- The new run starts today and keeps the personal plan.
-- Logged days still set the completion percent. A finished race with no day log counts as 100.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.

create or replace function public.repeat_challenge(p_enrollment_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  enrollment public.enrollments%rowtype;
  mission_slug text;
  duration integer;
  start_day date;
  la_today date := (timezone('America/Los_Angeles', now()))::date;
  completions jsonb;
  milestones_done boolean := false;
  window_done boolean := false;
  tag public.result_tag := 'clean';
  new_id uuid;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  select * into enrollment
  from public.enrollments
  where id = p_enrollment_id
    and member_id = uid
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That challenge is not yours.');
  end if;

  if enrollment.status = 'completed' or enrollment.status = 'ended_early' then
    if exists (
      select 1
      from public.enrollments other
      where other.member_id = uid
        and other.mission_id = enrollment.mission_id
        and other.status = 'active'
    ) then
      return jsonb_build_object('ok', false, 'code', 'already_active', 'message', 'You already started this challenge again.');
    end if;

    insert into public.enrollments (member_id, mission_id, share_results, private_plan)
    values (uid, enrollment.mission_id, enrollment.share_results, enrollment.private_plan)
    returning id into new_id;

    return jsonb_build_object('ok', true, 'enrollmentId', new_id, 'previousId', enrollment.id);
  end if;

  select missions.slug, missions.duration_days
  into mission_slug, duration
  from public.missions
  where missions.id = enrollment.mission_id;

  start_day := (timezone('America/Los_Angeles', enrollment.started_at))::date;
  window_done := la_today >= start_day + greatest(coalesce(duration, 1), 1);
  completions := coalesce(enrollment.milestone_completions, '{}'::jsonb);
  milestones_done :=
    nullif(btrim(completions ->> 'sign-up'), '') is not null
    and nullif(btrim(completions ->> 'finish'), '') is not null;

  if not window_done and not milestones_done then
    return jsonb_build_object('ok', false, 'code', 'not_finished', 'message', 'Finish this challenge before starting it again.');
  end if;

  if exists (
    select 1
    from public.enrollments other
    where other.member_id = uid
      and other.id <> enrollment.id
      and other.started_at < now()
      and coalesce(other.ended_at, now()) > enrollment.started_at
  ) then
    tag := 'combo';
  end if;

  update public.enrollments
  set
    status = 'completed',
    ended_at = now(),
    result_tag = coalesce(result_tag, tag)
  where id = enrollment.id;

  insert into public.enrollments (member_id, mission_id, share_results, private_plan)
  values (uid, enrollment.mission_id, enrollment.share_results, enrollment.private_plan)
  returning id into new_id;

  return jsonb_build_object('ok', true, 'enrollmentId', new_id, 'previousId', enrollment.id);
end;
$$;

revoke all on function public.repeat_challenge(uuid) from public;
grant execute on function public.repeat_challenge(uuid) to authenticated;

create or replace function public.proof_member_scores()
returns table (
  member_id uuid,
  username text,
  score integer,
  completion integer,
  challenges integer,
  extra_days integer,
  completed integer,
  bp text,
  ldl text
)
language sql
stable
security definer
set search_path = public
as $$
  with enrollment_stats as (
    select
      enrollments.member_id,
      enrollments.id as enrollment_id,
      enrollments.status,
      missions.duration_days,
      (enrollments.started_at at time zone 'America/Los_Angeles')::date as start_day,
      ((enrollments.started_at at time zone 'America/Los_Angeles')::date + (missions.duration_days - 1)) as end_day
    from public.enrollments
    join public.missions on missions.id = enrollments.mission_id
  ),
  window_logs as (
    select stats.enrollment_id, count(*)::numeric as logged
    from enrollment_stats stats
    join public.daily_logs logs on logs.enrollment_id = stats.enrollment_id
      and logs.done
      and logs.log_date between stats.start_day and stats.end_day
    group by stats.enrollment_id
  ),
  completion as (
    select
      stats.member_id,
      count(*)::integer as challenges,
      count(*) filter (where stats.status = 'completed')::integer as completed,
      avg(
        case
          when coalesce(window_logs.logged, 0) > 0 then
            least(100, window_logs.logged * 100.0 / greatest(stats.duration_days, 1))
          when stats.status = 'completed' then 100
          else 0
        end
      ) as completion
    from enrollment_stats stats
    left join window_logs on window_logs.enrollment_id = stats.enrollment_id
    group by stats.member_id
  ),
  extra as (
    select days.member_id, count(distinct days.day)::integer as extra_days
    from (
      select stats.member_id, logs.log_date as day
      from enrollment_stats stats
      join public.daily_logs logs on logs.enrollment_id = stats.enrollment_id
        and logs.done
        and logs.log_date > stats.end_day
      union
      select stats.member_id, (readings.measured_at at time zone 'America/Los_Angeles')::date
      from enrollment_stats stats
      join public.readings on readings.enrollment_id = stats.enrollment_id
        and (readings.measured_at at time zone 'America/Los_Angeles')::date > stats.end_day
    ) days
    group by days.member_id
  ),
  bp_pair as (
    select distinct on (systolic.member_id)
      systolic.member_id,
      systolic.value as systolic,
      diastolic.value as diastolic
    from public.readings systolic
    join public.readings diastolic
      on diastolic.member_id = systolic.member_id
     and diastolic.metric = 'diastolic'
     and diastolic.measured_at = systolic.measured_at
    where systolic.metric = 'systolic'
    order by systolic.member_id, systolic.measured_at desc
  ),
  ldl_row as (
    select distinct on (readings.member_id)
      readings.member_id,
      case
        when readings.unit = 'mmol_l' then readings.value * 38.67
        else readings.value
      end as mg
    from public.readings
    where readings.metric = 'ldl'
      and readings.unit in ('mg_dl', 'mmol_l')
    order by readings.member_id, readings.measured_at desc
  ),
  apob_row as (
    select distinct on (readings.member_id)
      readings.member_id,
      readings.value as mg
    from public.readings
    where readings.metric::text = 'apob'
      and readings.unit = 'mg_dl'
    order by readings.member_id, readings.measured_at desc
  )
  select
    profiles.id as member_id,
    profiles.username,
    (
      round(coalesce(completion.completion, 0))
      + least(50, coalesce(completion.challenges, 0) * 8)
      + least(30, coalesce(extra.extra_days, 0))
      + case
          when bp_pair.systolic < 130 and bp_pair.diastolic < 80 then 30
          when bp_pair.systolic < 140 and bp_pair.diastolic < 90 then 15
          else 0
        end
      + greatest(
          case
            when ldl_row.mg < 55 then 30
            when ldl_row.mg < 70 then 20
            when ldl_row.mg < 100 then 10
            else 0
          end,
          case
            when apob_row.mg < 65 then 30
            when apob_row.mg < 80 then 20
            when apob_row.mg < 100 then 10
            else 0
          end
        )
    )::integer as score,
    round(coalesce(completion.completion, 0))::integer as completion,
    coalesce(completion.challenges, 0)::integer as challenges,
    coalesce(extra.extra_days, 0)::integer as extra_days,
    coalesce(completion.completed, 0)::integer as completed,
    case
      when bp_pair.systolic < 130 and bp_pair.diastolic < 80 then '130'
      when bp_pair.systolic < 140 and bp_pair.diastolic < 90 then '140'
      else 'none'
    end as bp,
    case
      when ldl_row.mg < 55 then '55'
      when ldl_row.mg < 70 then '70'
      when ldl_row.mg < 100 then '100'
      else 'none'
    end as ldl
  from public.profiles
  left join completion on completion.member_id = profiles.id
  left join extra on extra.member_id = profiles.id
  left join bp_pair on bp_pair.member_id = profiles.id
  left join ldl_row on ldl_row.member_id = profiles.id
  left join apob_row on apob_row.member_id = profiles.id
  where profiles.suspended_at is null;
$$;

revoke all on function public.proof_member_scores() from public, anon, authenticated;

notify pgrst, 'reload schema';
