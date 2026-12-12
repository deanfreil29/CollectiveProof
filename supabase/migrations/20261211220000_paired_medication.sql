-- Pair BP medicine answers with BP numbers, and cholesterol medicine with cholesterol numbers.
-- Community outcome totals exclude the matching metric. Per-challenge start rates are reported
-- once 10 members have answered.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.

alter table public.ratings
  add column if not exists bp_medication_changed boolean;

alter table public.ratings
  add column if not exists cholesterol_medication_changed boolean;

create or replace function public.paired_medication_changed(
  p_legacy boolean,
  p_bp boolean,
  p_cholesterol boolean
)
returns boolean
language sql
immutable
as $$
  select coalesce(p_bp, false)
    or coalesce(p_cholesterol, false)
    or (p_bp is null and p_cholesterol is null and coalesce(p_legacy, false));
$$;

create or replace function public.allows_pooled_metric(
  p_bp boolean,
  p_cholesterol boolean,
  p_legacy boolean,
  p_target text
)
returns boolean
language sql
immutable
as $$
  select case
    when p_target = 'blood_pressure' then coalesce(p_bp, p_legacy) is false
    when p_target in ('ldl', 'hdl', 'triglycerides', 'total_cholesterol', 'apob')
      then coalesce(p_cholesterol, p_legacy) is false
    else p_legacy is false
  end;
$$;

create or replace function public.rating_allows_pooled_outcome(p_enrollment_id uuid, p_target text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.ratings
    where enrollment_id = p_enrollment_id
      and hidden is not true
      and public.allows_pooled_metric(
        bp_medication_changed,
        cholesterol_medication_changed,
        medication_changed,
        p_target
      )
  );
$$;

create or replace function public.med_start_stats(p_mission_id uuid, p_kind text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  answered integer := 0;
  started integer := 0;
  has_direct boolean;
begin
  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'ratings'
      and column_name = 'mission_id'
  ) into has_direct;

  if p_kind = 'bp' then
    if has_direct then
      execute $count$
        select
          count(*) filter (where ratings.bp_medication_changed is not null)::integer,
          count(*) filter (where ratings.bp_medication_changed is true)::integer
        from public.ratings
        left join public.enrollments on enrollments.id = ratings.enrollment_id
        where (ratings.mission_id = $1 or enrollments.mission_id = $1)
          and ratings.hidden is not true
      $count$
      into answered, started
      using p_mission_id;
    else
      select
        count(*) filter (where ratings.bp_medication_changed is not null)::integer,
        count(*) filter (where ratings.bp_medication_changed is true)::integer
      into answered, started
      from public.ratings
      join public.enrollments on enrollments.id = ratings.enrollment_id
      where enrollments.mission_id = p_mission_id
        and ratings.hidden is not true;
    end if;
  elsif p_kind = 'cholesterol' then
    if has_direct then
      execute $count$
        select
          count(*) filter (where ratings.cholesterol_medication_changed is not null)::integer,
          count(*) filter (where ratings.cholesterol_medication_changed is true)::integer
        from public.ratings
        left join public.enrollments on enrollments.id = ratings.enrollment_id
        where (ratings.mission_id = $1 or enrollments.mission_id = $1)
          and ratings.hidden is not true
      $count$
      into answered, started
      using p_mission_id;
    else
      select
        count(*) filter (where ratings.cholesterol_medication_changed is not null)::integer,
        count(*) filter (where ratings.cholesterol_medication_changed is true)::integer
      into answered, started
      from public.ratings
      join public.enrollments on enrollments.id = ratings.enrollment_id
      where enrollments.mission_id = p_mission_id
        and ratings.hidden is not true;
    end if;
  else
    return jsonb_build_object('ready', false, 'answered', 0, 'started', 0);
  end if;

  answered := coalesce(answered, 0);
  started := coalesce(started, 0);

  if answered < 10 then
    return jsonb_build_object('ready', false, 'answered', answered, 'started', started);
  end if;

  return jsonb_build_object(
    'ready', true,
    'answered', answered,
    'started', started,
    'percent', round((started::numeric / answered::numeric) * 100, 0)
  );
end;
$$;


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
  has_direct_review boolean;
  has_outcome boolean;
begin
  select * into mission from public.missions where id = p_mission_id;

  if not found then
    return '{}'::jsonb;
  end if;

  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'ratings'
      and column_name = 'mission_id'
  ) into has_direct_review;

  if has_direct_review then
    execute $stars$
      select round(avg(ratings.stars)::numeric, 1), count(*)::integer
      from public.ratings
      left join public.enrollments on enrollments.id = ratings.enrollment_id
      where (ratings.mission_id = $1 or enrollments.mission_id = $1)
        and ratings.hidden is not true
    $stars$
    into stars, star_count
    using p_mission_id;
  else
    select round(avg(ratings.stars)::numeric, 1), count(*)::integer
    into stars, star_count
    from public.ratings
    join public.enrollments on enrollments.id = ratings.enrollment_id
    where enrollments.mission_id = p_mission_id
      and ratings.hidden is not true;
  end if;

  if coalesce(star_count, 0) = 0 then
    stars := null;
  end if;

  if mission.type = 'community' then
    science := 'not_studied';
  elsif mission.grade_public
    and mission.science_grade::text in ('A', 'B', 'C', 'D')
  then
    science := mission.science_grade::text;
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

  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'missions'
      and column_name = 'science_outcome_label'
  ) and exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'missions'
      and column_name = 'science_outcome_rank'
  ) into has_outcome;

  if has_outcome then
    execute $outcome$
      select science_outcome_label, science_outcome_rank
      from public.missions
      where id = $1
    $outcome$
    into outcome_label, outcome_rank
    using p_mission_id;
  end if;

  if has_outcome
    and mission.content_review_status = 'approved'
    and coalesce(mission.content_review_label, '') not ilike '%draft%'
    and outcome_label is not null
    and btrim(outcome_label) <> ''
    and outcome_label not ilike '%draft%'
    and outcome_label not ilike '%sample%'
  then
    outcome_ready := true;
    outcome_label := btrim(outcome_label);
  else
    outcome_ready := false;
    outcome_label := null;
    outcome_rank := null;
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
    'combo', public.pooled_stats(mission.id, 'combo'),
    'bpMed', public.med_start_stats(mission.id, 'bp'),
    'cholesterolMed', public.med_start_stats(mission.id, 'cholesterol')
  );
end;
$$;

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

  select missions.target_metric into target
  from public.missions
  where missions.id = en.mission_id;

  if not public.rating_allows_pooled_outcome(en.id, target) then
    return;
  end if;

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

create or replace function public.item_change(p_rating_id uuid)
returns table (pct numeric, absolute numeric, diastolic_absolute numeric)
language plpgsql
security definer
set search_path = public
as $$
declare
  rating public.ratings%rowtype;
  target text;
  start_sys numeric;
  end_sys numeric;
  start_dia numeric;
  end_dia numeric;
  start_at timestamptz;
  end_at timestamptz;
  dia_start_at timestamptz;
  dia_end_at timestamptz;
  start_lipid numeric;
  end_lipid numeric;
  lipid_start_at timestamptz;
  lipid_end_at timestamptz;
begin
  select * into rating from public.ratings where id = p_rating_id;

  if not found
    or rating.review_item_id is null
    or rating.hidden
    or rating.share_numbers is not true
    or rating.verified_numbers is not true
  then
    return;
  end if;

  select review_items.target_metric into target
  from public.review_items
  where review_items.id = rating.review_item_id;

  if not public.allows_pooled_metric(
    rating.bp_medication_changed,
    rating.cholesterol_medication_changed,
    rating.medication_changed,
    target
  ) then
    return;
  end if;

  if target = 'blood_pressure' then
    select public.canonical_reading('systolic', value, unit::text), measured_at
    into start_sys, start_at
    from public.rating_points
    where rating_id = rating.id and metric = 'systolic' and phase = 'start';

    select public.canonical_reading('systolic', value, unit::text), measured_at
    into end_sys, end_at
    from public.rating_points
    where rating_id = rating.id and metric = 'systolic' and phase = 'end';

    select public.canonical_reading('diastolic', value, unit::text), measured_at
    into start_dia, dia_start_at
    from public.rating_points
    where rating_id = rating.id and metric = 'diastolic' and phase = 'start';

    select public.canonical_reading('diastolic', value, unit::text), measured_at
    into end_dia, dia_end_at
    from public.rating_points
    where rating_id = rating.id and metric = 'diastolic' and phase = 'end';

    if start_sys is null or end_sys is null or start_dia is null or end_dia is null
      or start_sys <= 0 or start_at is null or end_at is null
      or dia_start_at is null or dia_end_at is null
    then
      return;
    end if;

    if greatest(start_at, dia_start_at) - least(start_at, dia_start_at) > interval '1 day'
      or greatest(end_at, dia_end_at) - least(end_at, dia_end_at) > interval '1 day'
      or least(end_at, dia_end_at) < greatest(start_at, dia_start_at) + interval '7 days'
    then
      return;
    end if;

    pct := round(((end_sys - start_sys) / start_sys) * 100, 1);
    absolute := round(end_sys - start_sys, 1);
    diastolic_absolute := round(end_dia - start_dia, 1);
    return next;
    return;
  end if;

  if target not in ('ldl', 'hdl', 'triglycerides', 'total_cholesterol') then
    return;
  end if;

  select public.canonical_reading(target, value, unit::text), measured_at
  into start_lipid, lipid_start_at
  from public.rating_points
  where rating_id = rating.id and metric::text = target and phase = 'start';

  select public.canonical_reading(target, value, unit::text), measured_at
  into end_lipid, lipid_end_at
  from public.rating_points
  where rating_id = rating.id and metric::text = target and phase = 'end';

  if start_lipid is null or end_lipid is null or start_lipid <= 0
    or lipid_start_at is null or lipid_end_at is null
    or lipid_end_at < lipid_start_at + interval '28 days'
  then
    return;
  end if;

  pct := round(((end_lipid - start_lipid) / start_lipid) * 100, 1);
  absolute := round(end_lipid - start_lipid, 1);
  diastolic_absolute := null;
  return next;
end;
$$;

drop function if exists public.submit_challenge_review(uuid, integer, boolean, boolean, jsonb, boolean);

create or replace function public.submit_challenge_review(
  p_enrollment_id uuid,
  p_stars integer,
  p_medication_changed boolean,
  p_share boolean,
  p_readings jsonb,
  p_confirm_unusual boolean default false,
  p_bp_medication_changed boolean default null,
  p_cholesterol_medication_changed boolean default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  enrollment public.enrollments%rowtype;
  target text;
  days integer;
  conds text[] := '{}';
  covers_both boolean := false;
  ldl_start numeric;
  ldl_end numeric;
  ldl_unit text;
  done boolean := false;
  has_milestones boolean := false;
  milestones_done boolean := false;
  item jsonb;
  metric text;
  phase text;
  unit text;
  val numeric;
  seen text[] := '{}';
  marker text;
  assessment jsonb;
  unusual boolean := false;
  unusual_message text;
  start_at timestamptz;
  end_at timestamptz;
  start_sys numeric;
  end_sys numeric;
  start_dia numeric;
  end_dia numeric;
  start_val numeric;
  end_val numeric;
  chosen_unit text;
  outcome jsonb;
  stored jsonb := '[]'::jsonb;
  rating_id uuid;
  old_verified boolean := false;
  verified boolean := false;
  has_link boolean := false;
  has_links boolean := false;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if p_stars is null or p_stars < 1 or p_stars > 5 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose a community grade from 1 to 5.');
  end if;

  if p_medication_changed is null
    and p_bp_medication_changed is null
    and p_cholesterol_medication_changed is null
  then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Say whether you started or changed a medicine.');
  end if;

  select * into enrollment
  from public.enrollments
  where id = p_enrollment_id
    and member_id = uid
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That challenge could not be found.');
  end if;

  select missions.target_metric, missions.duration_days
  into target, days
  from public.missions
  where missions.id = enrollment.mission_id;

  if target is null then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That challenge could not be found.');
  end if;

  select coalesce(array_agg(conditions.slug), '{}')
  into conds
  from public.mission_conditions
  join public.conditions on conditions.id = mission_conditions.condition_id
  where mission_conditions.mission_id = enrollment.mission_id;

  covers_both := 'blood_pressure' = any (conds) and 'cholesterol' = any (conds);

  done := enrollment.status in ('completed', 'ended_early');

  if not done then
    done := ((enrollment.started_at at time zone 'America/Los_Angeles')::date + greatest(coalesce(days, 1), 1))
      <= (now() at time zone 'America/Los_Angeles')::date;
  end if;

  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'enrollments'
      and column_name = 'milestone_completions'
  ) into has_milestones;

  if not done and has_milestones then
    execute $milestones$
      select
        nullif(btrim(milestone_completions ->> 'sign-up'), '') is not null
        and nullif(btrim(milestone_completions ->> 'finish'), '') is not null
      from public.enrollments
      where id = $1
    $milestones$
    into milestones_done
    using enrollment.id;
    done := coalesce(milestones_done, false);
  end if;

  if not done then
    return jsonb_build_object('ok', false, 'code', 'not_complete', 'message', 'Review opens when the challenge is complete.');
  end if;

  if p_readings is null or jsonb_typeof(p_readings) <> 'array' then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the before and after numbers.');
  end if;

  if jsonb_array_length(p_readings) = 0 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the before and after numbers.');
  end if;

  if not covers_both and target = 'blood_pressure' and jsonb_array_length(p_readings) <> 4 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter both blood pressure numbers before and after.');
  end if;

  if not covers_both and target <> 'blood_pressure' and jsonb_array_length(p_readings) <> 2 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the before and after numbers.');
  end if;

  if not covers_both and target not in (
    'blood_pressure', 'ldl', 'hdl', 'triglycerides', 'total_cholesterol', 'apob', 'weight'
  ) then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'This challenge does not have a number to report as an outcome.');
  end if;

  start_at := enrollment.started_at;
  end_at := least(now(), coalesce(enrollment.ended_at, now()));

  if start_at > now() then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'That challenge has not started.');
  end if;

  if end_at <= start_at then
    end_at := least(now(), start_at + interval '1 minute');
  end if;

  for item in select value from jsonb_array_elements(p_readings)
  loop
    if jsonb_typeof(item) <> 'object' then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter a number for each outcome.');
    end if;

    metric := item ->> 'metric';
    phase := item ->> 'phase';
    unit := item ->> 'unit';

    if phase not in ('start', 'end') then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the before and after numbers.');
    end if;

    marker := metric || ':' || phase;

    if marker = any (seen) then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter each outcome number once.');
    end if;

    seen := seen || marker;

    begin
      val := (item ->> 'value')::numeric;
    exception
      when others then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter a number for each outcome.');
    end;

    if metric in ('systolic', 'diastolic') then
      if not (covers_both or target = 'blood_pressure') or unit is distinct from 'mmhg' then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter blood pressure in mmHg.');
      end if;
    elsif covers_both and metric = 'ldl' then
      if unit not in ('mg_dl', 'mmol_l') then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose mg/dL or mmol/L.');
      end if;
    elsif covers_both then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter blood pressure, LDL, or both.');
    elsif metric is distinct from target then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the outcome for this challenge.');
    elsif target = 'apob' and unit is distinct from 'mg_dl' then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'ApoB is entered in mg/dL.');
    elsif target = 'weight' and unit not in ('kg', 'lb') then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter weight in lb or kg.');
    elsif target <> 'weight' and unit not in ('mg_dl', 'mmol_l') then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose mg/dL or mmol/L.');
    end if;

    assessment := public.assess_reading(metric, val, unit);

    if coalesce((assessment ->> 'impossible')::boolean, false) then
      return jsonb_build_object(
        'ok', false,
        'code', 'impossible',
        'message', coalesce(assessment ->> 'impossible_message', 'That number does not look possible.')
      );
    end if;

    if coalesce((assessment ->> 'unusual')::boolean, false) then
      unusual := true;
      unusual_message := coalesce(unusual_message, assessment ->> 'unusual_message', 'Are you sure?');
    end if;

    if metric = 'systolic' and phase = 'start' then
      start_sys := val;
    elsif metric = 'systolic' and phase = 'end' then
      end_sys := val;
    elsif metric = 'diastolic' and phase = 'start' then
      start_dia := val;
    elsif metric = 'diastolic' and phase = 'end' then
      end_dia := val;
    elsif covers_both and metric = 'ldl' and phase = 'start' then
      ldl_start := val;
    elsif covers_both and metric = 'ldl' and phase = 'end' then
      ldl_end := val;
    elsif phase = 'start' then
      start_val := val;
    else
      end_val := val;
    end if;

    if covers_both and metric = 'ldl' then
      if ldl_unit is null then
        ldl_unit := unit;
      elsif ldl_unit is distinct from unit then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Use the same unit before and after.');
      end if;
    elsif metric not in ('systolic', 'diastolic') then
      if chosen_unit is null then
        chosen_unit := unit;
      elsif chosen_unit is distinct from unit then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Use the same unit before and after.');
      end if;
    end if;

    stored := stored || jsonb_build_array(jsonb_build_object(
      'metric', metric,
      'value', val,
      'unit', unit,
      'measured_at', case when phase = 'start' then start_at else end_at end
    ));
  end loop;

  if covers_both then
    if start_sys is null and ldl_start is null then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter blood pressure, LDL, or both.');
    end if;

    if (start_sys is not null or end_sys is not null or start_dia is not null or end_dia is not null)
      and (start_sys is null or end_sys is null or start_dia is null or end_dia is null)
    then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter both blood pressure numbers before and after.');
    end if;

    if start_sys is not null and (start_sys <= start_dia or end_sys <= end_dia) then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'The top number has to be higher than the bottom number.');
    end if;

    if (ldl_start is not null or ldl_end is not null)
      and (ldl_start is null or ldl_end is null or ldl_unit is null)
    then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the LDL before and after numbers.');
    end if;
  elsif target = 'blood_pressure'
    and (start_sys is null or end_sys is null or start_dia is null or end_dia is null)
  then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter both blood pressure numbers before and after.');
  elsif target = 'blood_pressure' and (start_sys <= start_dia or end_sys <= end_dia) then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'The top number has to be higher than the bottom number.');
  elsif target <> 'blood_pressure' and (start_val is null or end_val is null or chosen_unit is null) then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the before and after numbers.');
  end if;

  if start_sys is not null and p_bp_medication_changed is null then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Say whether you started or changed a blood pressure medicine.');
  end if;

  if (ldl_start is not null or (target in ('ldl', 'hdl', 'triglycerides', 'total_cholesterol', 'apob') and start_val is not null))
    and p_cholesterol_medication_changed is null
  then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Say whether you started or changed a cholesterol medicine.');
  end if;

  if unusual and not coalesce(p_confirm_unusual, false) then
    return jsonb_build_object(
      'ok', false,
      'code', 'needs_confirmation',
      'message', unusual_message,
      'results', jsonb_build_array(jsonb_build_object('unusual_message', unusual_message))
    );
  end if;

  if start_sys is not null and ldl_start is not null then
    outcome := jsonb_build_object(
      'before', start_sys,
      'after', end_sys,
      'beforeDia', start_dia,
      'afterDia', end_dia,
      'unit', 'mmhg',
      'ldl', jsonb_build_object('before', ldl_start, 'after', ldl_end, 'unit', ldl_unit)
    );
  elsif start_sys is not null then
    outcome := jsonb_build_object(
      'before', start_sys,
      'after', end_sys,
      'beforeDia', start_dia,
      'afterDia', end_dia,
      'unit', 'mmhg'
    );
  elsif ldl_start is not null then
    outcome := jsonb_build_object(
      'before', ldl_start,
      'after', ldl_end,
      'unit', ldl_unit
    );
  else
    outcome := jsonb_build_object(
      'before', start_val,
      'after', end_val,
      'unit', chosen_unit
    );
  end if;

  select id, verified_numbers
  into rating_id, old_verified
  from public.ratings
  where member_id = uid
    and enrollment_id = enrollment.id
  order by created_at desc
  limit 1
  for update;

  if rating_id is null then
    select id, verified_numbers
    into rating_id, old_verified
    from public.ratings
    where member_id = uid
      and mission_id = enrollment.mission_id
    order by created_at desc
    limit 1
    for update;
  end if;

  verified := coalesce(p_share, false) or coalesce(old_verified, false);

  if rating_id is null then
    insert into public.ratings (
      member_id,
      enrollment_id,
      stars,
      verified_numbers,
      medication_changed,
      member_outcome,
      bp_medication_changed,
      cholesterol_medication_changed
    )
    values (
      uid,
      enrollment.id,
      p_stars,
      verified,
      public.paired_medication_changed(p_medication_changed, p_bp_medication_changed, p_cholesterol_medication_changed),
      outcome,
      p_bp_medication_changed,
      p_cholesterol_medication_changed
    )
    returning id into rating_id;
  else
    update public.ratings
    set
      enrollment_id = enrollment.id,
      mission_id = null,
      stars = p_stars,
      verified_numbers = verified,
      medication_changed = public.paired_medication_changed(p_medication_changed, p_bp_medication_changed, p_cholesterol_medication_changed),
      member_outcome = outcome,
      bp_medication_changed = p_bp_medication_changed,
      cholesterol_medication_changed = p_cholesterol_medication_changed
    where id = rating_id;
  end if;

  if coalesce(p_share, false) then
    delete from public.readings
    where member_id = uid
      and enrollment_id = enrollment.id
      and metric_label = 'review';

    select exists (
      select 1
      from information_schema.tables
      where table_schema = 'public'
        and table_name = 'reading_enrollments'
    ) into has_links;

    if has_links then
      execute $linked$
        with inserted as (
          insert into public.readings (
            member_id, enrollment_id, metric, metric_label, value, unit, measured_at
          )
          select
            $1,
            $2,
            (reading ->> 'metric')::public.metric_type,
            'review',
            (reading ->> 'value')::numeric,
            (reading ->> 'unit')::public.reading_unit,
            (reading ->> 'measured_at')::timestamptz
          from jsonb_array_elements($3) as reading
          returning id
        )
        insert into public.reading_enrollments (reading_id, enrollment_id)
        select inserted.id, $2
        from inserted
        on conflict do nothing
      $linked$
      using uid, enrollment.id, stored;
    else
      insert into public.readings (
        member_id, enrollment_id, metric, metric_label, value, unit, measured_at
      )
      select
        uid,
        enrollment.id,
        (reading ->> 'metric')::public.metric_type,
        'review',
        (reading ->> 'value')::numeric,
        (reading ->> 'unit')::public.reading_unit,
        (reading ->> 'measured_at')::timestamptz
      from jsonb_array_elements(stored) as reading;
    end if;

    select exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'readings'
        and column_name = 'link_mode'
    ) into has_link;

    if has_link then
      update public.readings
      set link_mode = 'selected'
      where member_id = uid
        and enrollment_id = enrollment.id
        and metric_label = 'review';
    end if;

    if exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'readings'
        and column_name = 'keep_private'
    ) then
      update public.readings
      set keep_private = false
      where member_id = uid
        and enrollment_id = enrollment.id
        and metric_label = 'review';
    end if;

    update public.enrollments
    set share_results = true
    where id = enrollment.id
      and member_id = uid;
  end if;

  return jsonb_build_object('ok', true, 'ratingId', rating_id, 'outcome', outcome);
end;
$$;

revoke all on function public.submit_challenge_review(uuid, integer, boolean, boolean, jsonb, boolean, boolean, boolean) from public, anon;
grant execute on function public.submit_challenge_review(uuid, integer, boolean, boolean, jsonb, boolean, boolean, boolean) to authenticated;


drop function if exists public.submit_mission_review(uuid, integer, text, boolean, jsonb, boolean);
drop function if exists public.submit_mission_review(uuid, integer, text, boolean, jsonb, boolean, boolean, jsonb, boolean);

create or replace function public.submit_mission_review(
  p_mission_id uuid,
  p_stars integer,
  p_review text,
  p_medication_changed boolean,
  p_effects jsonb,
  p_hidden boolean default false,
  p_share boolean default false,
  p_points jsonb default '[]'::jsonb,
  p_confirm_unusual boolean default false,
  p_bp_medication_changed boolean default null,
  p_cholesterol_medication_changed boolean default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  review text;
  effect jsonb;
  effect_name text;
  has_none boolean := false;
  has_other boolean := false;
  rating_id uuid;
  parsed jsonb;
  points jsonb := '[]'::jsonb;
  outcome jsonb;
  red_flags jsonb := '[]'::jsonb;
  share boolean := false;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if not exists (
    select 1 from public.missions
    where id = p_mission_id and status in ('live', 'unlisted')
  ) then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That challenge is not available.');
  end if;

  if exists (
    select 1
    from public.ratings
    left join public.enrollments on enrollments.id = ratings.enrollment_id
    where ratings.member_id = uid
      and (ratings.mission_id = p_mission_id or enrollments.mission_id = p_mission_id)
  ) then
    return jsonb_build_object('ok', false, 'code', 'already', 'message', 'You already reviewed this challenge.');
  end if;

  if p_stars is null or p_stars < 1 or p_stars > 5 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose a star rating from 1 to 5.');
  end if;

  if p_medication_changed is null
    and p_bp_medication_changed is null
    and p_cholesterol_medication_changed is null
  then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Say whether you started or changed a medicine.');
  end if;

  review := nullif(btrim(coalesce(p_review, '')), '');

  if review is not null and char_length(review) > 2000 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Keep the review under 2,000 characters.');
  end if;

  if p_effects is null or jsonb_typeof(p_effects) <> 'array' or jsonb_array_length(p_effects) = 0 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose None or describe what you noticed.');
  end if;

  if jsonb_array_length(p_effects) > 6 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose up to 6 side effects.');
  end if;

  for effect in select value from jsonb_array_elements(p_effects)
  loop
    effect_name := nullif(btrim(coalesce(effect ->> 'effect', '')), '');

    if effect_name is null or char_length(effect_name) > 80 then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Keep each side effect short.');
    end if;

    if lower(effect_name) = 'none' then
      has_none := true;
    else
      has_other := true;
    end if;
  end loop;

  if has_none and has_other then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose None or list what you noticed, not both.');
  end if;

  parsed := public.normalize_review_points(coalesce(p_points, '[]'::jsonb), p_confirm_unusual);

  if coalesce((parsed ->> 'ok')::boolean, false) is not true then
    return parsed;
  end if;

  points := coalesce(parsed -> 'points', '[]'::jsonb);
  outcome := parsed -> 'outcome';
  if outcome is null or jsonb_typeof(outcome) <> 'object' then
    outcome := null;
  end if;
  red_flags := coalesce(parsed -> 'red_flags', '[]'::jsonb);
  share := coalesce(p_share, false) and jsonb_array_length(points) > 0;

  insert into public.ratings (
    member_id,
    mission_id,
    stars,
    review_text,
    verified_numbers,
    medication_changed,
    share_numbers,
    member_outcome,
    hidden,
    bp_medication_changed,
    cholesterol_medication_changed
  )
  values (
    uid,
    p_mission_id,
    p_stars,
    review,
    jsonb_array_length(points) > 0,
    public.paired_medication_changed(p_medication_changed, p_bp_medication_changed, p_cholesterol_medication_changed),
    share,
    outcome,
    coalesce(p_hidden, false),
    p_bp_medication_changed,
    p_cholesterol_medication_changed
  )
  returning id into rating_id;

  for effect in select value from jsonb_array_elements(p_effects)
  loop
    insert into public.side_effects (rating_id, effect, stopped_because_of_it)
    values (
      rating_id,
      btrim(effect ->> 'effect'),
      coalesce((effect ->> 'stopped')::boolean, false) and lower(btrim(effect ->> 'effect')) <> 'none'
    );
  end loop;

  if jsonb_array_length(points) > 0 then
    insert into public.rating_points (rating_id, metric, phase, value, unit, measured_at)
    select
      rating_id,
      (entered ->> 'metric')::public.metric_type,
      entered ->> 'phase',
      (entered ->> 'value')::numeric,
      (entered ->> 'unit')::public.reading_unit,
      (entered ->> 'measured_at')::timestamptz
    from jsonb_array_elements(points) entered;

    insert into public.readings (member_id, metric, metric_label, value, unit, measured_at, entered_at)
    select
      uid,
      (entered ->> 'metric')::public.metric_type,
      'review',
      (entered ->> 'value')::numeric,
      (entered ->> 'unit')::public.reading_unit,
      (entered ->> 'measured_at')::timestamptz,
      now()
    from jsonb_array_elements(points) entered;

    if exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'readings'
        and column_name = 'keep_private'
    ) then
      update public.readings
      set keep_private = not share
      where member_id = uid
        and metric_label = 'review'
        and entered_at = now();
    end if;
  end if;

  return jsonb_build_object('ok', true, 'ratingId', rating_id, 'red_flags', red_flags);
end;
$$;

revoke all on function public.submit_mission_review(uuid, integer, text, boolean, jsonb, boolean, boolean, jsonb, boolean, boolean, boolean) from public, anon;
grant execute on function public.submit_mission_review(uuid, integer, text, boolean, jsonb, boolean, boolean, jsonb, boolean, boolean, boolean) to authenticated;

drop function if exists public.submit_item_review(uuid, integer, text, boolean, jsonb, boolean, jsonb, boolean);

create or replace function public.submit_item_review(
  p_item_id uuid,
  p_stars integer,
  p_review text,
  p_medication_changed boolean,
  p_effects jsonb,
  p_share boolean,
  p_points jsonb,
  p_confirm_unusual boolean,
  p_bp_medication_changed boolean default null,
  p_cholesterol_medication_changed boolean default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  item public.review_items%rowtype;
  review text;
  effect jsonb;
  effect_name text;
  has_none boolean := false;
  has_other boolean := false;
  rating_id uuid;
  parsed jsonb;
  points jsonb := '[]'::jsonb;
  outcome jsonb;
  red_flags jsonb := '[]'::jsonb;
  share boolean := false;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  select * into item from public.review_items where id = p_item_id;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That page is not available.');
  end if;

  if exists (
    select 1 from public.ratings
    where member_id = uid and review_item_id = item.id
  ) then
    return jsonb_build_object('ok', false, 'code', 'already', 'message', 'You already reviewed this.');
  end if;

  if p_stars is null or p_stars < 1 or p_stars > 5 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose a star rating from 1 to 5.');
  end if;

  if p_medication_changed is null
    and p_bp_medication_changed is null
    and p_cholesterol_medication_changed is null
  then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Say whether you started or changed a medicine.');
  end if;

  review := nullif(btrim(coalesce(p_review, '')), '');

  if review is not null and char_length(review) > 2000 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Keep the review under 2,000 characters.');
  end if;

  if p_effects is null or jsonb_typeof(p_effects) <> 'array' or jsonb_array_length(p_effects) = 0 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose None or describe what you noticed.');
  end if;

  if jsonb_array_length(p_effects) > 6 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose up to 6 side effects.');
  end if;

  for effect in select value from jsonb_array_elements(p_effects)
  loop
    effect_name := nullif(btrim(coalesce(effect ->> 'effect', '')), '');

    if effect_name is null or char_length(effect_name) > 80 then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Keep each side effect short.');
    end if;

    if lower(effect_name) = 'none' then
      has_none := true;
    else
      has_other := true;
    end if;
  end loop;

  if has_none and has_other then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose None or list what you noticed, not both.');
  end if;

  parsed := public.normalize_review_points(coalesce(p_points, '[]'::jsonb), p_confirm_unusual);

  if coalesce((parsed ->> 'ok')::boolean, false) is not true then
    return parsed;
  end if;

  points := coalesce(parsed -> 'points', '[]'::jsonb);
  outcome := parsed -> 'outcome';
  if outcome is null or jsonb_typeof(outcome) <> 'object' then
    outcome := null;
  end if;
  red_flags := coalesce(parsed -> 'red_flags', '[]'::jsonb);
  share := coalesce(p_share, false) and jsonb_array_length(points) > 0;

  insert into public.ratings (
    member_id,
    review_item_id,
    stars,
    review_text,
    verified_numbers,
    medication_changed,
    share_numbers,
    member_outcome,
    bp_medication_changed,
    cholesterol_medication_changed
  )
  values (
    uid,
    item.id,
    p_stars,
    review,
    jsonb_array_length(points) > 0,
    public.paired_medication_changed(p_medication_changed, p_bp_medication_changed, p_cholesterol_medication_changed),
    share,
    outcome,
    p_bp_medication_changed,
    p_cholesterol_medication_changed
  )
  returning id into rating_id;

  insert into public.side_effects (rating_id, effect, stopped_because_of_it)
  select
    rating_id,
    btrim(entered ->> 'effect'),
    coalesce((entered ->> 'stopped')::boolean, false) and lower(btrim(entered ->> 'effect')) <> 'none'
  from jsonb_array_elements(p_effects) entered;

  if jsonb_array_length(points) > 0 then
    insert into public.rating_points (rating_id, metric, phase, value, unit, measured_at)
    select
      rating_id,
      (entered ->> 'metric')::public.metric_type,
      entered ->> 'phase',
      (entered ->> 'value')::numeric,
      (entered ->> 'unit')::public.reading_unit,
      (entered ->> 'measured_at')::timestamptz
    from jsonb_array_elements(points) entered;

    insert into public.readings (member_id, metric, metric_label, value, unit, measured_at, entered_at)
    select
      uid,
      (entered ->> 'metric')::public.metric_type,
      'review',
      (entered ->> 'value')::numeric,
      (entered ->> 'unit')::public.reading_unit,
      (entered ->> 'measured_at')::timestamptz,
      now()
    from jsonb_array_elements(points) entered;
  end if;

  return jsonb_build_object('ok', true, 'red_flags', red_flags);
end;
$$;

revoke all on function public.submit_item_review(uuid, integer, text, boolean, jsonb, boolean, jsonb, boolean, boolean, boolean) from public, anon;
grant execute on function public.submit_item_review(uuid, integer, text, boolean, jsonb, boolean, jsonb, boolean, boolean, boolean) to authenticated;

revoke all on function public.paired_medication_changed(boolean, boolean, boolean) from public, anon;
revoke all on function public.allows_pooled_metric(boolean, boolean, boolean, text) from public, anon;
revoke all on function public.rating_allows_pooled_outcome(uuid, text) from public, anon;
revoke all on function public.med_start_stats(uuid, text) from public, anon;

notify pgrst, 'reload schema';
