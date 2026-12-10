-- Save the whole starting cholesterol panel on the member's log.
-- Total cholesterol, LDL, HDL, triglycerides, and ApoB share one measured time,
-- so the log shows them as one dated entry and the dashboard shows each latest number.
-- The season still ranks on LDL or ApoB. Safe to re-run.

create or replace function public.register_cholesterol_season(p_slug text, p_entry jsonb)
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
  v_marker text := coalesce(nullif(btrim(p_entry ->> 'marker'), ''), 'ldl');
  v_goal text;
  v_meds text[];
  v_missions uuid[];
  v_bib integer;
  v_entry_id uuid;
  v_lipid_id uuid;
  v_tg_id uuid;
  v_measured_at timestamptz;
  panel_item jsonb;
  panel_metric text;
  panel_raw text;
  panel_unit text;
  v_pro boolean;
  v_payment text;
  review_label text;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  select * into season from public.seasons where slug = lower(btrim(coalesce(p_slug, '')));

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That season is not on the list.');
  end if;

  perform pg_advisory_xact_lock(hashtext('cp-season-bib'), hashtext(season.id::text || ':cholesterol'));

  select is_pro into v_pro from public.profiles where id = uid;
  v_payment := case
    when coalesce(v_pro, false) then null
    else public.season_setting_text('copy_payment_testing')
  end;

  select * into existing
  from public.season_entries
  where season_id = season.id
    and user_id = uid
    and condition = 'cholesterol';

  if found then
    return jsonb_build_object(
      'ok', true,
      'alreadyRegistered', true,
      'bibNumber', existing.bib_number,
      'seasonName', season.name,
      'rankable', coalesce((select rankable from public.season_scores where season_entry_id = existing.id), true),
      'needsDirectMethod', false,
      'directMessage', null,
      'reviewLabel', coalesce(public.season_setting_text('copy_draft_label'), 'DRAFT, needs review'),
      'paymentNote', v_payment
    );
  end if;

  checked := public.assess_season_baseline(p_slug, p_entry);

  if coalesce((checked ->> 'ok')::boolean, false) is not true then
    return checked;
  end if;

  if coalesce((checked ->> 'needsAcknowledgement')::boolean, false)
    and coalesce((p_entry ->> 'acknowledge_high')::boolean, false) is distinct from true then
    return checked || jsonb_build_object(
      'ok', false,
      'code', 'acknowledge_high',
      'message', 'Read the note, then continue.'
    );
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
    and condition = 'cholesterol';

  v_measured_at := public.season_lab_time((checked ->> 'measuredOn')::date);
  review_label := coalesce(checked ->> 'reviewLabel', 'DRAFT, needs review');

  if jsonb_typeof(p_entry -> 'panel') = 'array' then
    for panel_item in select value from jsonb_array_elements(p_entry -> 'panel')
    loop
      panel_metric := btrim(coalesce(panel_item ->> 'metric', ''));
      panel_raw := btrim(coalesce(panel_item ->> 'value', ''));
      panel_unit := btrim(coalesce(panel_item ->> 'unit', ''));

      if panel_raw = '' then
        continue;
      end if;

      if panel_metric not in ('ldl', 'hdl', 'triglycerides', 'total_cholesterol', 'apob') then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'That cholesterol number is not one this season can save.');
      end if;

      if panel_raw !~ '^[0-9]+(\.[0-9]{1,2})?$' then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter each cholesterol number with at most two decimal places, or leave it blank.');
      end if;

      if panel_metric = 'apob' then
        panel_unit := 'mg_dl';
      elsif panel_unit not in ('mg_dl', 'mmol_l') then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose mg/dL or mmol/L.');
      end if;

      if panel_metric = 'ldl'
        and panel_metric is distinct from v_marker
        and btrim(coalesce(p_entry ->> 'ldl_method', '')) not in ('calculated', 'direct') then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose the LDL method.');
      end if;
    end loop;
  end if;

  begin
    insert into public.readings (
      member_id, metric, value, unit, measured_at, source, ldl_method, flagged, flag_reason
    )
    values (
      uid,
      v_marker::public.metric_type,
      (checked ->> 'value')::numeric,
      (checked ->> 'unit')::public.reading_unit,
      v_measured_at,
      checked ->> 'source',
      checked ->> 'method',
      coalesce((checked ->> 'needsAcknowledgement')::boolean, false),
      case
        when coalesce((checked ->> 'needsAcknowledgement')::boolean, false) then checked ->> 'ackMessage'
        else null
      end
    )
    returning id into v_lipid_id;

    if checked ->> 'tgValue' is not null then
      insert into public.readings (
        member_id, metric, value, unit, measured_at, source, flagged, flag_reason
      )
      values (
        uid,
        'triglycerides',
        (checked ->> 'tgValue')::numeric,
        (checked ->> 'tgUnit')::public.reading_unit,
        v_measured_at,
        checked ->> 'source',
        coalesce((checked ->> 'rankable')::boolean, true) is false,
        case
          when coalesce((checked ->> 'rankable')::boolean, true) is false then checked ->> 'directMessage'
          else null
        end
      )
      returning id into v_tg_id;
    end if;

    if jsonb_typeof(p_entry -> 'panel') = 'array' then
      for panel_item in select value from jsonb_array_elements(p_entry -> 'panel')
      loop
        panel_metric := btrim(coalesce(panel_item ->> 'metric', ''));
        panel_raw := btrim(coalesce(panel_item ->> 'value', ''));
        panel_unit := btrim(coalesce(panel_item ->> 'unit', ''));

        if panel_raw = '' or panel_metric = v_marker then
          continue;
        end if;

        if panel_metric = 'triglycerides' and checked ->> 'tgValue' is not null then
          continue;
        end if;

        if panel_metric = 'apob' then
          panel_unit := 'mg_dl';
        end if;

        insert into public.readings (
          member_id, metric, value, unit, measured_at, source, ldl_method
        )
        values (
          uid,
          panel_metric::public.metric_type,
          panel_raw::numeric,
          panel_unit::public.reading_unit,
          v_measured_at,
          checked ->> 'source',
          case
            when panel_metric = 'ldl' then nullif(btrim(coalesce(p_entry ->> 'ldl_method', '')), '')
            else null
          end
        );
      end loop;
    end if;

    insert into public.season_entries (
      season_id, user_id, condition, marker, bib_number, personal_goal, starting_mission_ids, high_ldl_acknowledged_at
    )
    values (
      season.id,
      uid,
      'cholesterol',
      v_marker,
      v_bib,
      v_goal,
      v_missions,
      case when coalesce((checked ->> 'needsAcknowledgement')::boolean, false) then now() else null end
    )
    returning id into v_entry_id;

    insert into public.season_readings (season_entry_id, reading_id, role)
    values (v_entry_id, v_lipid_id, 'baseline_' || v_marker);

    if v_tg_id is not null then
      insert into public.season_readings (season_entry_id, reading_id, role)
      values (v_entry_id, v_tg_id, 'baseline_triglycerides');
    end if;

    insert into public.med_events (season_entry_id, user_id, kind)
    select v_entry_id, uid, item
    from unnest(v_meds) as item;

    insert into public.season_scores (season_entry_id, rankable, detail)
    values (
      v_entry_id,
      coalesce((checked ->> 'rankable')::boolean, true),
      jsonb_build_object(
        'draft', true,
        'review_label', review_label,
        'needs_direct_ldl', coalesce((checked ->> 'needsDirectMethod')::boolean, false),
        'ldl_method', checked ->> 'method',
        'marker', v_marker
      )
    );
  exception
    when unique_violation then
      select * into existing
      from public.season_entries
      where season_id = season.id
        and user_id = uid
        and condition = 'cholesterol';

      if found then
        return jsonb_build_object(
          'ok', true,
          'alreadyRegistered', true,
          'bibNumber', existing.bib_number,
          'seasonName', season.name,
          'rankable', true,
          'paymentNote', v_payment,
          'reviewLabel', review_label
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
    'rankable', coalesce((checked ->> 'rankable')::boolean, true),
    'needsDirectMethod', coalesce((checked ->> 'needsDirectMethod')::boolean, false),
    'directMessage', checked ->> 'directMessage',
    'reviewLabel', review_label,
    'paymentNote', v_payment,
    'panelAccepted', true
  );
end;
$fn$;


notify pgrst, 'reload schema';
