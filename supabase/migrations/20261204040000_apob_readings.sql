-- ApoB readings: members can log ApoB in mg/dL from Log numbers and onboarding.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.
-- ApoB is mg/dL only. There is no mmol/L form; g/L values (such as 0.9) are rejected as impossible.
-- DRAFT, needs review: ApoB ranges are 10 to 400 mg/dL possible, 30 to 250 mg/dL usual.
-- No red-flag alert for ApoB yet.

alter type public.metric_type add value if not exists 'apob';

create or replace function public.assess_reading(
  p_metric text,
  p_value numeric,
  p_unit text
)
returns jsonb
language plpgsql
stable
set search_path = public
as $$
declare
  canonical numeric;
  factor numeric := 38.66976;
  imp_low numeric;
  imp_high numeric;
  un_low numeric;
  un_high numeric;
  display_low numeric;
  display_high numeric;
  unit_label text;
  metric_label text;
  unusual boolean := false;
  unusual_message text;
  red_flags jsonb := '[]'::jsonb;
  shown_value text;
begin
  if p_value is null or p_value <= 0 or p_value > 100000 then
    return jsonb_build_object(
      'impossible', true,
      'impossible_message', 'Enter a number greater than zero.',
      'unusual', false,
      'unusual_message', null,
      'red_flags', '[]'::jsonb
    );
  end if;

  if p_value <> trunc(p_value, 2) then
    return jsonb_build_object(
      'impossible', true,
      'impossible_message', 'Use at most two decimal places.',
      'unusual', false,
      'unusual_message', null,
      'red_flags', '[]'::jsonb
    );
  end if;

  if p_metric in ('systolic', 'diastolic') then
    if p_unit is distinct from 'mmhg' then
      return jsonb_build_object(
        'impossible', true,
        'impossible_message', 'Blood pressure has to be in mmHg.',
        'unusual', false,
        'unusual_message', null,
        'red_flags', '[]'::jsonb
      );
    end if;

    canonical := p_value;
    unit_label := 'mmHg';

    if p_metric = 'systolic' then
      imp_low := 60;
      imp_high := 260;
      un_low := 85;
      un_high := 220;
      metric_label := 'The top blood pressure number';
    else
      imp_low := 30;
      imp_high := 180;
      un_low := 45;
      un_high := 140;
      metric_label := 'The bottom blood pressure number';
    end if;
  elsif p_metric = 'apob' then
    if p_unit is distinct from 'mg_dl' then
      return jsonb_build_object(
        'impossible', true,
        'impossible_message', 'ApoB has to be in mg/dL.',
        'unusual', false,
        'unusual_message', null,
        'red_flags', '[]'::jsonb
      );
    end if;

    canonical := p_value;
    unit_label := 'mg/dL';
    imp_low := 10; imp_high := 400; un_low := 30; un_high := 250;
    metric_label := 'ApoB';
  elsif p_metric in ('ldl', 'hdl', 'triglycerides', 'total_cholesterol') then
    if p_unit not in ('mg_dl', 'mmol_l') then
      return jsonb_build_object(
        'impossible', true,
        'impossible_message', 'Cholesterol and triglycerides have to be in mg/dL or mmol/L.',
        'unusual', false,
        'unusual_message', null,
        'red_flags', '[]'::jsonb
      );
    end if;

    if p_metric = 'triglycerides' then
      factor := 88.57396;
    end if;

    if p_unit = 'mmol_l' then
      canonical := p_value * factor;
      unit_label := 'mmol/L';
    else
      canonical := p_value;
      unit_label := 'mg/dL';
    end if;

    if p_metric = 'ldl' then
      imp_low := 10; imp_high := 600; un_low := 30; un_high := 350;
      metric_label := 'LDL';
    elsif p_metric = 'hdl' then
      imp_low := 5; imp_high := 200; un_low := 15; un_high := 120;
      metric_label := 'HDL';
    elsif p_metric = 'triglycerides' then
      imp_low := 10; imp_high := 5000; un_low := 25; un_high := 1500;
      metric_label := 'Triglycerides';
    else
      imp_low := 50; imp_high := 800; un_low := 80; un_high := 450;
      metric_label := 'Total cholesterol';
    end if;
  elsif p_metric = 'weight' then
    if p_unit = 'lb' then
      canonical := p_value;
      imp_low := 50; imp_high := 800; un_low := 70; un_high := 500;
      unit_label := 'lb';
      metric_label := 'Weight';
    elsif p_unit = 'kg' then
      canonical := p_value;
      imp_low := 20; imp_high := 360; un_low := 32; un_high := 230;
      unit_label := 'kg';
      metric_label := 'Weight';
    else
      return jsonb_build_object(
        'impossible', true,
        'impossible_message', 'Weight has to be in lb or kg.',
        'unusual', false,
        'unusual_message', null,
        'red_flags', '[]'::jsonb
      );
    end if;
  elsif p_metric = 'other' then
    if p_unit not in ('mmhg', 'mg_dl', 'mmol_l', 'lb', 'kg') then
      return jsonb_build_object(
        'impossible', true,
        'impossible_message', 'Choose a unit for that reading.',
        'unusual', false,
        'unusual_message', null,
        'red_flags', '[]'::jsonb
      );
    end if;

    return jsonb_build_object(
      'impossible', false,
      'impossible_message', null,
      'unusual', false,
      'unusual_message', null,
      'red_flags', '[]'::jsonb
    );
  else
    return jsonb_build_object(
      'impossible', true,
      'impossible_message', 'That measurement is not supported.',
      'unusual', false,
      'unusual_message', null,
      'red_flags', '[]'::jsonb
    );
  end if;

  display_low := imp_low;
  display_high := imp_high;

  if p_unit = 'mmol_l' then
    display_low := round(imp_low / factor, 2);
    display_high := round(imp_high / factor, 2);
  end if;

  if canonical < imp_low or canonical > imp_high then
    return jsonb_build_object(
      'impossible', true,
      'impossible_message', format(
        'That number doesn''t look possible. %s has to be between %s and %s %s.',
        metric_label,
        trim(to_char(display_low, 'FM999990.99')),
        trim(to_char(display_high, 'FM999990.99')),
        unit_label
      ),
      'unusual', false,
      'unusual_message', null,
      'red_flags', '[]'::jsonb
    );
  end if;

  shown_value := trim(to_char(p_value, 'FM999990.99'));

  if canonical < un_low or canonical > un_high then
    unusual := true;
    unusual_message := format(
      'Are you sure? %s %s is outside the usual range.',
      shown_value,
      unit_label
    );
  end if;

  if p_metric = 'systolic' and canonical >= 180 then
    red_flags := red_flags || jsonb_build_array(jsonb_build_object(
      'code', 'bp_very_high',
      'message', public.safety_message('bp_very_high')
    ));
  end if;

  if p_metric = 'systolic' and canonical < 90 then
    red_flags := red_flags || jsonb_build_array(jsonb_build_object(
      'code', 'bp_low',
      'message', public.safety_message('bp_low')
    ));
  end if;

  if p_metric = 'diastolic' and canonical >= 120 then
    red_flags := red_flags || jsonb_build_array(jsonb_build_object(
      'code', 'bp_very_high',
      'message', public.safety_message('bp_very_high')
    ));
  end if;

  if p_metric = 'ldl' and canonical >= 190 then
    red_flags := red_flags || jsonb_build_array(jsonb_build_object(
      'code', 'ldl_high',
      'message', public.safety_message('ldl_high')
    ));
  end if;

  if p_metric = 'triglycerides' and canonical >= 500 then
    red_flags := red_flags || jsonb_build_array(jsonb_build_object(
      'code', 'triglycerides_high',
      'message', public.safety_message('triglycerides_high')
    ));
  end if;

  return jsonb_build_object(
    'impossible', false,
    'impossible_message', null,
    'unusual', unusual,
    'unusual_message', unusual_message,
    'red_flags', red_flags
  );
end;
$$;

create or replace function public.canonical_reading(
  p_metric text,
  p_value numeric,
  p_unit text
)
returns numeric
language sql
immutable
as $$
  select case
    when p_metric in ('ldl', 'hdl', 'total_cholesterol') and p_unit = 'mmol_l' then round(p_value * 38.66976, 4)
    when p_metric = 'triglycerides' and p_unit = 'mmol_l' then round(p_value * 88.57396, 4)
    when p_metric in ('ldl', 'hdl', 'triglycerides', 'total_cholesterol', 'apob') and p_unit = 'mg_dl' then p_value
    when p_metric in ('systolic', 'diastolic') and p_unit = 'mmhg' then p_value
    else null
  end
$$;

create or replace function public.save_readings(
  p_enrollment_id uuid,
  p_readings jsonb,
  p_confirm_unusual boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  item jsonb;
  assessment jsonb;
  results jsonb := '[]'::jsonb;
  red_flags jsonb := '[]'::jsonb;
  flag jsonb;
  seen_metrics text[] := '{}';
  seen_codes text[] := '{}';
  has_impossible boolean := false;
  has_unusual boolean := false;
  has_sys boolean := false;
  has_dia boolean := false;
  sys_time timestamptz;
  dia_time timestamptz;
  metric text;
  unit text;
  val numeric;
  measured timestamptz;
  impossible_message text;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if p_enrollment_id is not null and not exists (
    select 1 from public.enrollments
    where id = p_enrollment_id and member_id = uid and status = 'active'
  ) then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That mission is not active.');
  end if;

  if p_readings is null or jsonb_typeof(p_readings) <> 'array' or jsonb_array_length(p_readings) = 0 then
    return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter a number to save.');
  end if;

  if jsonb_array_length(p_readings) > 8 then
    return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter up to 8 numbers at a time.');
  end if;

  for item in select value from jsonb_array_elements(p_readings)
  loop
    if jsonb_typeof(item) <> 'object' then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter a number for each reading.');
    end if;

    metric := item ->> 'metric';
    unit := item ->> 'unit';

    if metric is null or metric not in (
      'systolic', 'diastolic', 'ldl', 'hdl', 'triglycerides', 'total_cholesterol', 'apob', 'weight'
    ) then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'That measurement is not supported.');
    end if;

    if metric = any (seen_metrics) then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter each number only once.');
    end if;

    seen_metrics := seen_metrics || metric;

    begin
      val := (item ->> 'value')::numeric;
    exception
      when others then
        return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter a number for each reading.');
    end;

    if item ? 'measured_at' and nullif(item ->> 'measured_at', '') is not null then
      begin
        measured := (item ->> 'measured_at')::timestamptz;
      exception
        when others then
          return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'That date does not look right.');
      end;
    else
      measured := now();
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
    end if;

    if metric = 'systolic' then
      has_sys := true;
      sys_time := measured;
    elsif metric = 'diastolic' then
      has_dia := true;
      dia_time := measured;
    end if;

    results := results || jsonb_build_array(
      assessment || jsonb_build_object(
        'metric', metric,
        'value', val,
        'unit', unit,
        'measured_at', measured
      )
    );

    for flag in select value from jsonb_array_elements(coalesce(assessment -> 'red_flags', '[]'::jsonb))
    loop
      if not ((flag ->> 'code') = any (seen_codes)) then
        seen_codes := seen_codes || (flag ->> 'code');
        red_flags := red_flags || jsonb_build_array(flag);
      end if;
    end loop;
  end loop;

  if has_sys <> has_dia then
    return jsonb_build_object(
      'ok', false,
      'code', 'invalid_readings',
      'message', 'Enter both the top and bottom blood pressure numbers.'
    );
  end if;

  if has_sys and has_dia and abs(extract(epoch from (sys_time - dia_time))) > 120 then
    return jsonb_build_object(
      'ok', false,
      'code', 'invalid_readings',
      'message', 'Enter the top and bottom numbers from the same reading.'
    );
  end if;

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
      'message', 'Are you sure?',
      'results', results
    );
  end if;

  insert into public.readings (member_id, enrollment_id, metric, metric_label, value, unit, measured_at, entered_at)
  select
    uid,
    p_enrollment_id,
    (reading ->> 'metric')::public.metric_type,
    null,
    (reading ->> 'value')::numeric,
    (reading ->> 'unit')::public.reading_unit,
    (reading ->> 'measured_at')::timestamptz,
    now()
  from jsonb_array_elements(results) as reading;

  return jsonb_build_object('ok', true, 'red_flags', red_flags);
end;
$$;

create or replace function public.complete_onboarding(
  p_focus text,
  p_unit text,
  p_readings jsonb,
  p_confirm_unusual boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  item jsonb;
  assessment jsonb;
  results jsonb := '[]'::jsonb;
  red_flags jsonb := '[]'::jsonb;
  flag jsonb;
  seen_metrics text[] := '{}';
  seen_codes text[] := '{}';
  has_impossible boolean := false;
  has_unusual boolean := false;
  has_sys boolean := false;
  has_dia boolean := false;
  sys_time timestamptz;
  dia_time timestamptz;
  default_measured timestamptz := now();
  metric text;
  unit text;
  val numeric;
  measured timestamptz;
  allowed text[];
begin
  if uid is null then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'suspended', 'message', 'This account is suspended.');
  end if;

  if p_focus not in ('blood_pressure', 'cholesterol', 'both') then
    return jsonb_build_object('ok', false, 'code', 'invalid_focus', 'message', 'Choose blood pressure, cholesterol, or both.');
  end if;

  if p_unit is null or p_unit not in ('mg_dl', 'mmol_l') then
    p_unit := 'mg_dl';
  end if;

  if p_readings is null or p_readings = 'null'::jsonb then
    p_readings := '[]'::jsonb;
  end if;

  if jsonb_typeof(p_readings) <> 'array' then
    return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Readings must be a list.');
  end if;

  if jsonb_array_length(p_readings) > 8 then
    return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter each starting number only once.');
  end if;

  if p_focus = 'blood_pressure' then
    allowed := array['systolic', 'diastolic'];
  elsif p_focus = 'cholesterol' then
    allowed := array['ldl', 'hdl', 'triglycerides', 'total_cholesterol', 'apob'];
  else
    allowed := array['systolic', 'diastolic', 'ldl', 'hdl', 'triglycerides', 'total_cholesterol', 'apob'];
  end if;

  for item in select value from jsonb_array_elements(p_readings)
  loop
    if jsonb_typeof(item) <> 'object' then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter a number for each reading.');
    end if;

    metric := item ->> 'metric';
    unit := item ->> 'unit';

    if metric is null or not (metric = any (allowed)) then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'That reading does not match what you want to lower.');
    end if;

    if metric = any (seen_metrics) then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter each number only once.');
    end if;

    seen_metrics := seen_metrics || metric;

    begin
      val := (item ->> 'value')::numeric;
    exception
      when others then
        return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter a number for each reading.');
    end;

    if item ? 'measured_at' and nullif(item ->> 'measured_at', '') is not null then
      begin
        measured := (item ->> 'measured_at')::timestamptz;
      exception
        when others then
          return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'That date does not look right.');
      end;
    else
      measured := default_measured;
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
    end if;

    if (assessment ->> 'unusual')::boolean then
      has_unusual := true;
    end if;

    if metric = 'systolic' then
      has_sys := true;
      sys_time := measured;
    elsif metric = 'diastolic' then
      has_dia := true;
      dia_time := measured;
    end if;

    results := results || jsonb_build_array(
      assessment || jsonb_build_object(
        'metric', metric,
        'value', val,
        'unit', unit,
        'measured_at', measured
      )
    );

    for flag in select value from jsonb_array_elements(coalesce(assessment -> 'red_flags', '[]'::jsonb))
    loop
      if not ((flag ->> 'code') = any (seen_codes)) then
        seen_codes := seen_codes || (flag ->> 'code');
        red_flags := red_flags || jsonb_build_array(flag);
      end if;
    end loop;
  end loop;

  if has_sys <> has_dia then
    return jsonb_build_object(
      'ok', false,
      'code', 'invalid_readings',
      'message', 'Enter both the top and bottom blood pressure numbers.'
    );
  end if;

  if has_sys and has_dia and abs(extract(epoch from (sys_time - dia_time))) > 120 then
    return jsonb_build_object(
      'ok', false,
      'code', 'invalid_readings',
      'message', 'Enter the top and bottom numbers from the same reading.'
    );
  end if;

  if has_impossible then
    return jsonb_build_object('ok', false, 'code', 'impossible', 'results', results);
  end if;

  if has_unusual and not coalesce(p_confirm_unusual, false) then
    return jsonb_build_object('ok', false, 'code', 'needs_confirmation', 'results', results);
  end if;

  perform 1
  from public.profiles
  where id = uid
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if exists (
    select 1 from public.profiles
    where id = uid and onboarding_completed_at is not null
  ) then
    return jsonb_build_object('ok', false, 'code', 'already_onboarded', 'message', 'You already finished setup.');
  end if;

  update public.profiles
  set
    focus = p_focus::public.focus_condition,
    unit_preference = p_unit::public.unit_preference,
    onboarding_completed_at = now(),
    updated_at = now()
  where id = uid;

  insert into public.readings (member_id, metric, value, unit, measured_at, entered_at)
  select
    uid,
    (reading ->> 'metric')::public.metric_type,
    (reading ->> 'value')::numeric,
    (reading ->> 'unit')::public.reading_unit,
    (reading ->> 'measured_at')::timestamptz,
    now()
  from jsonb_array_elements(results) as reading;

  return jsonb_build_object('ok', true, 'red_flags', red_flags);
end;
$$;

revoke all on function public.assess_reading(text, numeric, text) from public;
grant execute on function public.assess_reading(text, numeric, text) to service_role;
revoke all on function public.canonical_reading(text, numeric, text) from public;
revoke all on function public.save_readings(uuid, jsonb, boolean) from public;
grant execute on function public.save_readings(uuid, jsonb, boolean) to authenticated;
revoke all on function public.complete_onboarding(text, text, jsonb, boolean) from public;
grant execute on function public.complete_onboarding(text, text, jsonb, boolean) to authenticated;

notify pgrst, 'reload schema';
