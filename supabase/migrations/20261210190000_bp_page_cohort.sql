-- Aggregate-only stats for public systolic blood pressure value pages. No usernames or individual readings.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- If the editor shows a bar that says [1 line collapsed], click the arrow beside the line numbers so the script opens.
-- Click Run with nothing highlighted. Safe to re-run.

create or replace function public.bp_page_cohort(p_sbp integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  n integer := 0;
  median_change numeric;
  share_140 numeric;
  share_130 numeric;
  share_120 numeric;
  challenge_list jsonb := '[]'::jsonb;
begin
  if p_sbp is null or p_sbp < 90 or p_sbp > 200 then
    return jsonb_build_object('ok', false, 'code', 'bad_value');
  end if;

  with first_sbp as (
    select distinct on (readings.member_id)
      readings.member_id,
      readings.value
    from public.readings
    where readings.metric = 'systolic'
    order by readings.member_id, readings.measured_at asc
  )
  select count(*)::integer into n
  from first_sbp
  where first_sbp.value between p_sbp - 5 and p_sbp + 5;

  if n < 10 then
    return jsonb_build_object('ok', true, 'ready', false, 'count', n);
  end if;

  with first_sbp as (
    select distinct on (readings.member_id)
      readings.member_id,
      readings.value,
      readings.measured_at
    from public.readings
    where readings.metric = 'systolic'
    order by readings.member_id, readings.measured_at asc
  ),
  cohort as (
    select first_sbp.member_id, first_sbp.value as first_value, first_sbp.measured_at as first_at
    from first_sbp
    where first_sbp.value between p_sbp - 5 and p_sbp + 5
  ),
  latest as (
    select distinct on (readings.member_id)
      readings.member_id,
      readings.value as latest_value
    from public.readings
    join cohort on cohort.member_id = readings.member_id
    where readings.metric = 'systolic'
      and readings.measured_at > cohort.first_at
    order by readings.member_id, readings.measured_at desc
  )
  select
    percentile_cont(0.5) within group (order by latest.latest_value - cohort.first_value),
    avg((latest.latest_value < 140)::int),
    avg((latest.latest_value < 130)::int),
    avg((latest.latest_value < 120)::int)
  into median_change, share_140, share_130, share_120
  from cohort
  join latest on latest.member_id = cohort.member_id;

  with first_sbp as (
    select distinct on (readings.member_id)
      readings.member_id,
      readings.value
    from public.readings
    where readings.metric = 'systolic'
    order by readings.member_id, readings.measured_at asc
  ),
  people as (
    select first_sbp.member_id
    from first_sbp
    where first_sbp.value between p_sbp - 5 and p_sbp + 5
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'name', listed.name,
    'count', listed.members
  ) order by listed.members desc, listed.name), '[]'::jsonb)
  into challenge_list
  from (
    select missions.name, count(distinct enrollments.member_id)::integer as members
    from public.enrollments
    join public.missions on missions.id = enrollments.mission_id
    join people on people.member_id = enrollments.member_id
    where missions.target_metric in ('systolic', 'diastolic') or missions.category = 'lifestyle'
    group by missions.name
    having count(distinct enrollments.member_id) >= 3
    order by members desc, missions.name
    limit 6
  ) listed;

  return jsonb_build_object(
    'ok', true,
    'ready', true,
    'count', n,
    'medianChange', round(coalesce(median_change, 0)),
    'reached140', round(100 * coalesce(share_140, 0)),
    'reached130', round(100 * coalesce(share_130, 0)),
    'reached120', round(100 * coalesce(share_120, 0)),
    'challenges', challenge_list
  );
end;
$$;

revoke all on function public.bp_page_cohort(integer) from public;
grant execute on function public.bp_page_cohort(integer) to anon, authenticated;

notify pgrst, 'reload schema';
