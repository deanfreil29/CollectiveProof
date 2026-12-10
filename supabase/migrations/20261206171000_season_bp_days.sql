-- Starting blood pressure is the home readings entered for the baseline week,
-- at least bp_min_reading_days different days. A single "reading taken now"
-- still works when days is omitted.
-- Safe to re-run.

create or replace function public.assess_season_bp(p_slug text, p_entry jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $fn$
declare
  gate jsonb;
  season public.seasons%rowtype;
  sys_raw text := btrim(coalesce(p_entry ->> 'systolic', ''));
  dia_raw text := btrim(coalesce(p_entry ->> 'diastolic', ''));
  v_sys numeric;
  v_dia numeric;
  red_sys numeric := public.season_setting_number('bp_red_flag_single', 'systolic');
  red_dia numeric := public.season_setting_number('bp_red_flag_single', 'diastolic');
  ack_sys numeric := public.season_setting_number('bp_home_average_ack', 'systolic');
  ack_dia numeric := public.season_setting_number('bp_home_average_ack', 'diastolic');
  base_days integer := coalesce(public.season_setting_number('bp_baseline_days'), 7)::integer;
  min_days integer := coalesce(public.season_setting_number('bp_min_reading_days'), 3)::integer;
  red_flag boolean := false;
  doctor_knows boolean := false;
  review_label text := coalesce(public.season_setting_text('copy_draft_label'), 'DRAFT, needs review');
  day jsonb;
  day_on date;
  day_sys numeric;
  day_dia numeric;
  day_text text;
  sys_text text;
  dia_text text;
  seen_days date[] := '{}';
  day_count integer := 0;
  sys_sum numeric := 0;
  dia_sum numeric := 0;
  any_red boolean := false;
  window_start date;
  window_end date;
  window_label text;
begin
  gate := public.season_registration_gate(p_slug);

  if coalesce((gate ->> 'ok')::boolean, false) is not true then
    return gate;
  end if;

  select * into season from public.seasons where id = (gate ->> 'seasonId')::uuid;

  if red_sys is null or red_dia is null or ack_sys is null or ack_dia is null then
    return jsonb_build_object(
      'ok', false, 'code', 'not_configured',
      'message', 'The blood pressure safety check is not configured yet.',
      'reviewLabel', review_label
    );
  end if;

  window_start := season.starts_on - base_days;
  window_end := season.starts_on - 1;
  window_label := to_char(window_start, 'FMMonth FMDD, YYYY') || ' through ' || to_char(window_end, 'FMMonth FMDD, YYYY');

  if jsonb_typeof(p_entry -> 'days') = 'array' and jsonb_array_length(p_entry -> 'days') > 0 then
    if jsonb_array_length(p_entry -> 'days') > 14 then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter at most 14 days.');
    end if;

    if public.season_today() < window_start then
      return jsonb_build_object(
        'ok', false, 'code', 'invalid',
        'message', 'The starting week is ' || window_label || '. You can enter these numbers once that week begins.'
      );
    end if;

    for day in select value from jsonb_array_elements(p_entry -> 'days')
    loop
      day_text := btrim(coalesce(day ->> 'measured_on', ''));
      sys_text := btrim(coalesce(day ->> 'systolic', ''));
      dia_text := btrim(coalesce(day ->> 'diastolic', ''));

      if day_text !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' or sys_text !~ '^[0-9]{2,3}$' or dia_text !~ '^[0-9]{2,3}$' then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Each day needs a date and both blood pressure numbers.');
      end if;

      begin
        day_on := day_text::date;
        day_sys := sys_text::numeric;
        day_dia := dia_text::numeric;
      exception
        when others then
          return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Each day needs a date and both blood pressure numbers.');
      end;

      if to_char(day_on, 'YYYY-MM-DD') is distinct from day_text then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'That date does not look right.');
      end if;

      if day_on < window_start or day_on > window_end then
        return jsonb_build_object(
          'ok', false, 'code', 'invalid',
          'message', 'Use a date from ' || window_label || '.'
        );
      end if;

      if day_on > public.season_today() then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'A reading cannot be dated in the future.');
      end if;

      if day_on = any (seen_days) then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Use a different date for each day.');
      end if;

      if day_dia >= day_sys then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'The top number should be higher than the bottom number.');
      end if;

      if coalesce((public.assess_reading('systolic', day_sys, 'mmhg') ->> 'impossible')::boolean, false)
        or coalesce((public.assess_reading('diastolic', day_dia, 'mmhg') ->> 'impossible')::boolean, false) then
        return jsonb_build_object('ok', false, 'code', 'bp_range', 'message', 'Double-check this number.', 'reviewLabel', review_label);
      end if;

      seen_days := seen_days || day_on;
      day_count := day_count + 1;
      sys_sum := sys_sum + day_sys;
      dia_sum := dia_sum + day_dia;
      if day_sys >= red_sys or day_dia >= red_dia then
        any_red := true;
      end if;
    end loop;

    if day_count < min_days then
      return jsonb_build_object(
        'ok', false, 'code', 'invalid',
        'message', 'Enter at least ' || min_days || ' different days from ' || window_label || '.'
      );
    end if;

    v_sys := sys_sum / day_count;
    v_dia := dia_sum / day_count;
    red_flag := any_red;
    doctor_knows := not red_flag and (v_sys >= ack_sys or v_dia >= ack_dia);

    return jsonb_build_object(
      'ok', true,
      'daysAccepted', true,
      'needsRedFlag', red_flag,
      'needsDoctorKnows', doctor_knows,
      'redFlagMessage', case when red_flag then public.season_setting_text('copy_bp_red_flag') else null end,
      'redFlagConfirm', case when red_flag then public.season_setting_text('copy_bp_red_flag', 'confirm') else null end,
      'doctorKnowsMessage', case when doctor_knows then public.season_setting_text('copy_bp_doctor_knows') else null end,
      'doctorKnowsConfirm', case when doctor_knows then public.season_setting_text('copy_bp_doctor_knows', 'confirm') else null end,
      'baselineStart', to_char(window_start, 'YYYY-MM-DD'),
      'baselineEnd', to_char(window_end, 'YYYY-MM-DD'),
      'minDays', min_days,
      'reviewLabel', review_label
    );
  end if;

  if sys_raw !~ '^[0-9]{2,3}$' or dia_raw !~ '^[0-9]{2,3}$' then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter both blood pressure numbers as whole numbers.');
  end if;

  v_sys := sys_raw::numeric;
  v_dia := dia_raw::numeric;

  if v_dia >= v_sys then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'The top number should be higher than the bottom number.');
  end if;

  if coalesce((public.assess_reading('systolic', v_sys, 'mmhg') ->> 'impossible')::boolean, false)
    or coalesce((public.assess_reading('diastolic', v_dia, 'mmhg') ->> 'impossible')::boolean, false) then
    return jsonb_build_object('ok', false, 'code', 'bp_range', 'message', 'Double-check this number.', 'reviewLabel', review_label);
  end if;

  red_flag := v_sys >= red_sys or v_dia >= red_dia;
  doctor_knows := not red_flag and (v_sys >= ack_sys or v_dia >= ack_dia);

  return jsonb_build_object(
    'ok', true,
    'daysAccepted', false,
    'needsRedFlag', red_flag,
    'needsDoctorKnows', doctor_knows,
    'redFlagMessage', case when red_flag then public.season_setting_text('copy_bp_red_flag') else null end,
    'redFlagConfirm', case when red_flag then public.season_setting_text('copy_bp_red_flag', 'confirm') else null end,
    'doctorKnowsMessage', case when doctor_knows then public.season_setting_text('copy_bp_doctor_knows') else null end,
    'doctorKnowsConfirm', case when doctor_knows then public.season_setting_text('copy_bp_doctor_knows', 'confirm') else null end,
    'baselineStart', to_char(window_start, 'YYYY-MM-DD'),
    'baselineEnd', to_char(window_end, 'YYYY-MM-DD'),
    'minDays', min_days,
    'reviewLabel', review_label
  );
end;
$fn$;

create or replace function public.register_bp_season(p_slug text, p_entry jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  uid uuid := auth.uid();
  season public.seasons%rowtype;
  existing public.season_entries%rowtype;
  checked jsonb;
  v_goal text;
  v_meds text[];
  v_missions uuid[];
  v_bib integer;
  v_entry_id uuid;
  v_sys_id uuid;
  v_dia_id uuid;
  v_link_sys uuid;
  v_link_dia uuid;
  v_now timestamptz := now();
  v_pro boolean;
  v_payment text;
  review_label text;
  day jsonb;
  day_on date;
  day_sys numeric;
  day_dia numeric;
  v_measured timestamptz;
  red_sys numeric := public.season_setting_number('bp_red_flag_single', 'systolic');
  red_dia numeric := public.season_setting_number('bp_red_flag_single', 'diastolic');
  day_flag boolean;
  linked boolean := false;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  select * into season from public.seasons where slug = lower(btrim(coalesce(p_slug, '')));

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That season is not on the list.');
  end if;

  perform pg_advisory_xact_lock(hashtext('cp-season-bib'), hashtext(season.id::text || ':blood_pressure'));

  select is_pro into v_pro from public.profiles where id = uid;
  v_payment := case
    when coalesce(v_pro, false) then null
    else public.season_setting_text('copy_payment_testing')
  end;

  select * into existing
  from public.season_entries
  where season_id = season.id
    and user_id = uid
    and condition = 'blood_pressure';

  if found then
    return jsonb_build_object(
      'ok', true,
      'alreadyRegistered', true,
      'bibNumber', existing.bib_number,
      'seasonName', season.name,
      'paymentNote', v_payment
    );
  end if;

  checked := public.assess_season_bp(p_slug, p_entry);

  if coalesce((checked ->> 'ok')::boolean, false) is not true then
    return checked;
  end if;

  if coalesce((checked ->> 'needsRedFlag')::boolean, false)
    and coalesce((p_entry ->> 'seen_doctor')::boolean, false) is distinct from true then
    return checked || jsonb_build_object('ok', false, 'code', 'bp_red_flag', 'message', 'Read the note, then continue.');
  end if;

  if coalesce((checked ->> 'needsDoctorKnows')::boolean, false)
    and coalesce((p_entry ->> 'doctor_knows')::boolean, false) is distinct from true then
    return checked || jsonb_build_object('ok', false, 'code', 'bp_doctor_knows', 'message', 'Read the note, then continue.');
  end if;

  v_meds := public.season_pick_meds(p_entry);

  if v_meds is null then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose a medication status. Choose none by itself, or the ones that apply.');
  end if;

  v_goal := nullif(btrim(coalesce(p_entry ->> 'personal_goal', '')), '');

  if v_goal is not null and char_length(v_goal) > 280 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Personal goal is too long.');
  end if;

  v_missions := public.season_pick_missions(p_entry, uid);

  select coalesce(max(bib_number), 0) + 1
  into v_bib
  from public.season_entries
  where season_id = season.id
    and condition = 'blood_pressure';

  review_label := coalesce(checked ->> 'reviewLabel', 'DRAFT, needs review');

  begin
    if coalesce((checked ->> 'daysAccepted')::boolean, false) then
      for day in select value from jsonb_array_elements(p_entry -> 'days')
      loop
        day_on := (day ->> 'measured_on')::date;
        day_sys := (day ->> 'systolic')::numeric;
        day_dia := (day ->> 'diastolic')::numeric;
        day_flag := day_sys >= red_sys or day_dia >= red_dia;
        v_measured := (day_on::timestamp + time '12:00') at time zone 'America/Los_Angeles';

        insert into public.readings (member_id, metric, value, unit, measured_at, source, flagged, flag_reason)
        values (
          uid, 'systolic', day_sys, 'mmhg', v_measured, 'home',
          day_flag, case when day_flag then checked ->> 'redFlagMessage' else null end
        )
        returning id into v_sys_id;

        insert into public.readings (member_id, metric, value, unit, measured_at, source, flagged, flag_reason)
        values (
          uid, 'diastolic', day_dia, 'mmhg', v_measured, 'home',
          day_flag, case when day_flag then checked ->> 'redFlagMessage' else null end
        )
        returning id into v_dia_id;

        if not linked then
          v_link_sys := v_sys_id;
          v_link_dia := v_dia_id;
          linked := true;
        end if;
      end loop;
    else
      insert into public.readings (member_id, metric, value, unit, measured_at, source, flagged, flag_reason)
      values (
        uid, 'systolic', btrim(p_entry ->> 'systolic')::numeric, 'mmhg', v_now, 'home',
        coalesce((checked ->> 'needsRedFlag')::boolean, false),
        checked ->> 'redFlagMessage'
      )
      returning id into v_sys_id;

      insert into public.readings (member_id, metric, value, unit, measured_at, source, flagged, flag_reason)
      values (
        uid, 'diastolic', btrim(p_entry ->> 'diastolic')::numeric, 'mmhg', v_now, 'home',
        coalesce((checked ->> 'needsRedFlag')::boolean, false),
        checked ->> 'redFlagMessage'
      )
      returning id into v_dia_id;

      v_link_sys := v_sys_id;
      v_link_dia := v_dia_id;
    end if;

    insert into public.season_entries (
      season_id, user_id, condition, marker, bib_number, personal_goal, starting_mission_ids,
      bp_red_flag_cleared_at, bp_doctor_knows_at
    )
    values (
      season.id,
      uid,
      'blood_pressure',
      'bp',
      v_bib,
      v_goal,
      v_missions,
      case when coalesce((checked ->> 'needsRedFlag')::boolean, false) then now() else null end,
      case when coalesce((checked ->> 'needsDoctorKnows')::boolean, false) then now() else null end
    )
    returning id into v_entry_id;

    insert into public.season_readings (season_entry_id, reading_id, role)
    values (v_entry_id, v_link_sys, 'registration_systolic'), (v_entry_id, v_link_dia, 'registration_diastolic');

    insert into public.med_events (season_entry_id, user_id, kind)
    select v_entry_id, uid, item
    from unnest(v_meds) as item;

    insert into public.season_scores (season_entry_id, rankable, detail)
    values (v_entry_id, true, jsonb_build_object('draft', true, 'review_label', review_label, 'marker', 'bp'));
  exception
    when unique_violation then
      select * into existing
      from public.season_entries
      where season_id = season.id
        and user_id = uid
        and condition = 'blood_pressure';

      if found then
        return jsonb_build_object(
          'ok', true,
          'alreadyRegistered', true,
          'bibNumber', existing.bib_number,
          'seasonName', season.name,
          'paymentNote', v_payment
        );
      end if;

      return jsonb_build_object('ok', false, 'code', 'conflict', 'message', 'Something went wrong. Try again.');
    when others then
      return jsonb_build_object('ok', false, 'code', 'reading_rejected', 'message', sqlerrm, 'reviewLabel', review_label);
  end;

  return jsonb_build_object(
    'ok', true,
    'alreadyRegistered', false,
    'bibNumber', v_bib,
    'seasonName', season.name,
    'baselineStart', checked ->> 'baselineStart',
    'baselineEnd', checked ->> 'baselineEnd',
    'minDays', (checked ->> 'minDays')::integer,
    'daysAccepted', coalesce((checked ->> 'daysAccepted')::boolean, false),
    'reviewLabel', review_label,
    'paymentNote', v_payment
  );
end;
$fn$;

notify pgrst, 'reload schema';
