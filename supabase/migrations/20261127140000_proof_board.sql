-- Proof Board scores and member ranks.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- If the editor shows a bar that says [1 line collapsed], click the arrow beside the line numbers so the script opens.
-- Click Run with nothing highlighted. Safe to re-run.
-- Leave science_outcome_label empty until a reviewer enters an approved research result.
-- Do not copy sample or draft study figures into that column.

alter table public.missions
  add column if not exists science_outcome_label text,
  add column if not exists science_outcome_rank numeric;

alter table public.missions
  drop constraint if exists missions_science_outcome_label;

alter table public.missions
  add constraint missions_science_outcome_label
  check (
    science_outcome_label is null
    or char_length(btrim(science_outcome_label)) between 1 and 80
  );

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
  outcome_ready boolean := false;
  outcome_label text := null;
  outcome_rank numeric := null;
begin
  select * into mission from public.missions where id = p_mission_id;

  if not found then
    return '{}'::jsonb;
  end if;

  select round(avg(ratings.stars)::numeric, 1), count(*)::integer
  into stars, star_count
  from public.ratings
  left join public.enrollments on enrollments.id = ratings.enrollment_id
  where (ratings.mission_id = mission.id or enrollments.mission_id = mission.id)
    and ratings.hidden is not true;

  if coalesce(star_count, 0) = 0 then
    stars := null;
  end if;

  if mission.type = 'community' then
    science := 'not_studied';
  elsif mission.content_review_status = 'approved'
    and coalesce(mission.content_review_label, '') not ilike '%draft%'
    and mission.science_grade is not null
    and coalesce(mission.science_note, '') not ilike '%draft%'
    and coalesce(mission.science_note, '') not ilike '%sample%'
  then
    science := mission.science_grade::text;
  else
    science := 'in_review';
  end if;

  if mission.content_review_status = 'approved'
    and coalesce(mission.content_review_label, '') not ilike '%draft%'
    and mission.science_outcome_label is not null
    and mission.science_outcome_label not ilike '%draft%'
    and mission.science_outcome_label not ilike '%sample%'
  then
    outcome_ready := true;
    outcome_label := btrim(mission.science_outcome_label);
    outcome_rank := mission.science_outcome_rank;
  end if;

  return jsonb_build_object(
    'science', science,
    'scienceOutcome', jsonb_build_object(
      'ready', outcome_ready,
      'label', outcome_label,
      'rank', outcome_rank
    ),
    'stars', stars,
    'starCount', coalesce(star_count, 0),
    'lowerIsBetter', mission.target_metric is distinct from 'hdl',
    'clean', public.pooled_stats(mission.id, 'clean'),
    'combo', public.pooled_stats(mission.id, 'combo')
  );
end;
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
    bp as (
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
    ldl as (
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
    scored as (
      select
        profiles.username,
        round(coalesce(completion.completion, 0))::integer as completion,
        coalesce(completion.challenges, 0)::integer as challenges,
        coalesce(extra.extra_days, 0)::integer as extra_days,
        case
          when bp.systolic < 130 and bp.diastolic < 80 then '130'
          when bp.systolic < 140 and bp.diastolic < 90 then '140'
          else 'none'
        end as bp,
        case
          when ldl.mg < 55 then '55'
          when ldl.mg < 70 then '70'
          when ldl.mg < 100 then '100'
          else 'none'
        end as ldl,
        (
          round(coalesce(completion.completion, 0))
          + least(50, coalesce(completion.challenges, 0) * 8)
          + least(30, coalesce(extra.extra_days, 0))
          + case
              when bp.systolic < 130 and bp.diastolic < 80 then 30
              when bp.systolic < 140 and bp.diastolic < 90 then 15
              else 0
            end
          + case
              when ldl.mg < 55 then 30
              when ldl.mg < 70 then 20
              when ldl.mg < 100 then 10
              else 0
            end
        )::integer as score
      from public.profiles
      left join completion on completion.member_id = profiles.id
      left join extra on extra.member_id = profiles.id
      left join bp on bp.member_id = profiles.id
      left join ldl on ldl.member_id = profiles.id
      where profiles.suspended_at is null
    ),
    ranked as (
      select
        row_number() over (order by scored.score desc, scored.username asc) as place,
        scored.username,
        scored.score,
        scored.completion,
        scored.challenges,
        scored.extra_days,
        scored.bp,
        scored.ldl
      from scored
      where scored.score > 0
      order by scored.score desc, scored.username asc
      limit 10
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
    from ranked
  ), '[]'::jsonb);
end;
$$;

revoke all on function public.proof_leaderboard() from public;
grant execute on function public.proof_leaderboard() to authenticated;

notify pgrst, 'reload schema';
