-- Seasons, phase S1. Tables, draft season_config, and cholesterol registration.
-- No score function, no leaderboard, no medals, no email, and no blood pressure flow.
-- Does not alter ratings or score_for_mission.
-- season_config numbers are draft product defaults (needsReview). They are not approved medicine.
--
-- Paste the WHOLE file into the testing project (id starts with mwxc and ends with kiyv).
-- If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens.
-- Click Run with nothing highlighted. Safe to re-run.

do $$
begin
  create type public.season_phase as enum (
    'upcoming',
    'registration',
    'active',
    'finishing',
    'final'
  );
exception
  when duplicate_object then null;
end $$;

alter table public.readings
  add column if not exists source text,
  add column if not exists ldl_method text,
  add column if not exists flagged boolean,
  add column if not exists flag_reason text;

alter table public.readings drop constraint if exists readings_source_check;
alter table public.readings
  add constraint readings_source_check
  check (source is null or source in ('lab', 'home', 'doctor', 'other'));

alter table public.readings drop constraint if exists readings_ldl_method_check;
alter table public.readings
  add constraint readings_ldl_method_check
  check (ldl_method is null or ldl_method in ('calculated', 'direct'));

alter table public.readings drop constraint if exists readings_flag_reason_length;
alter table public.readings
  add constraint readings_flag_reason_length
  check (flag_reason is null or char_length(flag_reason) <= 500);

comment on column public.readings.source is
  'Where a season baseline came from. Null on older readings.';
comment on column public.readings.ldl_method is
  'calculated or direct. Null unless this row is an LDL used for a season.';
comment on column public.readings.flagged is
  'Private marker for a draft safety check. Null on readings that were not part of that check.';
comment on column public.readings.flag_reason is
  'Draft safety sentence for the member who entered the reading. Not a public field.';

create table if not exists public.seasons (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  name text not null,
  registration_opens date not null,
  starts_on date not null,
  ends_on date not null,
  ldl_finish_window_start date not null,
  ldl_finish_window_end date not null,
  official_results_on date not null,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.season_entries (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null references public.seasons (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  condition public.focus_condition not null,
  bib_number integer not null,
  personal_goal text,
  starting_mission_ids uuid[] not null default '{}',
  high_ldl_acknowledged_at timestamptz,
  registered_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.season_readings (
  id uuid primary key default gen_random_uuid(),
  season_entry_id uuid not null references public.season_entries (id) on delete cascade,
  reading_id uuid not null references public.readings (id) on delete cascade,
  role text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.med_events (
  id uuid primary key default gen_random_uuid(),
  season_entry_id uuid not null references public.season_entries (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.season_scores (
  id uuid primary key default gen_random_uuid(),
  season_entry_id uuid not null references public.season_entries (id) on delete cascade,
  rankable boolean not null,
  score numeric,
  tier text,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.rank_snapshots (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null references public.seasons (id) on delete cascade,
  captured_at timestamptz not null default now(),
  ranks jsonb not null default '[]'::jsonb
);

create table if not exists public.leaderboard_visits (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null references public.seasons (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  visited_at timestamptz not null default now()
);

create table if not exists public.season_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'seasons_slug_key' and conrelid = 'public.seasons'::regclass) then
    alter table public.seasons add constraint seasons_slug_key unique (slug);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'seasons_slug_shape' and conrelid = 'public.seasons'::regclass) then
    alter table public.seasons add constraint seasons_slug_shape check (slug ~ '^[a-z0-9-]{3,60}$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'seasons_name_length' and conrelid = 'public.seasons'::regclass) then
    alter table public.seasons add constraint seasons_name_length check (char_length(btrim(name)) between 1 and 80);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'seasons_end_after_start' and conrelid = 'public.seasons'::regclass) then
    alter table public.seasons add constraint seasons_end_after_start check (ends_on > starts_on);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'seasons_registration_before_start' and conrelid = 'public.seasons'::regclass) then
    alter table public.seasons add constraint seasons_registration_before_start check (registration_opens < starts_on);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'seasons_finish_order' and conrelid = 'public.seasons'::regclass) then
    alter table public.seasons add constraint seasons_finish_order check (ldl_finish_window_start <= ldl_finish_window_end);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'seasons_finish_includes_end' and conrelid = 'public.seasons'::regclass) then
    alter table public.seasons add constraint seasons_finish_includes_end check (
      ldl_finish_window_start <= ends_on and ldl_finish_window_end >= ends_on
    );
  end if;
  if not exists (select 1 from pg_constraint where conname = 'seasons_results_after_window' and conrelid = 'public.seasons'::regclass) then
    alter table public.seasons add constraint seasons_results_after_window check (official_results_on > ldl_finish_window_end);
  end if;

  if not exists (select 1 from pg_constraint where conname = 'season_entries_member_key' and conrelid = 'public.season_entries'::regclass) then
    alter table public.season_entries add constraint season_entries_member_key unique (season_id, user_id, condition);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'season_entries_bib_key' and conrelid = 'public.season_entries'::regclass) then
    alter table public.season_entries add constraint season_entries_bib_key unique (season_id, condition, bib_number);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'season_entries_bib_positive' and conrelid = 'public.season_entries'::regclass) then
    alter table public.season_entries add constraint season_entries_bib_positive check (bib_number > 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'season_entries_goal_length' and conrelid = 'public.season_entries'::regclass) then
    alter table public.season_entries add constraint season_entries_goal_length check (
      personal_goal is null or char_length(personal_goal) <= 280
    );
  end if;

  if not exists (select 1 from pg_constraint where conname = 'season_readings_role_key' and conrelid = 'public.season_readings'::regclass) then
    alter table public.season_readings add constraint season_readings_role_key unique (season_entry_id, role);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'season_readings_reading_key' and conrelid = 'public.season_readings'::regclass) then
    alter table public.season_readings add constraint season_readings_reading_key unique (reading_id);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'season_readings_role_check' and conrelid = 'public.season_readings'::regclass) then
    alter table public.season_readings add constraint season_readings_role_check check (
      role in ('baseline_ldl', 'baseline_triglycerides')
    );
  end if;

  if not exists (select 1 from pg_constraint where conname = 'med_events_kind_key' and conrelid = 'public.med_events'::regclass) then
    alter table public.med_events add constraint med_events_kind_key unique (season_entry_id, kind);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'med_events_kind_check' and conrelid = 'public.med_events'::regclass) then
    alter table public.med_events add constraint med_events_kind_check check (
      kind in ('lipid', 'red_yeast_rice', 'glp1', 'procedure', 'none')
    );
  end if;

  if not exists (select 1 from pg_constraint where conname = 'season_scores_entry_key' and conrelid = 'public.season_scores'::regclass) then
    alter table public.season_scores add constraint season_scores_entry_key unique (season_entry_id);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'season_scores_tier_length' and conrelid = 'public.season_scores'::regclass) then
    alter table public.season_scores add constraint season_scores_tier_length check (
      tier is null or char_length(tier) <= 40
    );
  end if;

  if not exists (select 1 from pg_constraint where conname = 'season_config_key_shape' and conrelid = 'public.season_config'::regclass) then
    alter table public.season_config add constraint season_config_key_shape check (key ~ '^[a-z0-9_]+$');
  end if;
end $$;

create index if not exists seasons_starts_on_idx on public.seasons (starts_on);
create index if not exists season_entries_user_idx on public.season_entries (user_id);
create index if not exists med_events_user_idx on public.med_events (user_id);

comment on table public.seasons is
  'Admin-dated seasons. Status is derived from the date columns.';
comment on table public.season_entries is
  'Private registration. Members can read only their own row. bib_number is an integer; the screen pads it.';
comment on table public.season_readings is
  'Links a season entry to rows in public.readings. Not a second readings table.';
comment on table public.med_events is
  'Private medication answers for one entry. No public policy exposes these rows.';
comment on table public.season_scores is
  'Placeholder for a later score. Phase S1 writes rankable only and does not compute a score or tier.';
comment on table public.rank_snapshots is
  'Empty until a later phase. Members have no read policy.';
comment on table public.leaderboard_visits is
  'Reserved for a later board. Phase S1 does not record visits.';
comment on table public.season_config is
  'Draft thresholds and safety sentences. Components read these instead of hard-coding clinical numbers.';

insert into public.season_config (key, value)
values
  (
    'copy_draft_label',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'text', 'DRAFT, needs review'
    )
  ),
  (
    'ldl_baseline_days',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', 42,
      'unit', 'days',
      'note', 'Baseline LDL date runs from starts_on minus this many days through the day before starts_on.'
    )
  ),
  (
    'ldl_high_mg_dl',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', 190,
      'unit', 'mg/dL',
      'text', 'Check with your doctor first.',
      'note', 'Draft acknowledgement threshold. At or above this mg/dL value, registration cannot continue until the member acknowledges the screen.'
    )
  ),
  (
    'triglycerides_direct_ldl_mg_dl',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', 400,
      'unit', 'mg/dL',
      'text', 'Triglycerides at this level mean a direct LDL method is required to be ranked later. You can still register.',
      'note', 'Draft ranking rule. At or above this line, baseline and finish LDL must both be direct or the entry cannot be ranked.'
    )
  ),
  (
    'ldl_mg_dl_per_mmol',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', 38.67,
      'note', 'Multiply LDL mmol/L by this before an mg/dL threshold check. Store the unit the member entered.'
    )
  ),
  (
    'triglycerides_mg_dl_per_mmol',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', 88.57396,
      'note', 'Existing triglyceride conversion, stored so mmol/L can be compared with the mg/dL line. Draft.'
    )
  ),
  (
    'ldl_plausible_mg_dl',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'min', 10,
      'max', 400,
      'unit', 'mg/dL',
      'text', 'Double-check this number.',
      'note', 'Draft plausible range. Compare after converting mmol/L by ldl_mg_dl_per_mmol. 10 and 400 are allowed. Outside the range, block.'
    )
  ),
  (
    'ldl_finish_tiers',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'unit', 'mg/dL',
      'eliteUnder', 55,
      'optimalUnder', 70,
      'goalUnder', 100,
      'note', 'Draft finish tiers. Stored for a later scoring phase. S1 does not assign a tier. Under means strictly less than.'
    )
  ),
  (
    'ldl_hold_orders',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'under55', 3,
      'under70', 2,
      'under100', 1,
      'note', 'Draft hold orders for the finish tiers. S1 does not score.'
    )
  ),
  (
    'outlier_no_meds_pct',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', 40,
      'unit', 'percent',
      'note', 'Draft. A no-meds LDL drop over this percent is an outlier review. Exactly this percent is not over.'
    )
  ),
  (
    'outlier_any_meds_pct',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', 70,
      'unit', 'percent',
      'note', 'Draft. An any-meds LDL drop over this percent is an outlier review. Exactly this percent is not over.'
    )
  ),
  (
    'min_division_size',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', 10,
      'note', 'Draft MIN_DIVISION_SIZE. A division smaller than this is not its own board. Not used in S1.'
    )
  ),
  (
    'abs_drop_badges',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', false,
      'note', 'Draft ABS_DROP_BADGES. False means no badge for an absolute LDL drop.'
    )
  ),
  (
    'leaderboard_visibility',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', 'participants',
      'note', 'Draft LEADERBOARD_VISIBILITY. Only participants of that season can see its board. Not used in S1.'
    )
  ),
  (
    'home_meter_splits',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', true,
      'note', 'Draft HOME_METER_SPLITS. When true, the home meter may show the suggested split weeks. Not built in S1.'
    )
  ),
  (
    'require_same_lab',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', false,
      'note', 'Draft REQUIRE_SAME_LAB. False means baseline and finish may come from different labs.'
    )
  ),
  (
    'require_accurate_ldl_under_70',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', false,
      'note', 'Draft REQUIRE_ACCURATE_LDL_UNDER_70. False means a finish under 70 does not by itself require a direct LDL method.'
    )
  ),
  (
    'pacer_min_holds',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', 2,
      'note', 'Draft PACER_MIN_HOLDS. Pacer-eligible when the hold order is at least this number. Not shown in S1.'
    )
  ),
  (
    'season_entry_price_cents',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', 2900,
      'unit', 'cents',
      'note', 'Draft SEASON_ENTRY_PRICE. 2900 cents is the placeholder single-season price. Stripe is not connected in S1.'
    )
  ),
  (
    'bp_red_flag_single',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'systolic', 180,
      'diastolic', 120,
      'unit', 'mmHg',
      'note', 'DRAFT. Any single reading at or above this systolic or this diastolic blocks the start until the member confirms they have seen a doctor. BP registration is not built in S1.'
    )
  ),
  (
    'bp_home_average_ack',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'systolic', 145,
      'diastolic', 90,
      'unit', 'mmHg',
      'note', 'DRAFT. A home average at or above this systolic or this diastolic requires the tick that the doctor knows. BP registration is not built in S1.'
    )
  ),
  (
    'bp_finish_tiers',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'unit', 'mmHg',
      'tiers', jsonb_build_array(
        jsonb_build_object('systolic', 120, 'diastolic', 80),
        jsonb_build_object('systolic', 130, 'diastolic', 80),
        jsonb_build_object('systolic', 135, 'diastolic', 85)
      ),
      'note', 'DRAFT finish lines, in the order given. No hold orders are assigned. Not used in S1.'
    )
  ),
  (
    'bp_systolic_threshold_mmhg',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', 180,
      'unit', 'mmHg',
      'note', 'Draft red-flag single-reading systolic. Same number as bp_red_flag_single.systolic. Not a home-average line and not a finish tier. BP registration is not built.'
    )
  ),
  (
    'bp_diastolic_threshold_mmhg',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', 120,
      'unit', 'mmHg',
      'note', 'Draft red-flag single-reading diastolic. Same number as bp_red_flag_single.diastolic. BP registration is not built.'
    )
  ),
  (
    'copy_bp_later',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'text', 'Coming after clinical review'
    )
  ),
  (
    'copy_payment_testing',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'text', 'A single-season entry will be a paid step later. Payment is not turned on in this testing build.'
    )
  ),
  (
    'copy_registration_closed',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'text', 'Registration closed when this season started.'
    )
  ),
  (
    'copy_age_block',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'text', 'You must be 18 or older to join.'
    )
  ),
  (
    'minimum_age_years',
    jsonb_build_object(
      'draft', true,
      'needsReview', true,
      'review_label', 'DRAFT, needs review',
      'value', 18,
      'note', 'Same age rule as the account form. Seasons are adult-only.'
    )
  )
on conflict (key) do update
set
  value = excluded.value,
  updated_at = now();

create or replace function public.season_phase_on(
  p_registration_opens date,
  p_starts_on date,
  p_ends_on date,
  p_official_results_on date,
  p_today date default current_date
)
returns public.season_phase
language sql
stable
set search_path = public
as $fn$
  select case
    when p_today < p_registration_opens then 'upcoming'
    when p_today < p_starts_on then 'registration'
    when p_today <= p_ends_on then 'active'
    when p_official_results_on is null or p_today < p_official_results_on then 'finishing'
    else 'final'
  end::public.season_phase
$fn$;

create or replace function public.assert_season_dates(
  p_registration_opens date,
  p_starts_on date,
  p_ends_on date,
  p_window_start date,
  p_window_end date,
  p_official_results_on date
)
returns void
language plpgsql
set search_path = public
as $fn$
begin
  if p_ends_on <= p_starts_on then
    raise exception 'The end date has to be after the start date.';
  end if;
  if p_registration_opens >= p_starts_on then
    raise exception 'Registration has to open before the season starts.';
  end if;
  if p_window_start > p_window_end then
    raise exception 'The LDL finish window has to end on or after it starts.';
  end if;
  if p_window_start > p_ends_on or p_window_end < p_ends_on then
    raise exception 'The LDL finish window has to include the end date.';
  end if;
  if p_official_results_on <= p_window_end then
    raise exception 'Official results have to be after the LDL finish window.';
  end if;
end;
$fn$;

create or replace function public.season_setting_text(p_key text, p_field text default 'text')
returns text
language sql
stable
security definer
set search_path = public
as $fn$
  select nullif(btrim(value ->> p_field), '')
  from public.season_config
  where key = p_key
$fn$;

create or replace function public.season_setting_number(p_key text, p_field text default 'value')
returns numeric
language plpgsql
stable
security definer
set search_path = public
as $fn$
declare
  raw text;
begin
  select nullif(btrim(value ->> p_field), '') into raw
  from public.season_config
  where key = p_key;

  if raw is null or raw !~ '^[0-9]+(\.[0-9]+)?$' then
    return null;
  end if;

  return raw::numeric;
end;
$fn$;

create or replace function public.assess_season_baseline(p_slug text, p_entry jsonb)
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
  measured_on date;
  baseline_days numeric;
  window_start date;
  window_end date;
  ldl_raw text;
  ldl_value numeric;
  ldl_unit text;
  ldl_mg numeric;
  factor numeric;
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
  source text;
  method text;
  assessment jsonb;
  review_label text := coalesce(public.season_setting_text('copy_draft_label'), 'DRAFT, needs review');
  needs_ack boolean := false;
  needs_direct boolean := false;
  rankable boolean := true;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if jsonb_typeof(p_entry) is distinct from 'object' then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the baseline LDL.');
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

  ldl_raw := btrim(coalesce(p_entry ->> 'ldl_value', ''));

  if ldl_raw !~ '^[0-9]+(\.[0-9]{1,2})?$' then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter an LDL value with at most two decimal places.');
  end if;

  ldl_value := ldl_raw::numeric;
  ldl_unit := btrim(coalesce(p_entry ->> 'ldl_unit', ''));

  if ldl_unit not in ('mg_dl', 'mmol_l') then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose mg/dL or mmol/L.');
  end if;

  if btrim(coalesce(p_entry ->> 'measured_on', '')) !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the date this LDL was measured.');
  end if;

  begin
    measured_on := (p_entry ->> 'measured_on')::date;
  exception
    when others then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the date this LDL was measured.');
  end;

  if to_char(measured_on, 'YYYY-MM-DD') <> btrim(p_entry ->> 'measured_on') then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the date this LDL was measured.');
  end if;

  baseline_days := public.season_setting_number('ldl_baseline_days');

  if baseline_days is null or baseline_days <> trunc(baseline_days) or baseline_days < 1 or baseline_days > 365 then
    return jsonb_build_object(
      'ok', false,
      'code', 'not_configured',
      'message', 'The baseline window is not configured yet.',
      'reviewLabel', review_label
    );
  end if;

  window_start := season.starts_on - baseline_days::integer;
  window_end := season.starts_on - 1;

  if measured_on > current_date then
    return jsonb_build_object('ok', false, 'code', 'date_window', 'message', 'A reading cannot be dated in the future.');
  end if;

  if measured_on < window_start or measured_on > window_end then
    return jsonb_build_object(
      'ok', false,
      'code', 'date_window',
      'message', format(
        'Enter a lab date from %s through %s.',
        to_char(window_start, 'YYYY-MM-DD'),
        to_char(window_end, 'YYYY-MM-DD')
      )
    );
  end if;

  source := btrim(coalesce(p_entry ->> 'source', ''));
  method := btrim(coalesce(p_entry ->> 'ldl_method', ''));

  if source not in ('lab', 'home', 'doctor', 'other') then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose where this LDL came from.');
  end if;

  if method not in ('calculated', 'direct') then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose the LDL method.');
  end if;

  if ldl_unit = 'mmol_l' then
    factor := public.season_setting_number('ldl_mg_dl_per_mmol');
    if factor is null or factor <= 0 then
      return jsonb_build_object(
        'ok', false,
        'code', 'not_configured',
        'message', 'The LDL unit conversion is not configured yet.',
        'reviewLabel', review_label
      );
    end if;
    ldl_mg := ldl_value * factor;
  else
    ldl_mg := ldl_value;
  end if;

  range_min := public.season_setting_number('ldl_plausible_mg_dl', 'min');
  range_max := public.season_setting_number('ldl_plausible_mg_dl', 'max');
  range_text := coalesce(public.season_setting_text('ldl_plausible_mg_dl'), 'Double-check this number.');

  if range_min is null or range_max is null or range_min >= range_max then
    return jsonb_build_object(
      'ok', false,
      'code', 'not_configured',
      'message', 'The LDL range is not configured yet.',
      'reviewLabel', review_label
    );
  end if;

  assessment := public.assess_reading('ldl', ldl_value, ldl_unit);

  if coalesce((assessment ->> 'impossible')::boolean, false)
    or ldl_mg < range_min
    or ldl_mg > range_max then
    return jsonb_build_object(
      'ok', false,
      'code', 'ldl_range',
      'message', range_text,
      'reviewLabel', review_label
    );
  end if;

  high_line := public.season_setting_number('ldl_high_mg_dl');
  high_text := public.season_setting_text('ldl_high_mg_dl');

  if high_line is not null and ldl_mg >= high_line then
    needs_ack := true;
  end if;

  tg_raw := btrim(coalesce(p_entry ->> 'tg_value', ''));

  if tg_raw <> '' then
    if tg_raw !~ '^[0-9]+(\.[0-9]{1,2})?$' then
      return jsonb_build_object(
        'ok', false,
        'code', 'invalid',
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
      return jsonb_build_object(
        'ok', false,
        'code', 'tg_range',
        'message', range_text,
        'reviewLabel', review_label
      );
    end if;

    if tg_unit = 'mmol_l' then
      tg_factor := public.season_setting_number('triglycerides_mg_dl_per_mmol');
      if tg_factor is null or tg_factor <= 0 then
        return jsonb_build_object(
          'ok', false,
          'code', 'not_configured',
          'message', 'The triglyceride unit conversion is not configured yet.',
          'reviewLabel', review_label
        );
      end if;
      tg_mg := tg_value * tg_factor;
    else
      tg_mg := tg_value;
    end if;

    tg_line := public.season_setting_number('triglycerides_direct_ldl_mg_dl');

    if tg_line is not null and tg_mg >= tg_line then
      needs_direct := true;
      if method <> 'direct' then
        rankable := false;
      end if;
    end if;
  end if;

  return jsonb_build_object(
    'ok', true,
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
  already boolean := false;
  checked jsonb;
  v_goal text;
  v_meds text[];
  v_missions uuid[];
  v_bib integer;
  v_entry_id uuid;
  v_ldl_id uuid;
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

  select * into existing
  from public.season_entries
  where season_id = season.id
    and user_id = uid
    and condition = 'cholesterol';
  already := found;

  select is_pro into v_pro from public.profiles where id = uid;
  v_payment := case
    when coalesce(v_pro, false) then null
    else public.season_setting_text('copy_payment_testing')
  end;

  if already then
    return jsonb_build_object(
      'ok', true,
      'alreadyRegistered', true,
      'bibNumber', existing.bib_number,
      'seasonName', season.name,
      'rankable', coalesce((
        select rankable from public.season_scores where season_entry_id = existing.id
      ), true),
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

  if jsonb_typeof(p_entry -> 'meds') is distinct from 'array'
    or exists (
      select 1
      from jsonb_array_elements_text(p_entry -> 'meds') as requested(item)
      where item not in ('lipid', 'red_yeast_rice', 'glp1', 'procedure', 'none')
    ) then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose a medication status.');
  end if;

  select coalesce(array_agg(distinct item), '{}'::text[])
  into v_meds
  from jsonb_array_elements_text(p_entry -> 'meds') as requested(item);

  if coalesce(array_length(v_meds, 1), 0) = 0 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose a medication status.');
  end if;

  if 'none' = any (v_meds) and array_length(v_meds, 1) > 1 then
    return jsonb_build_object(
      'ok', false,
      'code', 'invalid',
      'message', 'Choose none by itself, or choose the ones that apply.'
    );
  end if;

  v_goal := nullif(btrim(coalesce(p_entry ->> 'personal_goal', '')), '');

  if v_goal is not null and char_length(v_goal) > 280 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Personal goal is too long.');
  end if;

  v_missions := '{}'::uuid[];

  if jsonb_typeof(p_entry -> 'mission_ids') = 'array' then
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
          where enrollments.member_id = uid
            and enrollments.mission_id = missions.id
        );
    exception
      when invalid_text_representation then
        v_missions := '{}'::uuid[];
    end;
  end if;

  select coalesce(max(bib_number), 0) + 1
  into v_bib
  from public.season_entries
  where season_id = season.id
    and condition = 'cholesterol';

  v_measured_at := (btrim(p_entry ->> 'measured_on') || 'T00:00:00Z')::timestamptz;
  review_label := coalesce(checked ->> 'reviewLabel', 'DRAFT, needs review');

  begin
    insert into public.readings (
      member_id, metric, value, unit, measured_at, source, ldl_method, flagged, flag_reason
    )
    values (
      uid,
      'ldl',
      btrim(p_entry ->> 'ldl_value')::numeric,
      btrim(p_entry ->> 'ldl_unit')::public.reading_unit,
      v_measured_at,
      btrim(p_entry ->> 'source'),
      btrim(p_entry ->> 'ldl_method'),
      coalesce((checked ->> 'needsAcknowledgement')::boolean, false),
      case
        when coalesce((checked ->> 'needsAcknowledgement')::boolean, false) then checked ->> 'ackMessage'
        else null
      end
    )
    returning id into v_ldl_id;

    if btrim(coalesce(p_entry ->> 'tg_value', '')) <> '' then
      insert into public.readings (
        member_id, metric, value, unit, measured_at, source, flagged, flag_reason
      )
      values (
        uid,
        'triglycerides',
        btrim(p_entry ->> 'tg_value')::numeric,
        btrim(p_entry ->> 'tg_unit')::public.reading_unit,
        v_measured_at,
        btrim(p_entry ->> 'source'),
        coalesce((checked ->> 'needsDirectMethod')::boolean, false)
          and btrim(p_entry ->> 'ldl_method') is distinct from 'direct',
        case
          when coalesce((checked ->> 'needsDirectMethod')::boolean, false)
            and btrim(p_entry ->> 'ldl_method') is distinct from 'direct'
            then checked ->> 'directMessage'
          else null
        end
      )
      returning id into v_tg_id;
    end if;

    insert into public.season_entries (
      season_id,
      user_id,
      condition,
      bib_number,
      personal_goal,
      starting_mission_ids,
      high_ldl_acknowledged_at
    )
    values (
      season.id,
      uid,
      'cholesterol',
      v_bib,
      v_goal,
      coalesce(v_missions, '{}'::uuid[]),
      case
        when coalesce((checked ->> 'needsAcknowledgement')::boolean, false) then now()
        else null
      end
    )
    returning id into v_entry_id;

    insert into public.season_readings (season_entry_id, reading_id, role)
    values (v_entry_id, v_ldl_id, 'baseline_ldl');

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
        'ldl_method', btrim(p_entry ->> 'ldl_method')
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
      return jsonb_build_object(
        'ok', false,
        'code', 'reading_rejected',
        'message', sqlerrm,
        'reviewLabel', review_label
      );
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

create or replace function public.create_season(p_season jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  uid uuid := auth.uid();
  v_slug text;
  v_name text;
  v_reg date;
  v_start date;
  v_end date;
  v_window_start date;
  v_window_end date;
  v_results date;
  v_id uuid;
begin
  if uid is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'message', 'Only an admin can create a season.');
  end if;

  if jsonb_typeof(p_season) is distinct from 'object' then
    return jsonb_build_object('ok', false, 'message', 'Enter the season dates.');
  end if;

  v_slug := lower(btrim(coalesce(p_season ->> 'slug', '')));
  v_name := btrim(coalesce(p_season ->> 'name', ''));

  if v_slug !~ '^[a-z0-9-]{3,60}$' then
    return jsonb_build_object('ok', false, 'message', 'Use a slug of 3 to 60 lowercase letters, numbers, or hyphens.');
  end if;

  if char_length(v_name) < 1 or char_length(v_name) > 80 then
    return jsonb_build_object('ok', false, 'message', 'Enter a season name up to 80 characters.');
  end if;

  begin
    v_reg := nullif(btrim(coalesce(p_season ->> 'registration_opens', '')), '')::date;
    v_start := nullif(btrim(coalesce(p_season ->> 'starts_on', '')), '')::date;
    v_end := nullif(btrim(coalesce(p_season ->> 'ends_on', '')), '')::date;
    v_window_start := nullif(btrim(coalesce(p_season ->> 'ldl_finish_window_start', '')), '')::date;
    v_window_end := nullif(btrim(coalesce(p_season ->> 'ldl_finish_window_end', '')), '')::date;
    v_results := nullif(btrim(coalesce(p_season ->> 'official_results_on', '')), '')::date;
  exception
    when others then
      return jsonb_build_object('ok', false, 'message', 'Enter each date.');
  end;

  if v_reg is null or v_start is null or v_end is null or v_window_start is null or v_window_end is null or v_results is null then
    return jsonb_build_object('ok', false, 'message', 'Enter each date.');
  end if;

  begin
    perform public.assert_season_dates(v_reg, v_start, v_end, v_window_start, v_window_end, v_results);
  exception
    when others then
      return jsonb_build_object('ok', false, 'message', sqlerrm);
  end;

  begin
    insert into public.seasons (
      slug,
      name,
      registration_opens,
      starts_on,
      ends_on,
      ldl_finish_window_start,
      ldl_finish_window_end,
      official_results_on,
      created_by
    )
    values (
      v_slug,
      v_name,
      v_reg,
      v_start,
      v_end,
      v_window_start,
      v_window_end,
      v_results,
      uid
    )
    returning id into v_id;
  exception
    when unique_violation then
      return jsonb_build_object('ok', false, 'message', 'A season already uses that slug.');
    when others then
      return jsonb_build_object('ok', false, 'message', sqlerrm);
  end;

  return jsonb_build_object('ok', true, 'id', v_id, 'slug', v_slug);
end;
$fn$;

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

create or replace function public.enforce_season_row()
returns trigger
language plpgsql
set search_path = public
as $fn$
begin
  perform public.assert_season_dates(
    new.registration_opens,
    new.starts_on,
    new.ends_on,
    new.ldl_finish_window_start,
    new.ldl_finish_window_end,
    new.official_results_on
  );
  return new;
end;
$fn$;

drop trigger if exists seasons_touch_updated_at on public.seasons;
create trigger seasons_touch_updated_at
  before update on public.seasons
  for each row execute function public.set_updated_at();

drop trigger if exists seasons_enforce_dates on public.seasons;
create trigger seasons_enforce_dates
  before insert or update on public.seasons
  for each row execute function public.enforce_season_row();

drop trigger if exists season_entries_touch_updated_at on public.season_entries;
create trigger season_entries_touch_updated_at
  before update on public.season_entries
  for each row execute function public.set_updated_at();

drop trigger if exists season_entries_protect on public.season_entries;
create trigger season_entries_protect
  before update on public.season_entries
  for each row execute function public.protect_season_entry();

alter table public.seasons enable row level security;
alter table public.season_entries enable row level security;
alter table public.season_readings enable row level security;
alter table public.med_events enable row level security;
alter table public.season_scores enable row level security;
alter table public.rank_snapshots enable row level security;
alter table public.leaderboard_visits enable row level security;
alter table public.season_config enable row level security;

drop policy if exists seasons_select_member on public.seasons;
create policy seasons_select_member on public.seasons
  for select to authenticated
  using (auth.uid() is not null);

drop policy if exists seasons_insert_admin on public.seasons;
create policy seasons_insert_admin on public.seasons
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists seasons_update_admin on public.seasons;
create policy seasons_update_admin on public.seasons
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists season_entries_select_own on public.season_entries;
create policy season_entries_select_own on public.season_entries
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists season_entries_update_own on public.season_entries;
create policy season_entries_update_own on public.season_entries
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists season_readings_select_own on public.season_readings;
create policy season_readings_select_own on public.season_readings
  for select to authenticated
  using (
    exists (
      select 1
      from public.season_entries
      where season_entries.id = season_readings.season_entry_id
        and season_entries.user_id = auth.uid()
    )
  );

drop policy if exists med_events_select_own on public.med_events;
create policy med_events_select_own on public.med_events
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists season_scores_select_own on public.season_scores;
create policy season_scores_select_own on public.season_scores
  for select to authenticated
  using (
    exists (
      select 1
      from public.season_entries
      where season_entries.id = season_scores.season_entry_id
        and season_entries.user_id = auth.uid()
    )
  );

drop policy if exists rank_snapshots_select_admin on public.rank_snapshots;
create policy rank_snapshots_select_admin on public.rank_snapshots
  for select to authenticated
  using (public.is_admin());

drop policy if exists leaderboard_visits_select_own on public.leaderboard_visits;
create policy leaderboard_visits_select_own on public.leaderboard_visits
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists leaderboard_visits_insert_own on public.leaderboard_visits;
create policy leaderboard_visits_insert_own on public.leaderboard_visits
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists season_config_select_member on public.season_config;
create policy season_config_select_member on public.season_config
  for select to authenticated
  using (auth.uid() is not null);

drop policy if exists season_config_write_admin on public.season_config;
create policy season_config_write_admin on public.season_config
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

revoke all on table public.seasons from public, anon, authenticated;
revoke all on table public.season_entries from public, anon, authenticated;
revoke all on table public.season_readings from public, anon, authenticated;
revoke all on table public.med_events from public, anon, authenticated;
revoke all on table public.season_scores from public, anon, authenticated;
revoke all on table public.rank_snapshots from public, anon, authenticated;
revoke all on table public.leaderboard_visits from public, anon, authenticated;
revoke all on table public.season_config from public, anon, authenticated;

grant select, insert, update on table public.seasons to authenticated;
grant select, update on table public.season_entries to authenticated;
grant select on table public.season_readings to authenticated;
grant select on table public.med_events to authenticated;
grant select on table public.season_scores to authenticated;
grant select on table public.rank_snapshots to authenticated;
grant select, insert on table public.leaderboard_visits to authenticated;
grant select, insert, update on table public.season_config to authenticated;

grant select, insert, update, delete on table public.seasons to service_role;
grant select, insert, update, delete on table public.season_entries to service_role;
grant select, insert, update, delete on table public.season_readings to service_role;
grant select, insert, update, delete on table public.med_events to service_role;
grant select, insert, update, delete on table public.season_scores to service_role;
grant select, insert, update, delete on table public.rank_snapshots to service_role;
grant select, insert, update, delete on table public.leaderboard_visits to service_role;
grant select, insert, update, delete on table public.season_config to service_role;

revoke all on function public.season_phase_on(date, date, date, date, date) from public, anon, authenticated;
revoke all on function public.assert_season_dates(date, date, date, date, date, date) from public, anon, authenticated;
revoke all on function public.season_setting_text(text, text) from public, anon, authenticated;
revoke all on function public.season_setting_number(text, text) from public, anon, authenticated;
revoke all on function public.assess_season_baseline(text, jsonb) from public, anon, authenticated;
revoke all on function public.register_cholesterol_season(text, jsonb) from public, anon, authenticated;
revoke all on function public.create_season(jsonb) from public, anon, authenticated;
revoke all on function public.protect_season_entry() from public, anon, authenticated;
revoke all on function public.enforce_season_row() from public, anon, authenticated;

grant execute on function public.season_phase_on(date, date, date, date, date) to authenticated, service_role;
grant execute on function public.assess_season_baseline(text, jsonb) to authenticated, service_role;
grant execute on function public.register_cholesterol_season(text, jsonb) to authenticated, service_role;
grant execute on function public.create_season(jsonb) to authenticated, service_role;
grant execute on function public.season_setting_text(text, text) to service_role;
grant execute on function public.season_setting_number(text, text) to service_role;
grant execute on function public.assert_season_dates(date, date, date, date, date, date) to service_role;

grant usage on type public.season_phase to authenticated, service_role;

notify pgrst, 'reload schema';
