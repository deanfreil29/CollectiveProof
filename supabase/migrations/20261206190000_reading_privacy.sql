-- A logged reading is shared with the community unless the member marks it private.
-- Private readings stay on that member's log and dashboard.
-- They are left out of challenge outcomes, season ranking, and season points.
-- Safe to re-run.

alter table public.readings
  add column if not exists keep_private boolean not null default false;

comment on column public.readings.keep_private is
  'When true, only the member can see this reading. It is left out of community outcomes, season ranking, and points.';

alter table public.readings drop constraint if exists readings_link_mode_check;
alter table public.readings
  add constraint readings_link_mode_check
  check (link_mode in ('window', 'selected', 'private'));

create or replace function public.save_logged_readings(
  p_readings jsonb,
  p_confirm_unusual boolean,
  p_keep_private boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  uid uuid := auth.uid();
  saved jsonb;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  saved := public.save_readings(null, p_readings, p_confirm_unusual);

  if coalesce((saved ->> 'ok')::boolean, false) is not true then
    return saved;
  end if;

  if coalesce(p_keep_private, false) then
    update public.readings
    set keep_private = true,
        link_mode = 'private'
    where readings.member_id = uid
      and readings.enrollment_id is null
      and readings.entered_at = now();
    return saved;
  end if;

  insert into public.reading_enrollments (reading_id, enrollment_id)
  select readings.id, enrollments.id
  from public.readings
  join public.enrollments
    on enrollments.member_id = uid
   and enrollments.status = 'active'
  join public.missions on missions.id = enrollments.mission_id
  where readings.member_id = uid
    and readings.enrollment_id is null
    and readings.entered_at = now()
    and (
      (readings.metric in ('systolic', 'diastolic') and missions.target_metric = 'blood_pressure')
      or readings.metric::text = missions.target_metric
    )
  on conflict do nothing;

  update public.readings
  set link_mode = 'selected'
  where readings.member_id = uid
    and readings.enrollment_id is null
    and readings.link_mode = 'window'
    and readings.entered_at = now()
    and exists (
      select 1
      from public.reading_enrollments linked
      where linked.reading_id = readings.id
    );

  return saved;
end;
$fn$;

revoke all on function public.save_logged_readings(jsonb, boolean, boolean) from public, anon;
grant execute on function public.save_logged_readings(jsonb, boolean, boolean) to authenticated, service_role;

create or replace function public.pooled_change(p_enrollment_id uuid)
returns table (pct numeric, absolute numeric, diastolic_absolute numeric)
language plpgsql
security definer
set search_path = public
as $$
declare
  en public.enrollments%rowtype;
  target text;
  n_start_sys integer;
  n_end_sys integer;
  n_start_dia integer;
  n_end_dia integer;
  start_sys numeric;
  end_sys numeric;
  start_dia numeric;
  end_dia numeric;
  baseline_at timestamptz;
  start_lipid numeric;
  end_lipid numeric;
begin
  select * into en from public.enrollments where id = p_enrollment_id;

  if not found
    or en.share_results is not true
    or en.status not in ('completed', 'ended_early')
    or en.ended_at is null
    or en.result_tag is null
  then
    return;
  end if;

  if not exists (
    select 1
    from public.ratings
    where enrollment_id = en.id
      and hidden is not true
      and medication_changed is false
  ) then
    return;
  end if;

  select missions.target_metric into target
  from public.missions
  where missions.id = en.mission_id;

  if target = 'blood_pressure' then
    if en.ended_at < en.started_at + interval '14 days' then
      return;
    end if;

    select count(*)::integer, avg(readings.value)
    into n_start_sys, start_sys
    from public.readings
    where readings.member_id = en.member_id and readings.keep_private = false
      and readings.metric = 'systolic'
      and readings.unit = 'mmhg'
      and readings.measured_at >= en.started_at - interval '7 days'
      and readings.measured_at < en.started_at + interval '7 days'
      and (
        readings.link_mode = 'window'
        or readings.enrollment_id = en.id
        or exists (
          select 1
          from public.reading_enrollments linked
          where linked.reading_id = readings.id
            and linked.enrollment_id = en.id
        )
      );

    select count(*)::integer, avg(readings.value)
    into n_end_sys, end_sys
    from public.readings
    where readings.member_id = en.member_id and readings.keep_private = false
      and readings.metric = 'systolic'
      and readings.unit = 'mmhg'
      and readings.measured_at >= en.ended_at - interval '7 days'
      and readings.measured_at <= en.ended_at + interval '12 hours'
      and (
        readings.link_mode = 'window'
        or readings.enrollment_id = en.id
        or exists (
          select 1
          from public.reading_enrollments linked
          where linked.reading_id = readings.id
            and linked.enrollment_id = en.id
        )
      );

    select count(*)::integer, avg(readings.value)
    into n_start_dia, start_dia
    from public.readings
    where readings.member_id = en.member_id and readings.keep_private = false
      and readings.metric = 'diastolic'
      and readings.unit = 'mmhg'
      and readings.measured_at >= en.started_at - interval '7 days'
      and readings.measured_at < en.started_at + interval '7 days'
      and (
        readings.link_mode = 'window'
        or readings.enrollment_id = en.id
        or exists (
          select 1
          from public.reading_enrollments linked
          where linked.reading_id = readings.id
            and linked.enrollment_id = en.id
        )
      );

    select count(*)::integer, avg(readings.value)
    into n_end_dia, end_dia
    from public.readings
    where readings.member_id = en.member_id and readings.keep_private = false
      and readings.metric = 'diastolic'
      and readings.unit = 'mmhg'
      and readings.measured_at >= en.ended_at - interval '7 days'
      and readings.measured_at <= en.ended_at + interval '12 hours'
      and (
        readings.link_mode = 'window'
        or readings.enrollment_id = en.id
        or exists (
          select 1
          from public.reading_enrollments linked
          where linked.reading_id = readings.id
            and linked.enrollment_id = en.id
        )
      );

    if n_start_sys < 2 or n_end_sys < 2 or n_start_dia < 2 or n_end_dia < 2 then
      return;
    end if;

    if start_sys is null or start_sys <= 0 or end_sys is null or start_dia is null or end_dia is null then
      return;
    end if;

    pct := round(((end_sys - start_sys) / start_sys) * 100, 1);
    absolute := round(end_sys - start_sys, 1);
    diastolic_absolute := round(end_dia - start_dia, 1);
    return next;
    return;
  end if;

  if target not in ('ldl', 'hdl', 'triglycerides', 'total_cholesterol', 'apob') then
    return;
  end if;

  select readings.measured_at, public.canonical_reading(target, readings.value, readings.unit::text)
  into baseline_at, start_lipid
  from public.readings
  where readings.member_id = en.member_id and readings.keep_private = false
    and readings.metric::text = target
    and readings.measured_at >= en.started_at - interval '30 days'
    and readings.measured_at <= en.started_at + interval '1 day'
    and public.canonical_reading(target, readings.value, readings.unit::text) is not null
    and (
      readings.link_mode = 'window'
      or readings.enrollment_id = en.id
      or exists (
        select 1
        from public.reading_enrollments linked
        where linked.reading_id = readings.id
          and linked.enrollment_id = en.id
      )
    )
  order by abs(extract(epoch from (readings.measured_at - en.started_at)))
  limit 1;

  if baseline_at is null or start_lipid is null or start_lipid <= 0 then
    return;
  end if;

  select public.canonical_reading(target, readings.value, readings.unit::text)
  into end_lipid
  from public.readings
  where readings.member_id = en.member_id and readings.keep_private = false
    and readings.metric::text = target
    and readings.measured_at >= en.started_at + interval '28 days'
    and readings.measured_at > baseline_at
    and readings.measured_at <= en.ended_at + interval '30 days'
    and public.canonical_reading(target, readings.value, readings.unit::text) is not null
    and (
      readings.link_mode = 'window'
      or readings.enrollment_id = en.id
      or exists (
        select 1
        from public.reading_enrollments linked
        where linked.reading_id = readings.id
          and linked.enrollment_id = en.id
      )
    )
  order by readings.measured_at desc
  limit 1;

  if end_lipid is null then
    return;
  end if;

  pct := round(((end_lipid - start_lipid) / start_lipid) * 100, 1);
  absolute := round(end_lipid - start_lipid, 1);
  diastolic_absolute := null;
  return next;
end;
$$;


create or replace function public.season_entry_results(p_season_id uuid, p_today date)
returns table (
  entry_id uuid,
  user_id uuid,
  username text,
  bib_number integer,
  condition text,
  marker text,
  registered_at timestamptz,
  baseline numeric,
  baseline_diastolic numeric,
  baseline_days integer,
  latest numeric,
  latest_diastolic numeric,
  latest_days integer,
  latest_on date,
  official boolean,
  linked_finish boolean,
  drop_abs numeric,
  drop_pct numeric,
  tier_label text,
  hold integer,
  rankable boolean,
  outlier boolean,
  status text,
  cohort_key text,
  cohort_label text,
  overall_rank integer,
  cohort_rank integer
)
language sql
stable
security definer
set search_path = public
as $fn$
  with season as (
    select * from public.seasons where id = p_season_id
  ),
  cfg as (
    select
      coalesce(public.season_setting_number('ldl_mg_dl_per_mmol'), 38.67) as ldl_factor,
      coalesce(public.season_setting_number('triglycerides_mg_dl_per_mmol'), 88.57396) as tg_factor,
      public.season_setting_number('triglycerides_direct_ldl_mg_dl') as tg_line,
      public.season_setting_number('ldl_finish_tiers', 'eliteUnder') as ldl_t3,
      public.season_setting_number('ldl_finish_tiers', 'optimalUnder') as ldl_t2,
      public.season_setting_number('ldl_finish_tiers', 'goalUnder') as ldl_t1,
      public.season_setting_number('apob_finish_tiers', 'eliteUnder') as apob_t3,
      public.season_setting_number('apob_finish_tiers', 'optimalUnder') as apob_t2,
      public.season_setting_number('apob_finish_tiers', 'goalUnder') as apob_t1,
      coalesce(public.season_setting_number('ldl_hold_orders', 'under55'), 3)::integer as h3,
      coalesce(public.season_setting_number('ldl_hold_orders', 'under70'), 2)::integer as h2,
      coalesce(public.season_setting_number('ldl_hold_orders', 'under100'), 1)::integer as h1,
      public.season_setting_number('outlier_no_meds_pct') as out_none,
      public.season_setting_number('outlier_any_meds_pct') as out_any,
      coalesce(public.season_setting_number('bp_baseline_days'), 7)::integer as bp_base_days,
      coalesce(public.season_setting_number('bp_finish_days'), 7)::integer as bp_fin_days,
      coalesce(public.season_setting_number('bp_min_reading_days'), 3)::integer as bp_min_days,
      coalesce((select value -> 'tiers' from public.season_config where key = 'bp_finish_tiers'), '[]'::jsonb) as bp_tiers,
      coalesce((select value -> 'bands' from public.season_config where key = 'cholesterol_cohorts'), '[]'::jsonb) as chol_bands,
      coalesce((select value -> 'bands' from public.season_config where key = 'bp_cohorts'), '[]'::jsonb) as bp_bands
  ),
  entries as (
    select
      e.id,
      e.user_id,
      p.username,
      e.bib_number,
      e.condition::text as condition,
      coalesce(e.marker, case when e.condition = 'blood_pressure' then 'bp' else 'ldl' end) as marker,
      e.registered_at,
      e.outlier_cleared_at,
      coalesce(sc.rankable, true) as base_rankable
    from public.season_entries e
    join public.profiles p on p.id = e.user_id and p.suspended_at is null
    left join public.season_scores sc on sc.season_entry_id = e.id
    where e.season_id = p_season_id
  ),
  chol_raw as (
    select
      en.id,
      base.id as b_id,
      base.value as b_value,
      base.unit::text as b_unit,
      base.ldl_method as b_method,
      btg.value as btg_value,
      btg.unit::text as btg_unit,
      coalesce(linked.value, inwin.value) as f_value,
      coalesce(linked.unit, inwin.unit)::text as f_unit,
      coalesce(linked.ldl_method, inwin.ldl_method) as f_method,
      coalesce(linked.measured_at, inwin.measured_at) as f_at,
      linked.id is not null as linked_finish,
      prov.value as p_value,
      prov.unit::text as p_unit,
      prov.measured_at as p_at,
      coalesce(ftg_linked.value, ftg_win.value) as ftg_value,
      coalesce(ftg_linked.unit, ftg_win.unit)::text as ftg_unit,
      exists (
        select 1 from public.med_events m
        where m.season_entry_id = en.id
          and m.kind in ('lipid', 'red_yeast_rice', 'glp1', 'procedure')
      ) as on_meds
    from entries en
    cross join season
    left join lateral (
      select r.id, r.value, r.unit, r.ldl_method
      from public.season_readings sr
      join public.readings r on r.id = sr.reading_id
      where sr.season_entry_id = en.id and sr.role in ('baseline_ldl', 'baseline_apob')
      limit 1
    ) base on true
    left join lateral (
      select r.value, r.unit
      from public.season_readings sr
      join public.readings r on r.id = sr.reading_id
      where sr.season_entry_id = en.id and sr.role = 'baseline_triglycerides'
      limit 1
    ) btg on true
    left join lateral (
      select r.id, r.value, r.unit, r.ldl_method, r.measured_at
      from public.season_readings sr
      join public.readings r on r.id = sr.reading_id
      where sr.season_entry_id = en.id and sr.role in ('finish_ldl', 'finish_apob')
      limit 1
    ) linked on true
    left join lateral (
      select r.value, r.unit, r.ldl_method, r.measured_at
      from public.readings r
      where r.member_id = en.user_id
        and r.keep_private = false
        and r.metric::text = en.marker
        and r.id is distinct from base.id
        and (r.measured_at at time zone 'America/Los_Angeles')::date
          between season.ldl_finish_window_start and least(season.ldl_finish_window_end, p_today)
      order by r.measured_at desc
      limit 1
    ) inwin on true
    left join lateral (
      select r.value, r.unit, r.measured_at
      from public.readings r
      where r.member_id = en.user_id
        and r.keep_private = false
        and r.metric::text = en.marker
        and r.id is distinct from base.id
        and (r.measured_at at time zone 'America/Los_Angeles')::date >= season.starts_on
        and (r.measured_at at time zone 'America/Los_Angeles')::date < season.ldl_finish_window_start
        and (r.measured_at at time zone 'America/Los_Angeles')::date <= p_today
      order by r.measured_at desc
      limit 1
    ) prov on true
    left join lateral (
      select r.value, r.unit
      from public.season_readings sr
      join public.readings r on r.id = sr.reading_id
      where sr.season_entry_id = en.id and sr.role = 'finish_triglycerides'
      limit 1
    ) ftg_linked on true
    left join lateral (
      select r.value, r.unit
      from public.readings r
      where r.member_id = en.user_id
        and r.keep_private = false
        and r.metric = 'triglycerides'
        and (r.measured_at at time zone 'America/Los_Angeles')::date
          between season.ldl_finish_window_start and least(season.ldl_finish_window_end, p_today)
      order by r.measured_at desc
      limit 1
    ) ftg_win on true
    where en.condition = 'cholesterol'
  ),
  chol as (
    select
      c.*,
      case when c.b_unit = 'mmol_l' then c.b_value * cfg.ldl_factor else c.b_value end as b_mg,
      case
        when c.f_value is null then null
        when c.f_unit = 'mmol_l' then c.f_value * cfg.ldl_factor
        else c.f_value
      end as f_mg,
      case
        when c.p_value is null then null
        when c.p_unit = 'mmol_l' then c.p_value * cfg.ldl_factor
        else c.p_value
      end as p_mg,
      case when c.btg_unit = 'mmol_l' then c.btg_value * cfg.tg_factor else c.btg_value end as btg_mg,
      case when c.ftg_unit = 'mmol_l' then c.ftg_value * cfg.tg_factor else c.ftg_value end as ftg_mg
    from chol_raw c
    cross join cfg
  ),
  bp_pairs as (
    select
      s.member_id,
      (s.measured_at at time zone 'America/Los_Angeles')::date as day,
      s.value as sys,
      d.value as dia
    from public.readings s
    join public.readings d
      on d.member_id = s.member_id
     and d.metric = 'diastolic'
     and d.measured_at = s.measured_at
    where s.metric = 'systolic'
      and s.keep_private = false
      and d.keep_private = false
      and s.member_id in (select en.user_id from entries en where en.condition = 'blood_pressure')
  ),
  bp as (
    select
      en.id,
      bb.sys as b_sys,
      bb.dia as b_dia,
      coalesce(bb.days, 0) as b_days,
      lb.sys as l_sys,
      lb.dia as l_dia,
      coalesce(lb.days, 0) as l_days,
      lb.last_day as l_on
    from entries en
    cross join season
    cross join cfg
    left join lateral (
      select avg(bp_pairs.sys) as sys, avg(bp_pairs.dia) as dia, count(distinct bp_pairs.day)::integer as days
      from bp_pairs
      where bp_pairs.member_id = en.user_id
        and bp_pairs.day between season.starts_on - cfg.bp_base_days and season.starts_on - 1
    ) bb on true
    left join lateral (
      select
        avg(bp_pairs.sys) as sys,
        avg(bp_pairs.dia) as dia,
        count(distinct bp_pairs.day)::integer as days,
        max(bp_pairs.day) as last_day
      from bp_pairs
      where bp_pairs.member_id = en.user_id
        and p_today >= season.starts_on
        and bp_pairs.day >= season.starts_on
        and bp_pairs.day between least(p_today, season.ends_on) - cfg.bp_fin_days + 1 and least(p_today, season.ends_on)
    ) lb on true
    where en.condition = 'blood_pressure'
  ),
  unified as (
    select
      en.id as entry_id,
      en.user_id,
      en.username,
      en.bib_number,
      en.condition,
      en.marker,
      en.registered_at,
      round(chol.b_mg, 1) as baseline,
      null::numeric as baseline_diastolic,
      null::integer as baseline_days,
      round(coalesce(chol.f_mg, chol.p_mg), 1) as latest,
      null::numeric as latest_diastolic,
      null::integer as latest_days,
      (coalesce(chol.f_at, chol.p_at) at time zone 'America/Los_Angeles')::date as latest_on,
      chol.f_mg is not null as official,
      chol.linked_finish,
      en.base_rankable
        and not (
          en.marker = 'ldl'
          and cfg.tg_line is not null
          and (coalesce(chol.btg_mg, 0) >= cfg.tg_line or coalesce(chol.ftg_mg, 0) >= cfg.tg_line)
          and (
            chol.b_method is distinct from 'direct'
            or (chol.f_value is not null and chol.f_method is distinct from 'direct')
          )
        ) as rankable,
      chol.on_meds,
      en.outlier_cleared_at
    from entries en
    join chol on chol.id = en.id
    cross join cfg
    union all
    select
      en.id,
      en.user_id,
      en.username,
      en.bib_number,
      en.condition,
      en.marker,
      en.registered_at,
      case when bp.b_days >= cfg.bp_min_days then round(bp.b_sys) end,
      case when bp.b_days >= cfg.bp_min_days then round(bp.b_dia) end,
      bp.b_days,
      case when bp.l_days >= cfg.bp_min_days then round(bp.l_sys) end,
      case when bp.l_days >= cfg.bp_min_days then round(bp.l_dia) end,
      bp.l_days,
      bp.l_on,
      bp.l_days >= cfg.bp_min_days and p_today > season.ends_on,
      false,
      en.base_rankable,
      false,
      en.outlier_cleared_at
    from entries en
    join bp on bp.id = en.id
    cross join cfg
    cross join season
  ),
  scored as (
    select
      u.*,
      case when u.baseline is not null and u.latest is not null then round(u.baseline - u.latest, 1) end as drop_abs,
      case
        when u.baseline is not null and u.latest is not null and u.baseline > 0
          then round((u.baseline - u.latest) / u.baseline * 100, 1)
      end as drop_pct,
      tier.label as tier_label,
      tier.hold,
      cohort.key as cohort_key,
      cohort.label as cohort_label
    from unified u
    cross join cfg
    left join lateral (
      select t.label, t.hold
      from (
        select 'LDL under ' || cfg.ldl_t3 as label, cfg.h3 as hold, 1 as n
        where u.marker = 'ldl' and u.latest < cfg.ldl_t3
        union all
        select 'LDL under ' || cfg.ldl_t2, cfg.h2, 2 where u.marker = 'ldl' and u.latest < cfg.ldl_t2
        union all
        select 'LDL under ' || cfg.ldl_t1, cfg.h1, 3 where u.marker = 'ldl' and u.latest < cfg.ldl_t1
        union all
        select 'ApoB under ' || cfg.apob_t3, cfg.h3, 1 where u.marker = 'apob' and u.latest < cfg.apob_t3
        union all
        select 'ApoB under ' || cfg.apob_t2, cfg.h2, 2 where u.marker = 'apob' and u.latest < cfg.apob_t2
        union all
        select 'ApoB under ' || cfg.apob_t1, cfg.h1, 3 where u.marker = 'apob' and u.latest < cfg.apob_t1
        union all
        select
          'BP under ' || (line.item ->> 'systolic') || '/' || (line.item ->> 'diastolic'),
          (jsonb_array_length(cfg.bp_tiers) - line.n + 1)::integer,
          line.n::integer
        from jsonb_array_elements(cfg.bp_tiers) with ordinality as line(item, n)
        where u.marker = 'bp'
          and u.latest < (line.item ->> 'systolic')::numeric
          and u.latest_diastolic < (line.item ->> 'diastolic')::numeric
      ) t
      order by t.n
      limit 1
    ) tier on true
    left join lateral (
      select band.item ->> 'key' as key, band.item ->> 'label' as label
      from jsonb_array_elements(case when u.marker = 'bp' then cfg.bp_bands else cfg.chol_bands end)
        with ordinality as band(item, n)
      where u.baseline is not null
        and (
          (band.item ->> case u.marker when 'ldl' then 'ldlUnder' when 'apob' then 'apobUnder' else 'systolicUnder' end) is null
          or u.baseline < (band.item ->> case u.marker when 'ldl' then 'ldlUnder' when 'apob' then 'apobUnder' else 'systolicUnder' end)::numeric
        )
      order by band.n
      limit 1
    ) cohort on true
  ),
  judged as (
    select
      s.*,
      (
        s.marker <> 'bp'
        and s.drop_pct is not null
        and s.outlier_cleared_at is null
        and (
          (s.on_meds and cfg.out_any is not null and s.drop_pct > cfg.out_any)
          or (not s.on_meds and cfg.out_none is not null and s.drop_pct > cfg.out_none)
        )
      ) as outlier
    from scored s
    cross join cfg
  ),
  statused as (
    select
      j.*,
      case
        when j.baseline is null then 'no_baseline'
        when j.latest is null then 'no_finish'
        when not j.rankable then 'not_rankable'
        when j.outlier then 'outlier_review'
        else 'placed'
      end as status
    from judged j
  ),
  ranked as (
    select
      st.entry_id,
      rank() over (
        partition by st.condition
        order by coalesce(st.hold, 0) desc, st.drop_pct desc nulls last
      )::integer as overall_rank,
      rank() over (
        partition by st.condition, st.cohort_key
        order by coalesce(st.hold, 0) desc, st.drop_pct desc nulls last
      )::integer as cohort_rank
    from statused st
    where st.status = 'placed'
  )
  select
    st.entry_id,
    st.user_id,
    st.username,
    st.bib_number,
    st.condition,
    st.marker,
    st.registered_at,
    st.baseline,
    st.baseline_diastolic,
    st.baseline_days,
    st.latest,
    st.latest_diastolic,
    st.latest_days,
    st.latest_on,
    st.official,
    st.linked_finish,
    st.drop_abs,
    st.drop_pct,
    st.tier_label,
    st.hold,
    st.rankable,
    st.outlier,
    st.status,
    st.cohort_key,
    st.cohort_label,
    ranked.overall_rank,
    ranked.cohort_rank
  from statused st
  left join ranked on ranked.entry_id = st.entry_id
$fn$;


create or replace function public.season_proof_points(p_from date, p_to date)
returns table (member_id uuid, score integer)
language sql
stable
security definer
set search_path = public
as $fn$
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
  in_season as (
    select *
    from enrollment_stats
    where start_day <= p_to
      and end_day >= p_from
  ),
  window_logs as (
    select stats.enrollment_id, count(*)::numeric as logged
    from in_season stats
    join public.daily_logs logs on logs.enrollment_id = stats.enrollment_id
      and logs.done
      and logs.log_date between greatest(stats.start_day, p_from) and least(stats.end_day, p_to)
    group by stats.enrollment_id
  ),
  completion as (
    select
      stats.member_id,
      count(*)::integer as challenges,
      avg(
        case
          when stats.status = 'completed' and stats.end_day <= p_to then 100
          else least(100, coalesce(window_logs.logged, 0) * 100.0 / greatest(stats.duration_days, 1))
        end
      ) as completion
    from in_season stats
    left join window_logs on window_logs.enrollment_id = stats.enrollment_id
    group by stats.member_id
  ),
  extra as (
    select days.member_id, count(distinct days.day)::integer as extra_days
    from (
      select stats.member_id, logs.log_date as day
      from in_season stats
      join public.daily_logs logs on logs.enrollment_id = stats.enrollment_id
        and logs.done
        and logs.log_date > stats.end_day
        and logs.log_date between p_from and p_to
      union
      select stats.member_id, (readings.measured_at at time zone 'America/Los_Angeles')::date
      from in_season stats
      join public.readings on readings.enrollment_id = stats.enrollment_id
        and (readings.measured_at at time zone 'America/Los_Angeles')::date > stats.end_day
        and (readings.measured_at at time zone 'America/Los_Angeles')::date between p_from and p_to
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
      and systolic.keep_private = false
      and diastolic.keep_private = false
      and (systolic.measured_at at time zone 'America/Los_Angeles')::date between p_from and p_to
    order by systolic.member_id, systolic.measured_at desc
  ),
  ldl_row as (
    select distinct on (readings.member_id)
      readings.member_id,
      case when readings.unit = 'mmol_l' then readings.value * 38.67 else readings.value end as mg
    from public.readings
    where readings.metric = 'ldl'
      and readings.keep_private = false
      and readings.unit in ('mg_dl', 'mmol_l')
      and (readings.measured_at at time zone 'America/Los_Angeles')::date between p_from and p_to
    order by readings.member_id, readings.measured_at desc
  ),
  apob_row as (
    select distinct on (readings.member_id)
      readings.member_id,
      readings.value as mg
    from public.readings
    where readings.metric::text = 'apob'
      and readings.keep_private = false
      and readings.unit = 'mg_dl'
      and (readings.measured_at at time zone 'America/Los_Angeles')::date between p_from and p_to
    order by readings.member_id, readings.measured_at desc
  )
  select
    profiles.id as member_id,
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
          case when ldl_row.mg < 55 then 30 when ldl_row.mg < 70 then 20 when ldl_row.mg < 100 then 10 else 0 end,
          case when apob_row.mg < 65 then 30 when apob_row.mg < 80 then 20 when apob_row.mg < 100 then 10 else 0 end
        )
    )::integer as score
  from public.profiles
  left join completion on completion.member_id = profiles.id
  left join extra on extra.member_id = profiles.id
  left join bp_pair on bp_pair.member_id = profiles.id
  left join ldl_row on ldl_row.member_id = profiles.id
  left join apob_row on apob_row.member_id = profiles.id
  where profiles.suspended_at is null
    and p_from <= p_to;
$fn$;


create or replace function public.due_season_notices(p_today date)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $fn$
declare
  base_days integer := coalesce(public.season_setting_number('bp_baseline_days'), 7)::integer;
  fin_days integer := coalesce(public.season_setting_number('bp_finish_days'), 7)::integer;
  min_days integer := coalesce(public.season_setting_number('bp_min_reading_days'), 3)::integer;
begin
  return jsonb_build_object(
    'ok', true,
    'notices', coalesce((
      select jsonb_agg(item)
      from (
        select jsonb_build_object(
          'entryId', e.id,
          'kind', k.kind,
          'email', u.email,
          'username', p.username,
          'seasonName', s.name,
          'slug', s.slug,
          'condition', e.condition,
          'marker', coalesce(e.marker, case when e.condition = 'blood_pressure' then 'bp' else 'ldl' end),
          'startsOn', to_char(s.starts_on, 'YYYY-MM-DD'),
          'endsOn', to_char(s.ends_on, 'YYYY-MM-DD'),
          'retestStart', to_char(s.ldl_finish_window_start, 'YYYY-MM-DD'),
          'retestEnd', to_char(s.ldl_finish_window_end, 'YYYY-MM-DD'),
          'bpBaselineStart', to_char(s.starts_on - base_days, 'YYYY-MM-DD'),
          'bpBaselineEnd', to_char(s.starts_on - 1, 'YYYY-MM-DD'),
          'bpFinalStart', to_char(s.ends_on - fin_days + 1, 'YYYY-MM-DD'),
          'resultsOn', to_char(s.official_results_on, 'YYYY-MM-DD'),
          'minDays', min_days
        ) as item
        from public.season_entries e
        join public.seasons s on s.id = e.season_id
        join public.profiles p on p.id = e.user_id and p.suspended_at is null
        join auth.users u on u.id = e.user_id and u.email is not null
        cross join lateral (
          select 'bp_baseline_open'::text as kind
          where e.condition = 'blood_pressure'
            and p_today between s.starts_on - base_days and s.starts_on - 1
          union all
          select 'season_started'
          where p_today between s.starts_on and s.starts_on + 2
          union all
          select 'retest_open'
          where e.condition = 'cholesterol'
            and p_today between s.ldl_finish_window_start and s.ldl_finish_window_end - 5
          union all
          select 'retest_closing'
          where e.condition = 'cholesterol'
            and p_today between s.ldl_finish_window_end - 4 and s.ldl_finish_window_end
          union all
          select 'bp_final_open'
          where e.condition = 'blood_pressure'
            and p_today between s.ends_on - fin_days + 1 and s.ends_on
          union all
          select 'results_posted'
          where p_today between s.official_results_on and s.official_results_on + 7
        ) k
        where not exists (
            select 1 from public.season_notice_sends n
            where n.season_entry_id = e.id and n.kind = k.kind
          )
          and not (
            k.kind in ('retest_open', 'retest_closing')
            and (
              exists (
                select 1 from public.season_readings sr
                where sr.season_entry_id = e.id and sr.role in ('finish_ldl', 'finish_apob')
              )
              or exists (
                select 1 from public.readings r
                where r.member_id = e.user_id
                  and r.keep_private = false
                  and r.metric::text = coalesce(e.marker, 'ldl')
                  and (r.measured_at at time zone 'America/Los_Angeles')::date
                    between s.ldl_finish_window_start and least(s.ldl_finish_window_end, p_today)
                  and not exists (
                    select 1 from public.season_readings b
                    where b.reading_id = r.id and b.role in ('baseline_ldl', 'baseline_apob')
                  )
              )
            )
          )
      ) due
    ), '[]'::jsonb)
  );
end;
$fn$;

create or replace function public.record_season_notice(p_entry_id uuid, p_kind text)
returns void
language sql
security definer
set search_path = public
as $fn$
  insert into public.season_notice_sends (season_entry_id, kind)
  values (p_entry_id, p_kind)
  on conflict (season_entry_id, kind) do nothing;
$fn$;


notify pgrst, 'reload schema';
