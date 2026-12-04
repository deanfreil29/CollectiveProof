-- Dashboard ranking for the signed-in member.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens.
-- Click Run with nothing highlighted. Safe to re-run.
-- This replaces proof_leaderboard() so the Proof Board and this ranking use the same scores.
-- Do not seed sample ranks, readings, or outcomes.

-- One row per member who is not suspended, including a score of 0.
-- Points match the Proof Board: average completion, 8 per challenge joined (cap 50),
-- 1 per distinct day after a challenge (cap 30), latest paired blood pressure, latest LDL in mg/dL.
-- mmol/L LDL is multiplied by 38.67, the same factor the Proof Board uses.
-- Raw readings are not returned. Rank is applied by the functions below.
-- Not granted to members, because the row list includes every member id.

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
          when stats.status = 'completed' then 100
          else least(100, coalesce(window_logs.logged, 0) * 100.0 / greatest(stats.duration_days, 1))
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
      + case
          when ldl_row.mg < 55 then 30
          when ldl_row.mg < 70 then 20
          when ldl_row.mg < 100 then 10
          else 0
        end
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
  where profiles.suspended_at is null;
$$;

create or replace function public.proof_leaderboard()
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
    with ranked as (
      select
        row_number() over (order by scores.score desc, scores.username asc) as place,
        scores.username,
        scores.score,
        scores.completion,
        scores.challenges,
        scores.extra_days,
        scores.bp,
        scores.ldl
      from public.proof_member_scores() scores
      where scores.score > 0
    )
    select jsonb_agg(
      jsonb_build_object(
        'rank', ranked.place,
        'username', ranked.username,
        'score', ranked.score,
        'completion', ranked.completion,
        'challenges', ranked.challenges,
        'extraDays', ranked.extra_days,
        'bp', ranked.bp,
        'ldl', ranked.ldl
      )
      order by ranked.place
    )
    from (
      select *
      from ranked
      order by ranked.place
      limit 10
    ) ranked
  ), '[]'::jsonb);
end;
$$;

-- ok is false when nobody is signed in, or the member is not active.
-- rank is null when the score is 0. total counts members with a score above 0.
-- A stricter blood pressure, LDL, or ApoB goal also earns the looser goal. Points are not stacked.

create or replace function public.my_proof_standing()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if auth.uid() is null or not public.is_active_member() then
    return jsonb_build_object('ok', false);
  end if;

  result := (
    with scores as (
      select * from public.proof_member_scores()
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
      where systolic.member_id = auth.uid()
        and systolic.metric = 'systolic'
      order by systolic.member_id, systolic.measured_at desc
    ),
    tg_row as (
      select distinct on (readings.member_id)
        readings.member_id,
        case
          when readings.unit = 'mmol_l' then readings.value * 88.57396
          else readings.value
        end as mg
      from public.readings
      where readings.member_id = auth.uid()
        and readings.metric = 'triglycerides'
        and readings.unit in ('mg_dl', 'mmol_l')
      order by readings.member_id, readings.measured_at desc
    ),
    apob_row as (
      select distinct on (readings.member_id)
        readings.member_id,
        readings.value as mg
      from public.readings
      where readings.member_id = auth.uid()
        and readings.metric = 'other'
        and readings.unit = 'mg_dl'
        and regexp_replace(lower(coalesce(readings.metric_label, '')), '[^a-z0-9]+', '', 'g') = 'apob'
      order by readings.member_id, readings.measured_at desc
    ),
    ranked as (
      select
        scores.member_id,
        (row_number() over (order by scores.score desc, scores.username asc))::integer as place
      from scores
      where scores.score > 0
    ),
    mine as (
      select * from scores where scores.member_id = auth.uid()
    )
    select jsonb_build_object(
      'ok', true,
      'rank', case when mine.score > 0 then ranked.place else null end,
      'total', (select count(*)::integer from scores where scores.score > 0),
      'score', coalesce(mine.score, 0),
      'completed', coalesce(mine.completed, 0),
      'bp120', coalesce(bp_pair.systolic < 120 and bp_pair.diastolic < 70, false),
      'bp140', coalesce(mine.bp in ('130', '140'), false),
      'bp130', coalesce(mine.bp = '130', false),
      'tg150', coalesce(tg_row.mg < 150, false),
      'ldl100', coalesce(mine.ldl in ('55', '70', '100'), false),
      'ldl70', coalesce(mine.ldl in ('55', '70'), false),
      'ldl55', coalesce(mine.ldl = '55', false),
      'apob100', coalesce(apob_row.mg < 100, false),
      'apob70', coalesce(apob_row.mg < 70, false),
      'apob55', coalesce(apob_row.mg < 55, false)
    )
    from mine
    left join ranked on ranked.member_id = mine.member_id
    left join bp_pair on bp_pair.member_id = mine.member_id
    left join tg_row on tg_row.member_id = mine.member_id
    left join apob_row on apob_row.member_id = mine.member_id
  );

  return coalesce(result, jsonb_build_object('ok', false));
end;
$$;

revoke all on function public.proof_member_scores() from public, anon, authenticated;
revoke all on function public.proof_leaderboard() from public;
revoke all on function public.my_proof_standing() from public;

grant execute on function public.proof_leaderboard() to authenticated;
grant execute on function public.my_proof_standing() to authenticated;

notify pgrst, 'reload schema';
