-- Finish labs save the whole cholesterol panel on one date.
-- The season still ranks on the LDL or ApoB chosen at sign-up.
-- HDL, total cholesterol, and the other marker stay on the member's log and dashboard.
-- Safe to re-run.

create or replace function public.submit_season_finish(p_slug text, p_entry jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  uid uuid := auth.uid();
  season public.seasons%rowtype;
  entry public.season_entries%rowtype;
  checked jsonb;
  today date := public.season_today();
  v_marker text;
  v_lipid_id uuid;
  v_tg_id uuid;
  v_measured_at timestamptz;
  panel_item jsonb;
  panel_metric text;
  panel_raw text;
  panel_unit text;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  select * into season from public.seasons where slug = lower(btrim(coalesce(p_slug, '')));

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That season is not on the list.');
  end if;

  select * into entry
  from public.season_entries
  where season_id = season.id
    and user_id = uid
    and condition = 'cholesterol';

  if not found then
    return jsonb_build_object('ok', false, 'code', 'not_entered', 'message', 'You do not have a cholesterol entry in this season.');
  end if;

  if today < season.ldl_finish_window_start then
    return jsonb_build_object(
      'ok', false, 'code', 'too_early',
      'message', format('The retest window opens %s.', public.season_day_text(season.ldl_finish_window_start))
    );
  end if;

  if today > season.ldl_finish_window_end then
    return jsonb_build_object(
      'ok', false, 'code', 'closed',
      'message', format('The retest window closed %s.', public.season_day_text(season.ldl_finish_window_end))
    );
  end if;

  v_marker := coalesce(entry.marker, 'ldl');
  checked := public.season_lipid_check(v_marker, p_entry, season.ldl_finish_window_start, season.ldl_finish_window_end);

  if coalesce((checked ->> 'ok')::boolean, false) is not true then
    return checked;
  end if;

  v_measured_at := public.season_lab_time((checked ->> 'measuredOn')::date);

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
    insert into public.readings (member_id, metric, value, unit, measured_at, source, ldl_method)
    values (
      uid,
      v_marker::public.metric_type,
      (checked ->> 'value')::numeric,
      (checked ->> 'unit')::public.reading_unit,
      v_measured_at,
      checked ->> 'source',
      checked ->> 'method'
    )
    returning id into v_lipid_id;

    if checked ->> 'tgValue' is not null then
      insert into public.readings (member_id, metric, value, unit, measured_at, source)
      values (
        uid,
        'triglycerides',
        (checked ->> 'tgValue')::numeric,
        (checked ->> 'tgUnit')::public.reading_unit,
        v_measured_at,
        checked ->> 'source'
      )
      returning id into v_tg_id;
    end if;

    delete from public.season_readings
    where season_entry_id = entry.id
      and role in ('finish_ldl', 'finish_apob', 'finish_triglycerides');

    insert into public.season_readings (season_entry_id, reading_id, role)
    values (entry.id, v_lipid_id, 'finish_' || v_marker);

    if v_tg_id is not null then
      insert into public.season_readings (season_entry_id, reading_id, role)
      values (entry.id, v_tg_id, 'finish_triglycerides');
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
  exception
    when others then
      return jsonb_build_object('ok', false, 'code', 'reading_rejected', 'message', sqlerrm);
  end;

  return jsonb_build_object(
    'ok', true,
    'marker', v_marker,
    'needsDirectMethod', coalesce((checked ->> 'needsDirectMethod')::boolean, false),
    'directMessage', case
      when coalesce((checked ->> 'needsDirectMethod')::boolean, false)
        then 'Triglycerides at this level mean the starting and finish LDL both need the direct method to be ranked.'
      else null
    end,
    'message', 'Your finish reading is saved.',
    'panelAccepted', true
  );
end;
$fn$;


notify pgrst, 'reload schema';
