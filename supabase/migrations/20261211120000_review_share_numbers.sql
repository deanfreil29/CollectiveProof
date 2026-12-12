-- Direct Proof Board reviews can share blood pressure, cholesterol (LDL), or both.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.

alter table public.ratings
  add column if not exists share_numbers boolean not null default false;

alter table public.ratings
  add column if not exists member_outcome jsonb;

alter table public.ratings
  drop constraint if exists ratings_member_outcome_object;

alter table public.ratings
  add constraint ratings_member_outcome_object
  check (member_outcome is null or jsonb_typeof(member_outcome) = 'object');

create or replace function public.normalize_review_points(
  p_points jsonb,
  p_confirm_unusual boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  point jsonb;
  metric text;
  phase text;
  unit text;
  val numeric;
  measured timestamptz;
  assessment jsonb;
  flag jsonb;
  points jsonb := '[]'::jsonb;
  results jsonb := '[]'::jsonb;
  red_flags jsonb := '[]'::jsonb;
  seen_codes text[] := '{}';
  has_impossible boolean := false;
  has_unusual boolean := false;
  impossible_message text;
  unusual_message text;
  metrics text[];
  start_sys numeric;
  end_sys numeric;
  start_dia numeric;
  end_dia numeric;
  sys_start_at timestamptz;
  sys_end_at timestamptz;
  dia_start_at timestamptz;
  dia_end_at timestamptz;
  ldl_start numeric;
  ldl_end numeric;
  ldl_unit text;
  other_metric text;
  other_start numeric;
  other_end numeric;
  other_unit text;
  start_at timestamptz;
  end_at timestamptz;
  follow_gap interval;
  outcome jsonb;
begin
  if p_points is null or jsonb_typeof(p_points) <> 'array' then
    return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter the before and after numbers.');
  end if;

  if jsonb_array_length(p_points) = 0 then
    return jsonb_build_object('ok', true, 'points', points, 'outcome', null, 'red_flags', red_flags);
  end if;

  if jsonb_array_length(p_points) > 8 then
    return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter the before and after numbers only.');
  end if;

  for point in select value from jsonb_array_elements(p_points)
  loop
    if jsonb_typeof(point) <> 'object' then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter a number for each reading.');
    end if;

    metric := point ->> 'metric';
    phase := point ->> 'phase';
    unit := point ->> 'unit';

    if phase not in ('start', 'end') or metric is null then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter the before and after numbers.');
    end if;

    if metric in ('systolic', 'diastolic') then
      if unit is distinct from 'mmhg' then
        return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter blood pressure in mmHg.');
      end if;
    elsif metric = 'apob' then
      if unit is distinct from 'mg_dl' then
        return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'ApoB is entered in mg/dL.');
      end if;
    elsif metric = 'weight' then
      if unit not in ('kg', 'lb') then
        return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter weight in lb or kg.');
      end if;
    elsif metric in ('ldl', 'hdl', 'triglycerides', 'total_cholesterol') then
      if unit not in ('mg_dl', 'mmol_l') then
        return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Choose mg/dL or mmol/L.');
      end if;
    else
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Choose blood pressure, cholesterol, or both.');
    end if;

    begin
      val := (point ->> 'value')::numeric;
    exception
      when others then
        return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter a number for each reading.');
    end;

    begin
      measured := (point ->> 'measured_at')::timestamptz;
    exception
      when others then
        return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'That date does not look right.');
    end;

    if measured is null then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter a date for each reading.');
    end if;

    if measured > now() + interval '5 minutes' then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'A reading cannot be dated in the future.');
    end if;

    if measured < now() - interval '5 years' then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'That date is too far in the past.');
    end if;

    assessment := public.assess_reading(metric, val, unit);

    if (assessment ->> 'impossible')::boolean then
      has_impossible := true;
      impossible_message := coalesce(impossible_message, assessment ->> 'impossible_message');
    end if;

    if (assessment ->> 'unusual')::boolean then
      has_unusual := true;
      unusual_message := coalesce(unusual_message, assessment ->> 'unusual_message', 'Are you sure?');
    end if;

    results := results || jsonb_build_array(assessment);

    for flag in select value from jsonb_array_elements(coalesce(assessment -> 'red_flags', '[]'::jsonb))
    loop
      if not ((flag ->> 'code') = any (seen_codes)) then
        seen_codes := seen_codes || (flag ->> 'code');
        red_flags := red_flags || jsonb_build_array(flag);
      end if;
    end loop;

    points := points || jsonb_build_array(jsonb_build_object(
      'metric', metric,
      'phase', phase,
      'value', val,
      'unit', unit,
      'measured_at', measured
    ));
  end loop;

  if (
    select count(*)
    from jsonb_array_elements(points) entered
  ) is distinct from (
    select count(*)
    from (
      select distinct entered->>'metric', entered->>'phase'
      from jsonb_array_elements(points) entered
    ) unique_points
  ) then
    return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter each number only once.');
  end if;

  select array_agg(metric order by metric)
  into metrics
  from (
    select distinct entered->>'metric' as metric
    from jsonb_array_elements(points) entered
  ) listed;

  if 'systolic' = any (metrics) or 'diastolic' = any (metrics) then
    if not (
      'systolic' = any (metrics)
      and 'diastolic' = any (metrics)
      and exists (select 1 from jsonb_array_elements(points) entered where entered->>'metric' = 'systolic' and entered->>'phase' = 'start')
      and exists (select 1 from jsonb_array_elements(points) entered where entered->>'metric' = 'systolic' and entered->>'phase' = 'end')
      and exists (select 1 from jsonb_array_elements(points) entered where entered->>'metric' = 'diastolic' and entered->>'phase' = 'start')
      and exists (select 1 from jsonb_array_elements(points) entered where entered->>'metric' = 'diastolic' and entered->>'phase' = 'end')
    ) then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter both blood pressure numbers before and after.');
    end if;

    select (entered->>'value')::numeric, (entered->>'measured_at')::timestamptz
    into start_sys, sys_start_at
    from jsonb_array_elements(points) entered
    where entered->>'metric' = 'systolic' and entered->>'phase' = 'start';

    select (entered->>'value')::numeric, (entered->>'measured_at')::timestamptz
    into end_sys, sys_end_at
    from jsonb_array_elements(points) entered
    where entered->>'metric' = 'systolic' and entered->>'phase' = 'end';

    select (entered->>'value')::numeric, (entered->>'measured_at')::timestamptz
    into start_dia, dia_start_at
    from jsonb_array_elements(points) entered
    where entered->>'metric' = 'diastolic' and entered->>'phase' = 'start';

    select (entered->>'value')::numeric, (entered->>'measured_at')::timestamptz
    into end_dia, dia_end_at
    from jsonb_array_elements(points) entered
    where entered->>'metric' = 'diastolic' and entered->>'phase' = 'end';

    if greatest(sys_start_at, dia_start_at) - least(sys_start_at, dia_start_at) > interval '1 day'
      or greatest(sys_end_at, dia_end_at) - least(sys_end_at, dia_end_at) > interval '1 day'
    then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter the top and bottom numbers from the same reading.');
    end if;

    if start_sys <= start_dia or end_sys <= end_dia then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'The top number has to be higher than the bottom number.');
    end if;

    if least(sys_end_at, dia_end_at) < greatest(sys_start_at, dia_start_at) + interval '7 days' then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'The follow-up needs to be at least a week after the first reading.');
    end if;
  end if;

  foreach other_metric in array metrics
  loop
    if other_metric in ('systolic', 'diastolic') then
      continue;
    end if;

    if not (
      exists (select 1 from jsonb_array_elements(points) entered where entered->>'metric' = other_metric and entered->>'phase' = 'start')
      and exists (select 1 from jsonb_array_elements(points) entered where entered->>'metric' = other_metric and entered->>'phase' = 'end')
    ) then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter the before and after numbers.');
    end if;

    select (entered->>'value')::numeric, entered->>'unit', (entered->>'measured_at')::timestamptz
    into other_start, other_unit, start_at
    from jsonb_array_elements(points) entered
    where entered->>'metric' = other_metric and entered->>'phase' = 'start';

    select (entered->>'value')::numeric, entered->>'unit', (entered->>'measured_at')::timestamptz
    into other_end, unit, end_at
    from jsonb_array_elements(points) entered
    where entered->>'metric' = other_metric and entered->>'phase' = 'end';

    if other_unit is distinct from unit then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Use the same unit before and after.');
    end if;

    follow_gap := end_at - start_at;

    if follow_gap is null or follow_gap < interval '28 days' then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'The follow-up needs to be at least 4 weeks after the first test.');
    end if;

    if other_metric = 'ldl' then
      ldl_start := other_start;
      ldl_end := other_end;
      ldl_unit := other_unit;
    end if;
  end loop;

  if has_impossible then
    return jsonb_build_object(
      'ok', false,
      'code', 'impossible',
      'message', coalesce(impossible_message, 'That number does not look possible.'),
      'results', results
    );
  end if;

  if has_unusual and not coalesce(p_confirm_unusual, false) then
    return jsonb_build_object(
      'ok', false,
      'code', 'needs_confirmation',
      'message', coalesce(unusual_message, 'Are you sure?'),
      'results', results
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
  elsif other_start is not null then
    outcome := jsonb_build_object(
      'before', other_start,
      'after', other_end,
      'unit', other_unit
    );
  else
    outcome := null;
  end if;

  return jsonb_build_object('ok', true, 'points', points, 'outcome', outcome, 'red_flags', red_flags);
end;
$$;

revoke all on function public.normalize_review_points(jsonb, boolean) from public, anon, authenticated;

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
  p_confirm_unusual boolean default false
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

  if p_medication_changed is null then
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
    hidden
  )
  values (
    uid,
    p_mission_id,
    p_stars,
    review,
    jsonb_array_length(points) > 0,
    p_medication_changed,
    share,
    outcome,
    coalesce(p_hidden, false)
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

revoke all on function public.submit_mission_review(uuid, integer, text, boolean, jsonb, boolean, boolean, jsonb, boolean) from public, anon;
grant execute on function public.submit_mission_review(uuid, integer, text, boolean, jsonb, boolean, boolean, jsonb, boolean) to authenticated;

create or replace function public.submit_item_review(
  p_item_id uuid,
  p_stars integer,
  p_review text,
  p_medication_changed boolean,
  p_effects jsonb,
  p_share boolean,
  p_points jsonb,
  p_confirm_unusual boolean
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

  if p_medication_changed is null then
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
    member_outcome
  )
  values (
    uid,
    item.id,
    p_stars,
    review,
    jsonb_array_length(points) > 0,
    p_medication_changed,
    share,
    outcome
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

revoke all on function public.submit_item_review(uuid, integer, text, boolean, jsonb, boolean, jsonb, boolean) from public, anon;
grant execute on function public.submit_item_review(uuid, integer, text, boolean, jsonb, boolean, jsonb, boolean) to authenticated;

notify pgrst, 'reload schema';
