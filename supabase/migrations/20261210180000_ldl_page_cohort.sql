-- Aggregate-only stats for public LDL value pages. No usernames or individual readings.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- If the editor shows a bar that says [1 line collapsed], click the arrow beside the line numbers so the script opens.
-- Click Run with nothing highlighted. Safe to re-run.

create or replace function public.ldl_page_cohort(p_ldl integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  n integer := 0;
  lo numeric;
  hi numeric;
  median_change numeric;
  share_130 numeric;
  share_100 numeric;
  share_70 numeric;
  challenge_list jsonb := '[]'::jsonb;
begin
  if p_ldl is null or p_ldl < 71 or p_ldl > 300 then
    return jsonb_build_object('ok', false, 'code', 'bad_value');
  end if;

  lo := p_ldl - 5;
  hi := p_ldl + 5;

  with first_ldl as (
    select distinct on (readings.member_id)
      readings.member_id,
      case
        when readings.unit = 'mmol_l' then readings.value * 38.67
        else readings.value
      end as mg,
      readings.measured_at
    from public.readings
    where readings.metric = 'ldl'
    order by readings.member_id, readings.measured_at asc
  ),
  cohort as (
    select first_ldl.member_id, first_ldl.mg as first_mg, first_ldl.measured_at as first_at
    from first_ldl
    where first_ldl.mg >= lo and first_ldl.mg <= hi
  )
  select count(*)::integer into n from cohort;

  if n < 10 then
    return jsonb_build_object('ok', true, 'ready', false, 'count', n);
  end if;

  with first_ldl as (
    select distinct on (readings.member_id)
      readings.member_id,
      case
        when readings.unit = 'mmol_l' then readings.value * 38.67
        else readings.value
      end as mg,
      readings.measured_at
    from public.readings
    where readings.metric = 'ldl'
    order by readings.member_id, readings.measured_at asc
  ),
  cohort as (
    select first_ldl.member_id, first_ldl.mg as first_mg, first_ldl.measured_at as first_at
    from first_ldl
    where first_ldl.mg >= lo and first_ldl.mg <= hi
  ),
  latest as (
    select distinct on (readings.member_id)
      readings.member_id,
      case
        when readings.unit = 'mmol_l' then readings.value * 38.67
        else readings.value
      end as mg
    from public.readings
    join cohort on cohort.member_id = readings.member_id
    where readings.metric = 'ldl'
      and readings.measured_at > cohort.first_at
    order by readings.member_id, readings.measured_at desc
  ),
  paired as (
    select cohort.first_mg, latest.mg as latest_mg
    from cohort
    join latest on latest.member_id = cohort.member_id
  )
  select
    percentile_cont(0.5) within group (order by paired.latest_mg - paired.first_mg),
    avg((paired.latest_mg < 130)::int),
    avg((paired.latest_mg < 100)::int),
    avg((paired.latest_mg < 70)::int)
  into median_change, share_130, share_100, share_70
  from paired;

  select coalesce(jsonb_agg(jsonb_build_object(
    'name', listed.name,
    'count', listed.members
  ) order by listed.members desc, listed.name), '[]'::jsonb)
  into challenge_list
  from (
    select missions.name, count(distinct enrollments.member_id)::integer as members
    from public.enrollments
    join public.missions on missions.id = enrollments.mission_id
    join (
      select first_ldl.member_id
      from (
        select distinct on (readings.member_id)
          readings.member_id,
          case
            when readings.unit = 'mmol_l' then readings.value * 38.67
            else readings.value
          end as mg
        from public.readings
        where readings.metric = 'ldl'
        order by readings.member_id, readings.measured_at asc
      ) first_ldl
      where first_ldl.mg >= lo and first_ldl.mg <= hi
    ) people on people.member_id = enrollments.member_id
    where missions.target_metric = 'ldl' or missions.category = 'lifestyle'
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
    'reached130', round(100 * coalesce(share_130, 0)),
    'reached100', round(100 * coalesce(share_100, 0)),
    'reached70', round(100 * coalesce(share_70, 0)),
    'challenges', challenge_list
  );
end;
$$;

revoke all on function public.ldl_page_cohort(integer) from public;
grant execute on function public.ldl_page_cohort(integer) to anon, authenticated;

notify pgrst, 'reload schema';
