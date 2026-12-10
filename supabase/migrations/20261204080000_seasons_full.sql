-- Seasons, full workflow: 12-week seasons, blood pressure entries, ApoB entries,
-- finish readings, cohorts by starting number, season boards, drop awards,
-- season Proof points, outlier review, and timeline email notices.
--
-- Season dates (America/Los_Angeles calendar days). Each season starts on the
-- first day of a calendar quarter and runs 12 weeks (84 days):
--   registration_opens       starts_on - 28
--   ends_on                  starts_on + 83
--   ldl_finish_window_start  ends_on - 13 (the last 2 weeks of the season)
--   ldl_finish_window_end    the last day of the quarter
--   official_results_on      the first day of the next quarter
-- Winter 2027: Jan 1 to Mar 25, retest window Mar 12 to Mar 31, results Apr 1.
-- Calendar seasons that still carry the old full-quarter dates and are not final
-- are moved to the 12-week dates. Seasons with dates an admin changed are left alone.
--
-- Every new season_config number is DRAFT, needs review by the product owner.
-- Existing season_config rows are not changed. New keys use ON CONFLICT DO NOTHING.
--
-- Paste the WHOLE file into the testing project (id starts with mwxc and ends with kiyv)
-- after 20261127170000_seasons_s1.sql, 20261130190000_calendar_seasons.sql, and
-- 20261204040000_apob_readings.sql. Click Run with nothing highlighted. Safe to re-run.

do $$
begin
  if to_regclass('public.seasons') is null or to_regclass('public.season_entries') is null then
    raise exception 'Paste cp-app/supabase/migrations/20261127170000_seasons_s1.sql first, then run this file again.';
  end if;

  if to_regprocedure('public.ensure_calendar_seasons()') is null then
    raise exception 'Paste cp-app/supabase/migrations/20261130190000_calendar_seasons.sql first, then run this file again.';
  end if;

  if not exists (
    select 1
    from pg_enum
    join pg_type on pg_type.oid = pg_enum.enumtypid
    where pg_type.typname = 'metric_type'
      and pg_enum.enumlabel = 'apob'
  ) then
    raise exception 'Paste cp-app/supabase/migrations/20261204040000_apob_readings.sql first, then run this file again.';
  end if;
end $$;

-- Columns and constraints -----------------------------------------------------

alter table public.season_entries
  add column if not exists marker text,
  add column if not exists bp_red_flag_cleared_at timestamptz,
  add column if not exists bp_doctor_knows_at timestamptz,
  add column if not exists outlier_cleared_at timestamptz,
  add column if not exists outlier_cleared_by uuid references public.profiles (id);

update public.season_entries
set marker = case when condition = 'blood_pressure' then 'bp' else 'ldl' end
where marker is null;

alter table public.season_entries drop constraint if exists season_entries_marker_check;
alter table public.season_entries
  add constraint season_entries_marker_check
  check (marker is null or marker in ('ldl', 'apob', 'bp'));

comment on column public.season_entries.marker is
  'ldl or apob for a cholesterol entry, bp for a blood pressure entry. Baseline and finish use the same marker.';

alter table public.season_readings drop constraint if exists season_readings_role_check;
alter table public.season_readings
  add constraint season_readings_role_check check (
    role in (
      'baseline_ldl',
      'baseline_apob',
      'baseline_triglycerides',
      'finish_ldl',
      'finish_apob',
      'finish_triglycerides',
      'registration_systolic',
      'registration_diastolic'
    )
  );

alter table public.med_events drop constraint if exists med_events_kind_check;
alter table public.med_events
  add constraint med_events_kind_check check (
    kind in ('lipid', 'red_yeast_rice', 'glp1', 'procedure', 'bp', 'none')
  );

create table if not exists public.season_notice_sends (
  id uuid primary key default gen_random_uuid(),
  season_entry_id uuid not null references public.season_entries (id) on delete cascade,
  kind text not null,
  sent_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'season_notice_sends_key' and conrelid = 'public.season_notice_sends'::regclass
  ) then
    alter table public.season_notice_sends
      add constraint season_notice_sends_key unique (season_entry_id, kind);
  end if;
end $$;

alter table public.season_notice_sends enable row level security;
revoke all on table public.season_notice_sends from public, anon, authenticated;
grant select, insert, update, delete on table public.season_notice_sends to service_role;

comment on table public.season_notice_sends is
  'One row per timeline email sent for a season entry. Members have no policy on this table.';

-- Draft config ----------------------------------------------------------------

insert into public.season_config (key, value)
values
  (
    'apob_plausible_mg_dl',
    jsonb_build_object(
      'draft', true, 'needsReview', true, 'review_label', 'DRAFT, needs review',
      'min', 10, 'max', 400, 'unit', 'mg/dL',
      'text', 'Double-check this number.',
      'note', 'Draft plausible ApoB range. Outside the range, block.'
    )
  ),
  (
    'apob_high_mg_dl',
    jsonb_build_object(
      'draft', true, 'needsReview', true, 'review_label', 'DRAFT, needs review',
      'value', 150, 'unit', 'mg/dL',
      'text', 'Check with your doctor first.',
      'note', 'Draft acknowledgement threshold for a baseline ApoB, the ApoB partner of ldl_high_mg_dl.'
    )
  ),
  (
    'apob_finish_tiers',
    jsonb_build_object(
      'draft', true, 'needsReview', true, 'review_label', 'DRAFT, needs review',
      'unit', 'mg/dL', 'eliteUnder', 65, 'optimalUnder', 80, 'goalUnder', 100,
      'note', 'Draft ApoB finish tiers. They use the same hold orders as ldl_hold_orders. Under means strictly less than.'
    )
  ),
  (
    'cholesterol_cohorts',
    jsonb_build_object(
      'draft', true, 'needsReview', true, 'review_label', 'DRAFT, needs review',
      'bands', jsonb_build_array(
        jsonb_build_object('key', 'c1', 'label', 'Started with LDL under 130 or ApoB under 100', 'ldlUnder', 130, 'apobUnder', 100),
        jsonb_build_object('key', 'c2', 'label', 'Started with LDL 130 to 159 or ApoB 100 to 119', 'ldlUnder', 160, 'apobUnder', 120),
        jsonb_build_object('key', 'c3', 'label', 'Started with LDL 160 to 189 or ApoB 120 to 139', 'ldlUnder', 190, 'apobUnder', 140),
        jsonb_build_object('key', 'c4', 'label', 'Started with LDL 190 or higher or ApoB 140 or higher')
      ),
      'note', 'Draft cholesterol cohorts by baseline, in mg/dL. The first band whose limit is above the baseline wins. The last band has no limit.'
    )
  ),
  (
    'bp_cohorts',
    jsonb_build_object(
      'draft', true, 'needsReview', true, 'review_label', 'DRAFT, needs review',
      'bands', jsonb_build_array(
        jsonb_build_object('key', 'b1', 'label', 'Started with a top number under 130', 'systolicUnder', 130),
        jsonb_build_object('key', 'b2', 'label', 'Started with a top number of 130 to 139', 'systolicUnder', 140),
        jsonb_build_object('key', 'b3', 'label', 'Started with a top number of 140 to 159', 'systolicUnder', 160),
        jsonb_build_object('key', 'b4', 'label', 'Started with a top number of 160 or higher')
      ),
      'note', 'Draft blood pressure cohorts by baseline systolic average, in mmHg.'
    )
  ),
  (
    'bp_baseline_days',
    jsonb_build_object(
      'draft', true, 'needsReview', true, 'review_label', 'DRAFT, needs review',
      'value', 7, 'unit', 'days',
      'note', 'The BP baseline is the home average over this many days, ending the day before starts_on.'
    )
  ),
  (
    'bp_finish_days',
    jsonb_build_object(
      'draft', true, 'needsReview', true, 'review_label', 'DRAFT, needs review',
      'value', 7, 'unit', 'days',
      'note', 'The final BP is the home average over this many days, ending on ends_on.'
    )
  ),
  (
    'bp_min_reading_days',
    jsonb_build_object(
      'draft', true, 'needsReview', true, 'review_label', 'DRAFT, needs review',
      'value', 3, 'unit', 'days',
      'note', 'A BP average needs readings on at least this many different days.'
    )
  ),
  (
    'copy_bp_red_flag',
    jsonb_build_object(
      'draft', true, 'needsReview', true, 'review_label', 'DRAFT, needs review',
      'text', 'This reading is very high. Contact your doctor or urgent care today. You can join after a doctor has seen you about it.',
      'confirm', 'A doctor has seen me about this blood pressure.'
    )
  ),
  (
    'copy_bp_doctor_knows',
    jsonb_build_object(
      'draft', true, 'needsReview', true, 'review_label', 'DRAFT, needs review',
      'text', 'This reading is high. Make sure your doctor knows your home numbers before you start.',
      'confirm', 'My doctor knows about my blood pressure.'
    )
  ),
  (
    'drop_awards',
    jsonb_build_object(
      'draft', true, 'needsReview', true, 'review_label', 'DRAFT, needs review',
      'value', true,
      'note', 'Biggest cholesterol drop and biggest BP drop, by percent drop from baseline, among placed entries. The board shows percents, never another member''s numbers.'
    )
  )
on conflict (key) do nothing;

update public.season_config
set value = value || jsonb_build_object('text', 'Opens after clinical review')
where key = 'copy_bp_later'
  and value ->> 'text' = 'Coming after clinical review';

-- Small helpers ---------------------------------------------------------------

create or replace function public.season_today()
returns date
language sql
stable
set search_path = public
as $fn$
  select (timezone('America/Los_Angeles', now()))::date
$fn$;

create or replace function public.season_day_text(p_day date)
returns text
language sql
immutable
set search_path = public
as $fn$
  select to_char(p_day, 'FMMonth FMDD, YYYY')
$fn$;

create or replace function public.season_lab_time(p_day date)
returns timestamptz
language sql
stable
set search_path = public
as $fn$
  select least(((p_day::timestamp + interval '12 hours') at time zone 'America/Los_Angeles'), now())
$fn$;

-- 12-week calendar seasons ----------------------------------------------------

create or replace function public.ensure_calendar_seasons()
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  today date := public.season_today();
  current_start date := date_trunc('quarter', today::timestamp)::date;
  next_start date := (current_start + interval '3 months')::date;
  following_start date := (next_start + interval '3 months')::date;
  starts date[] := array[current_start, next_start];
  start_on date;
  season_year integer;
  season_word text;
  v_ends date;
  v_quarter_end date;
begin
  if (following_start - 28) <= (today + 28) then
    starts := starts || following_start;
  end if;

  foreach start_on in array starts
  loop
    season_year := extract(year from start_on)::integer;
    season_word := case extract(month from start_on)::integer
      when 1 then 'Winter'
      when 4 then 'Spring'
      when 7 then 'Summer'
      when 10 then 'Fall'
      else null
    end;

    if season_word is null then
      continue;
    end if;

    v_ends := start_on + 83;
    v_quarter_end := (start_on + interval '3 months' - interval '1 day')::date;

    insert into public.seasons (
      slug,
      name,
      registration_opens,
      starts_on,
      ends_on,
      ldl_finish_window_start,
      ldl_finish_window_end,
      official_results_on
    )
    values (
      lower(season_word) || '-' || season_year::text,
      season_word || ' ' || season_year::text,
      start_on - 28,
      start_on,
      v_ends,
      v_ends - 13,
      v_quarter_end,
      v_quarter_end + 1
    )
    on conflict (slug) do nothing;
  end loop;

  return jsonb_build_object('ok', true);
end;
$fn$;

comment on function public.ensure_calendar_seasons() is
  'Inserts the current and next 12-week calendar seasons when those slugs are missing. Does not update saved seasons.';

update public.seasons
set
  ends_on = starts_on + 83,
  ldl_finish_window_start = starts_on + 70,
  ldl_finish_window_end = (starts_on + interval '3 months' - interval '1 day')::date,
  official_results_on = (starts_on + interval '3 months')::date
where slug ~ '^(winter|spring|summer|fall)-[0-9]{4}$'
  and extract(day from starts_on) = 1
  and extract(month from starts_on)::integer in (1, 4, 7, 10)
  and ends_on = (starts_on + interval '3 months' - interval '1 day')::date
  and ldl_finish_window_start = ends_on - 13
  and ldl_finish_window_end = ends_on + 14
  and official_results_on = ends_on + 15
  and official_results_on > public.season_today();

comment on table public.seasons is
  '12-week calendar seasons, plus any season added by hand. A re-run of the calendar seed does not rewrite saved dates.';

-- Entry protection ------------------------------------------------------------

create or replace function public.protect_season_entry()
returns trigger
language plpgsql
set search_path = public
as $fn$
begin
  if tg_op = 'UPDATE' then
    new.id := old.id;
    new.season_id := old.season_id;
    new.user_id := old.user_id;
    new.condition := old.condition;
    new.bib_number := old.bib_number;
    new.starting_mission_ids := old.starting_mission_ids;
    new.high_ldl_acknowledged_at := old.high_ldl_acknowledged_at;
    new.registered_at := old.registered_at;
    new.created_at := old.created_at;
    new.marker := old.marker;
    new.bp_red_flag_cleared_at := old.bp_red_flag_cleared_at;
    new.bp_doctor_knows_at := old.bp_doctor_knows_at;

    if current_user = 'authenticated' then
      new.outlier_cleared_at := old.outlier_cleared_at;
      new.outlier_cleared_by := old.outlier_cleared_by;
    end if;

    if new.personal_goal is not null then
      new.personal_goal := nullif(btrim(new.personal_goal), '');
      if new.personal_goal is not null and char_length(new.personal_goal) > 280 then
        raise exception 'Personal goal is too long.';
      end if;
    end if;
  end if;

  return new;
end;
$fn$;

-- Registration gate, shared by both conditions --------------------------------

create or replace function public.season_registration_gate(p_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $fn$
declare
  uid uuid := auth.uid();
  season public.seasons%rowtype;
  dob date;
  minimum_age numeric;
  review_label text := coalesce(public.season_setting_text('copy_draft_label'), 'DRAFT, needs review');
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  select * into season from public.seasons where slug = lower(btrim(coalesce(p_slug, '')));

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That season is not on the list.');
  end if;

  if public.season_phase_on(
    season.registration_opens,
    season.starts_on,
    season.ends_on,
    season.official_results_on
  )::text is distinct from 'registration' then
    return jsonb_build_object(
      'ok', false,
      'code', 'closed',
      'message', coalesce(
        public.season_setting_text('copy_registration_closed'),
        'Registration closed when this season started.'
      )
    );
  end if;

  select date_of_birth into dob from public.profiles where id = uid;

  if dob is null then
    return jsonb_build_object(
      'ok', false,
      'code', 'age_unknown',
      'message', 'Enter your date of birth. Collective Proof is for adults 18 and older.'
    );
  end if;

  minimum_age := public.season_setting_number('minimum_age_years');

  if minimum_age is null or minimum_age <> trunc(minimum_age) or minimum_age < 1 or minimum_age > 120 then
    return jsonb_build_object(
      'ok', false,
      'code', 'not_configured',
      'message', 'The age rule is not configured yet.',
      'reviewLabel', review_label
    );
  end if;

  if dob > (current_date - make_interval(years => minimum_age::integer))::date then
    return jsonb_build_object(
      'ok', false,
      'code', 'age',
      'message', coalesce(public.season_setting_text('copy_age_block'), 'You must be 18 or older to join.'),
      'reviewLabel', review_label
    );
  end if;

  return jsonb_build_object('ok', true, 'seasonId', season.id, 'reviewLabel', review_label);
end;
$fn$;

create or replace function public.season_pick_meds(p_entry jsonb)
returns text[]
language plpgsql
immutable
set search_path = public
as $fn$
declare
  v_meds text[];
begin
  if jsonb_typeof(p_entry -> 'meds') is distinct from 'array'
    or exists (
      select 1
      from jsonb_array_elements_text(p_entry -> 'meds') as requested(item)
      where item not in ('lipid', 'red_yeast_rice', 'glp1', 'procedure', 'bp', 'none')
    ) then
    return null;
  end if;

  select coalesce(array_agg(distinct item), '{}'::text[])
  into v_meds
  from jsonb_array_elements_text(p_entry -> 'meds') as requested(item);

  if coalesce(array_length(v_meds, 1), 0) = 0 then
    return null;
  end if;

  if 'none' = any (v_meds) and array_length(v_meds, 1) > 1 then
    return null;
  end if;

  return v_meds;
end;
$fn$;

create or replace function public.season_pick_missions(p_entry jsonb, p_uid uuid)
returns uuid[]
language plpgsql
stable
security definer
set search_path = public
as $fn$
declare
  v_missions uuid[] := '{}'::uuid[];
begin
  if jsonb_typeof(p_entry -> 'mission_ids') is distinct from 'array' then
    return v_missions;
  end if;

  begin
    select coalesce(array_agg(distinct missions.id), '{}'::uuid[])
    into v_missions
    from (
      select requested.id::uuid as id
      from jsonb_array_elements_text(p_entry -> 'mission_ids') as requested(id)
      limit 24
    ) as picked
    join public.missions on missions.id = picked.id
    where missions.status in ('live', 'unlisted')
      or exists (
        select 1
        from public.enrollments
        where enrollments.member_id = p_uid
          and enrollments.mission_id = missions.id
      );
  exception
    when invalid_text_representation then
      v_missions := '{}'::uuid[];
  end;

  return coalesce(v_missions, '{}'::uuid[]);
end;
$fn$;

-- Cholesterol value check, shared by baseline and finish ----------------------

create or replace function public.season_lipid_check(
  p_marker text,
  p_entry jsonb,
  p_window_start date,
  p_window_end date
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $fn$
declare
  v_label text := case p_marker when 'apob' then 'ApoB' else 'LDL' end;
  raw text;
  v_value numeric;
  v_unit text;
  measured date;
  v_source text;
  v_method text;
  factor numeric;
  mg numeric;
  range_min numeric;
  range_max numeric;
  range_text text;
  high_line numeric;
  high_text text;
  tg_raw text;
  tg_value numeric;
  tg_unit text;
  tg_mg numeric;
  tg_factor numeric;
  tg_line numeric;
  assessment jsonb;
  needs_ack boolean := false;
  needs_direct boolean := false;
  rankable boolean := true;
  review_label text := coalesce(public.season_setting_text('copy_draft_label'), 'DRAFT, needs review');
begin
  if p_marker is null or p_marker not in ('ldl', 'apob') then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose LDL or ApoB.');
  end if;

  if jsonb_typeof(p_entry) is distinct from 'object' then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', format('Enter the %s value.', v_label));
  end if;

  raw := btrim(coalesce(p_entry ->> 'value', p_entry ->> 'ldl_value', ''));

  if raw !~ '^[0-9]+(\.[0-9]{1,2})?$' then
    return jsonb_build_object(
      'ok', false, 'code', 'invalid',
      'message', format('Enter an %s value with at most two decimal places.', v_label)
    );
  end if;

  v_value := raw::numeric;
  v_unit := btrim(coalesce(p_entry ->> 'unit', p_entry ->> 'ldl_unit', ''));

  if p_marker = 'apob' and v_unit <> 'mg_dl' then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'ApoB has to be in mg/dL.');
  end if;

  if v_unit not in ('mg_dl', 'mmol_l') then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose mg/dL or mmol/L.');
  end if;

  if btrim(coalesce(p_entry ->> 'measured_on', '')) !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', format('Enter the date this %s was measured.', v_label));
  end if;

  begin
    measured := (p_entry ->> 'measured_on')::date;
  exception
    when others then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', format('Enter the date this %s was measured.', v_label));
  end;

  if to_char(measured, 'YYYY-MM-DD') <> btrim(p_entry ->> 'measured_on') then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', format('Enter the date this %s was measured.', v_label));
  end if;

  if measured > public.season_today() then
    return jsonb_build_object('ok', false, 'code', 'date_window', 'message', 'A reading cannot be dated in the future.');
  end if;

  if measured < p_window_start or measured > p_window_end then
    return jsonb_build_object(
      'ok', false,
      'code', 'date_window',
      'message', format(
        'Enter a lab date from %s through %s.',
        public.season_day_text(p_window_start),
        public.season_day_text(p_window_end)
      )
    );
  end if;

  v_source := btrim(coalesce(p_entry ->> 'source', ''));

  if v_source not in ('lab', 'home', 'doctor', 'other') then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', format('Choose where this %s came from.', v_label));
  end if;

  if p_marker = 'ldl' then
    v_method := btrim(coalesce(p_entry ->> 'ldl_method', ''));
    if v_method not in ('calculated', 'direct') then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose the LDL method.');
    end if;
  else
    v_method := null;
  end if;

  if v_unit = 'mmol_l' then
    factor := public.season_setting_number('ldl_mg_dl_per_mmol');
    if factor is null or factor <= 0 then
      return jsonb_build_object(
        'ok', false, 'code', 'not_configured',
        'message', 'The LDL unit conversion is not configured yet.',
        'reviewLabel', review_label
      );
    end if;
    mg := v_value * factor;
  else
    mg := v_value;
  end if;

  range_min := public.season_setting_number(case p_marker when 'apob' then 'apob_plausible_mg_dl' else 'ldl_plausible_mg_dl' end, 'min');
  range_max := public.season_setting_number(case p_marker when 'apob' then 'apob_plausible_mg_dl' else 'ldl_plausible_mg_dl' end, 'max');
  range_text := coalesce(
    public.season_setting_text(case p_marker when 'apob' then 'apob_plausible_mg_dl' else 'ldl_plausible_mg_dl' end),
    'Double-check this number.'
  );

  if range_min is null or range_max is null or range_min >= range_max then
    return jsonb_build_object(
      'ok', false, 'code', 'not_configured',
      'message', format('The %s range is not configured yet.', v_label),
      'reviewLabel', review_label
    );
  end if;

  assessment := public.assess_reading(p_marker, v_value, v_unit);

  if coalesce((assessment ->> 'impossible')::boolean, false) or mg < range_min or mg > range_max then
    return jsonb_build_object('ok', false, 'code', 'ldl_range', 'message', range_text, 'reviewLabel', review_label);
  end if;

  high_line := public.season_setting_number(case p_marker when 'apob' then 'apob_high_mg_dl' else 'ldl_high_mg_dl' end);
  high_text := public.season_setting_text(case p_marker when 'apob' then 'apob_high_mg_dl' else 'ldl_high_mg_dl' end);

  if high_line is not null and mg >= high_line then
    needs_ack := true;
  end if;

  tg_raw := btrim(coalesce(p_entry ->> 'tg_value', ''));

  if tg_raw <> '' then
    if tg_raw !~ '^[0-9]+(\.[0-9]{1,2})?$' then
      return jsonb_build_object(
        'ok', false, 'code', 'invalid',
        'message', 'Enter triglycerides with at most two decimal places, or leave them blank.'
      );
    end if;

    tg_value := tg_raw::numeric;
    tg_unit := btrim(coalesce(p_entry ->> 'tg_unit', ''));

    if tg_unit not in ('mg_dl', 'mmol_l') then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose mg/dL or mmol/L for triglycerides.');
    end if;

    assessment := public.assess_reading('triglycerides', tg_value, tg_unit);

    if coalesce((assessment ->> 'impossible')::boolean, false) then
      return jsonb_build_object('ok', false, 'code', 'tg_range', 'message', range_text, 'reviewLabel', review_label);
    end if;

    if tg_unit = 'mmol_l' then
      tg_factor := public.season_setting_number('triglycerides_mg_dl_per_mmol');
      if tg_factor is null or tg_factor <= 0 then
        return jsonb_build_object(
          'ok', false, 'code', 'not_configured',
          'message', 'The triglyceride unit conversion is not configured yet.',
          'reviewLabel', review_label
        );
      end if;
      tg_mg := tg_value * tg_factor;
    else
      tg_mg := tg_value;
    end if;

    tg_line := public.season_setting_number('triglycerides_direct_ldl_mg_dl');

    if p_marker = 'ldl' and tg_line is not null and tg_mg >= tg_line then
      needs_direct := true;
      if v_method <> 'direct' then
        rankable := false;
      end if;
    end if;
  end if;

  return jsonb_build_object(
    'ok', true,
    'marker', p_marker,
    'value', v_value,
    'unit', v_unit,
    'mg', mg,
    'measuredOn', to_char(measured, 'YYYY-MM-DD'),
    'source', v_source,
    'method', v_method,
    'tgValue', tg_value,
    'tgUnit', tg_unit,
    'needsAcknowledgement', needs_ack,
    'needsDirectMethod', needs_direct,
    'rankable', rankable,
    'ackMessage', case when needs_ack then coalesce(high_text, review_label) else null end,
    'directMessage', case
      when needs_direct then coalesce(public.season_setting_text('triglycerides_direct_ldl_mg_dl'), review_label)
      else null
    end,
    'reviewLabel', review_label
  );
end;
$fn$;

-- Cholesterol registration (LDL or ApoB) --------------------------------------

create or replace function public.assess_season_baseline(p_slug text, p_entry jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $fn$
declare
  gate jsonb;
  season public.seasons%rowtype;
  baseline_days numeric;
  review_label text := coalesce(public.season_setting_text('copy_draft_label'), 'DRAFT, needs review');
begin
  gate := public.season_registration_gate(p_slug);

  if coalesce((gate ->> 'ok')::boolean, false) is not true then
    return gate;
  end if;

  select * into season from public.seasons where id = (gate ->> 'seasonId')::uuid;
  baseline_days := public.season_setting_number('ldl_baseline_days');

  if baseline_days is null or baseline_days <> trunc(baseline_days) or baseline_days < 1 or baseline_days > 365 then
    return jsonb_build_object(
      'ok', false, 'code', 'not_configured',
      'message', 'The baseline window is not configured yet.',
      'reviewLabel', review_label
    );
  end if;

  return public.season_lipid_check(
    coalesce(nullif(btrim(p_entry ->> 'marker'), ''), 'ldl'),
    p_entry,
    season.starts_on - baseline_days::integer,
    season.starts_on - 1
  );
end;
$fn$;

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
    'paymentNote', v_payment
  );
end;
$fn$;

-- Blood pressure registration -------------------------------------------------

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
begin
  gate := public.season_registration_gate(p_slug);

  if coalesce((gate ->> 'ok')::boolean, false) is not true then
    return gate;
  end if;

  select * into season from public.seasons where id = (gate ->> 'seasonId')::uuid;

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

  if red_sys is null or red_dia is null or ack_sys is null or ack_dia is null then
    return jsonb_build_object(
      'ok', false, 'code', 'not_configured',
      'message', 'The blood pressure safety check is not configured yet.',
      'reviewLabel', review_label
    );
  end if;

  red_flag := v_sys >= red_sys or v_dia >= red_dia;
  doctor_knows := not red_flag and (v_sys >= ack_sys or v_dia >= ack_dia);

  return jsonb_build_object(
    'ok', true,
    'needsRedFlag', red_flag,
    'needsDoctorKnows', doctor_knows,
    'redFlagMessage', case when red_flag then public.season_setting_text('copy_bp_red_flag') else null end,
    'redFlagConfirm', case when red_flag then public.season_setting_text('copy_bp_red_flag', 'confirm') else null end,
    'doctorKnowsMessage', case when doctor_knows then public.season_setting_text('copy_bp_doctor_knows') else null end,
    'doctorKnowsConfirm', case when doctor_knows then public.season_setting_text('copy_bp_doctor_knows', 'confirm') else null end,
    'baselineStart', to_char(season.starts_on - base_days, 'YYYY-MM-DD'),
    'baselineEnd', to_char(season.starts_on - 1, 'YYYY-MM-DD'),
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
  v_now timestamptz := now();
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
    values (v_entry_id, v_sys_id, 'registration_systolic'), (v_entry_id, v_dia_id, 'registration_diastolic');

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
    'reviewLabel', review_label,
    'paymentNote', v_payment
  );
end;
$fn$;

-- Finish reading for a cholesterol entry --------------------------------------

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
    'message', 'Your finish reading is saved.'
  );
end;
$fn$;

-- Results ---------------------------------------------------------------------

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

comment on function public.season_entry_results(uuid, date) is
  'Per-entry season results. Rank is finish tier (hold order) first, then percent drop. Not granted to members; season_board and staff functions wrap it.';

-- Season Proof points: the Proof Board formula, limited to the season dates ---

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
      and (systolic.measured_at at time zone 'America/Los_Angeles')::date between p_from and p_to
    order by systolic.member_id, systolic.measured_at desc
  ),
  ldl_row as (
    select distinct on (readings.member_id)
      readings.member_id,
      case when readings.unit = 'mmol_l' then readings.value * 38.67 else readings.value end as mg
    from public.readings
    where readings.metric = 'ldl'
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

-- Season board ----------------------------------------------------------------

create or replace function public.season_board(p_slug text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  uid uuid := auth.uid();
  season public.seasons%rowtype;
  today date := public.season_today();
  participant boolean;
  admin boolean := public.is_admin();
  visibility text := coalesce(public.season_setting_text('leaderboard_visibility', 'value'), 'participants');
  min_div integer := coalesce(public.season_setting_number('min_division_size'), 10)::integer;
  base_days integer := coalesce(public.season_setting_number('bp_baseline_days'), 7)::integer;
  fin_days integer := coalesce(public.season_setting_number('bp_finish_days'), 7)::integer;
  min_days integer := coalesce(public.season_setting_number('bp_min_reading_days'), 3)::integer;
  awards boolean := coalesce((select (value ->> 'value')::boolean from public.season_config where key = 'drop_awards'), true);
  can_view boolean;
  mine jsonb;
  boards jsonb;
  points jsonb;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  select * into season from public.seasons where slug = lower(btrim(coalesce(p_slug, '')));

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That season is not on the list.');
  end if;

  participant := exists (
    select 1 from public.season_entries where season_id = season.id and user_id = uid
  );
  can_view := participant or admin or visibility <> 'participants';

  if participant and not exists (
    select 1
    from public.leaderboard_visits
    where season_id = season.id
      and user_id = uid
      and (visited_at at time zone 'America/Los_Angeles')::date = today
  ) then
    insert into public.leaderboard_visits (season_id, user_id) values (season.id, uid);
  end if;

  create temporary table if not exists pg_temp.season_board_rows on commit drop as
  select * from public.season_entry_results(season.id, today) limit 0;
  delete from pg_temp.season_board_rows where true;
  insert into pg_temp.season_board_rows
  select * from public.season_entry_results(season.id, today);

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'entryId', r.entry_id,
      'condition', r.condition,
      'marker', r.marker,
      'bibNumber', r.bib_number,
      'baseline', r.baseline,
      'baselineDiastolic', r.baseline_diastolic,
      'baselineDays', r.baseline_days,
      'latest', r.latest,
      'latestDiastolic', r.latest_diastolic,
      'latestDays', r.latest_days,
      'latestOn', r.latest_on,
      'official', r.official,
      'linkedFinish', r.linked_finish,
      'dropAbs', r.drop_abs,
      'dropPct', r.drop_pct,
      'tierLabel', r.tier_label,
      'status', r.status,
      'cohortKey', r.cohort_key,
      'cohortLabel', r.cohort_label,
      'rank', r.overall_rank,
      'cohortRank', r.cohort_rank,
      'placedCount', (
        select count(*) from pg_temp.season_board_rows x
        where x.condition = r.condition and x.status = 'placed'
      ),
      'cohortSize', (
        select count(*) from pg_temp.season_board_rows x
        where x.condition = r.condition and x.cohort_key = r.cohort_key
      )
    )
    order by r.condition
  ), '[]'::jsonb)
  into mine
  from pg_temp.season_board_rows r
  where r.user_id = uid;

  if can_view then
    select coalesce(jsonb_agg(board order by board ->> 'condition'), '[]'::jsonb)
    into boards
    from (
      select jsonb_build_object(
        'condition', c.condition,
        'entrants', (select count(*) from pg_temp.season_board_rows x where x.condition = c.condition),
        'placed', (select count(*) from pg_temp.season_board_rows x where x.condition = c.condition and x.status = 'placed'),
        'rows', coalesce((
          select jsonb_agg(
            jsonb_build_object(
              'rank', x.overall_rank,
              'cohortRank', x.cohort_rank,
              'username', x.username,
              'bibNumber', x.bib_number,
              'tierLabel', x.tier_label,
              'dropPct', x.drop_pct,
              'cohortKey', x.cohort_key,
              'official', x.official,
              'isMe', x.user_id = uid
            )
            order by x.overall_rank, x.username
          )
          from pg_temp.season_board_rows x
          where x.condition = c.condition and x.status = 'placed'
        ), '[]'::jsonb),
        'cohorts', coalesce((
          select jsonb_agg(
            jsonb_build_object(
              'key', band.item ->> 'key',
              'label', band.item ->> 'label',
              'size', (
                select count(*) from pg_temp.season_board_rows x
                where x.condition = c.condition and x.cohort_key = band.item ->> 'key'
              ),
              'shown', (
                select count(*) from pg_temp.season_board_rows x
                where x.condition = c.condition and x.cohort_key = band.item ->> 'key'
              ) >= min_div
            )
            order by band.n
          )
          from public.season_config cfg
          cross join lateral jsonb_array_elements(cfg.value -> 'bands') with ordinality as band(item, n)
          where cfg.key = case c.condition when 'blood_pressure' then 'bp_cohorts' else 'cholesterol_cohorts' end
        ), '[]'::jsonb),
        'award', case when awards then (
          select jsonb_build_object(
            'username', x.username,
            'bibNumber', x.bib_number,
            'dropPct', x.drop_pct,
            'official', x.official,
            'isMe', x.user_id = uid
          )
          from pg_temp.season_board_rows x
          where x.condition = c.condition and x.status = 'placed' and x.drop_pct > 0
          order by x.drop_pct desc, x.registered_at
          limit 1
        ) end,
        'cohortAwards', case when awards then coalesce((
          select jsonb_agg(top order by top ->> 'cohortKey')
          from (
            select distinct on (x.cohort_key)
              jsonb_build_object(
                'cohortKey', x.cohort_key,
                'username', x.username,
                'bibNumber', x.bib_number,
                'dropPct', x.drop_pct,
                'official', x.official,
                'isMe', x.user_id = uid
              ) as top
            from pg_temp.season_board_rows x
            where x.condition = c.condition
              and x.status = 'placed'
              and x.drop_pct > 0
              and (
                select count(*) from pg_temp.season_board_rows y
                where y.condition = c.condition and y.cohort_key = x.cohort_key
              ) >= min_div
            order by x.cohort_key, x.drop_pct desc, x.registered_at
          ) tops
        ), '[]'::jsonb) else '[]'::jsonb end
      ) as board
      from (
        select distinct x.condition from pg_temp.season_board_rows x
      ) c
    ) boards_rows;

    select coalesce(jsonb_agg(
      jsonb_build_object(
        'username', p.username,
        'score', p.score,
        'isMe', p.member_id = uid,
        'cholesterolCohort', p.chol_cohort,
        'bpCohort', p.bp_cohort
      )
      order by p.score desc, p.username
    ), '[]'::jsonb)
    into points
    from (
      select
        people.user_id as member_id,
        people.username,
        coalesce(scores.score, 0) as score,
        max(people.cohort_key) filter (where people.condition = 'cholesterol') as chol_cohort,
        max(people.cohort_key) filter (where people.condition = 'blood_pressure') as bp_cohort
      from pg_temp.season_board_rows people
      left join public.season_proof_points(season.starts_on, least(today, season.ends_on)) scores
        on scores.member_id = people.user_id
      group by people.user_id, people.username, scores.score
    ) p;
  end if;

  return jsonb_build_object(
    'ok', true,
    'participant', participant,
    'canView', can_view,
    'today', to_char(today, 'YYYY-MM-DD'),
    'final', today >= season.official_results_on,
    'minDivisionSize', min_div,
    'bpBaselineDays', base_days,
    'bpFinishDays', fin_days,
    'bpMinDays', min_days,
    'mine', coalesce(mine, '[]'::jsonb),
    'boards', coalesce(boards, '[]'::jsonb),
    'points', coalesce(points, '[]'::jsonb)
  );
end;
$fn$;

-- Staff: outlier review -------------------------------------------------------

create or replace function public.staff_season_reviews()
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  today date := public.season_today();
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'message', 'This page is for admins.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'seasons', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'seasonId', s.id,
          'cholesterol', (select count(*) from public.season_entries e where e.season_id = s.id and e.condition = 'cholesterol'),
          'bloodPressure', (select count(*) from public.season_entries e where e.season_id = s.id and e.condition = 'blood_pressure')
        )
      )
      from public.seasons s
    ), '[]'::jsonb),
    'reviews', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'entryId', r.entry_id,
          'seasonName', s.name,
          'username', r.username,
          'bibNumber', r.bib_number,
          'marker', r.marker,
          'baseline', r.baseline,
          'latest', r.latest,
          'dropPct', r.drop_pct,
          'onMeds', exists (
            select 1 from public.med_events m
            where m.season_entry_id = r.entry_id
              and m.kind in ('lipid', 'red_yeast_rice', 'glp1', 'procedure')
          )
        )
        order by s.starts_on, r.drop_pct desc
      )
      from public.seasons s
      cross join lateral public.season_entry_results(s.id, today) r
      where today between s.starts_on and s.official_results_on + 60
        and r.status = 'outlier_review'
    ), '[]'::jsonb)
  );
end;
$fn$;

create or replace function public.staff_clear_season_outlier(p_entry_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'message', 'Only an admin can clear a review.');
  end if;

  update public.season_entries
  set outlier_cleared_at = now(),
      outlier_cleared_by = auth.uid()
  where id = p_entry_id;

  if not found then
    return jsonb_build_object('ok', false, 'message', 'That entry is not on the list.');
  end if;

  return jsonb_build_object('ok', true);
end;
$fn$;

-- Timeline email notices (service role only) ----------------------------------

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

-- Grants ----------------------------------------------------------------------

revoke all on function public.season_today() from public, anon;
revoke all on function public.season_day_text(date) from public, anon;
revoke all on function public.season_lab_time(date) from public, anon, authenticated;
revoke all on function public.season_registration_gate(text) from public, anon, authenticated;
revoke all on function public.season_pick_meds(jsonb) from public, anon, authenticated;
revoke all on function public.season_pick_missions(jsonb, uuid) from public, anon, authenticated;
revoke all on function public.season_lipid_check(text, jsonb, date, date) from public, anon, authenticated;
revoke all on function public.assess_season_baseline(text, jsonb) from public, anon, authenticated;
revoke all on function public.register_cholesterol_season(text, jsonb) from public, anon, authenticated;
revoke all on function public.assess_season_bp(text, jsonb) from public, anon, authenticated;
revoke all on function public.register_bp_season(text, jsonb) from public, anon, authenticated;
revoke all on function public.submit_season_finish(text, jsonb) from public, anon, authenticated;
revoke all on function public.season_entry_results(uuid, date) from public, anon, authenticated;
revoke all on function public.season_proof_points(date, date) from public, anon, authenticated;
revoke all on function public.season_board(text) from public, anon, authenticated;
revoke all on function public.staff_season_reviews() from public, anon, authenticated;
revoke all on function public.staff_clear_season_outlier(uuid) from public, anon, authenticated;
revoke all on function public.due_season_notices(date) from public, anon, authenticated;
revoke all on function public.record_season_notice(uuid, text) from public, anon, authenticated;
revoke all on function public.ensure_calendar_seasons() from public, anon, authenticated;

grant execute on function public.season_today() to authenticated, service_role;
grant execute on function public.season_day_text(date) to authenticated, service_role;
grant execute on function public.assess_season_baseline(text, jsonb) to authenticated, service_role;
grant execute on function public.register_cholesterol_season(text, jsonb) to authenticated, service_role;
grant execute on function public.assess_season_bp(text, jsonb) to authenticated, service_role;
grant execute on function public.register_bp_season(text, jsonb) to authenticated, service_role;
grant execute on function public.submit_season_finish(text, jsonb) to authenticated, service_role;
grant execute on function public.season_board(text) to authenticated, service_role;
grant execute on function public.staff_season_reviews() to authenticated, service_role;
grant execute on function public.staff_clear_season_outlier(uuid) to authenticated, service_role;
grant execute on function public.ensure_calendar_seasons() to authenticated, service_role;
grant execute on function public.due_season_notices(date) to service_role;
grant execute on function public.record_season_notice(uuid, text) to service_role;
grant execute on function public.season_entry_results(uuid, date) to service_role;
grant execute on function public.season_proof_points(date, date) to service_role;

select public.ensure_calendar_seasons();

notify pgrst, 'reload schema';
