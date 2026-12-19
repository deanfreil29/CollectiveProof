-- Shared readings count toward the named Proof Board, even when they do not
-- meet a blood pressure or cholesterol point threshold.
-- 1 point per distinct local day with a shared reading, cap 10.
-- Private readings stay out of ranking points.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.
-- Drops proof_member_scores() first because Postgres cannot change that
-- function's return row type with CREATE OR REPLACE.

drop function if exists public.proof_member_scores();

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
        and coalesce(readings.keep_private, false) = false
        and (readings.measured_at at time zone 'America/Los_Angeles')::date > stats.end_day
    ) days
    group by days.member_id
  ),
  shared as (
    select
      readings.member_id,
      count(distinct (readings.measured_at at time zone 'America/Los_Angeles')::date)::integer as days
    from public.readings
    where coalesce(readings.keep_private, false) = false
    group by readings.member_id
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
     and coalesce(diastolic.keep_private, false) = false
    where systolic.metric = 'systolic'
      and coalesce(systolic.keep_private, false) = false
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
      and coalesce(readings.keep_private, false) = false
    order by readings.member_id, readings.measured_at desc
  ),
  apob_row as (
    select distinct on (readings.member_id)
      readings.member_id,
      readings.value as mg
    from public.readings
    where readings.metric::text = 'apob'
      and readings.unit = 'mg_dl'
      and coalesce(readings.keep_private, false) = false
    order by readings.member_id, readings.measured_at desc
  )
  select
    profiles.id as member_id,
    profiles.username,
    (
      round(coalesce(completion.completion, 0))
      + least(50, coalesce(completion.challenges, 0) * 8)
      + least(30, coalesce(extra.extra_days, 0))
      + least(10, coalesce(shared.days, 0))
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
  left join shared on shared.member_id = profiles.id
  left join bp_pair on bp_pair.member_id = profiles.id
  left join ldl_row on ldl_row.member_id = profiles.id
  left join apob_row on apob_row.member_id = profiles.id
  where profiles.suspended_at is null;
$$;

revoke all on function public.proof_member_scores() from public, anon, authenticated;

notify pgrst, 'reload schema';
