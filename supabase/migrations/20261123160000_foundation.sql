-- Collective Proof — Phase 1 foundation
-- Run this whole file once in the SQL editor of each Supabase project
-- (testing and live). It creates the schema, locks every table with
-- row-level security, and seeds 10 Science-Backed Missions as drafts.
--
-- Draft mission text is not readable by members. It stays hidden until
-- an admin approves it (that screen arrives in a later phase).
--
-- If this stops partway, use a fresh Supabase project and run it again.
-- Do not run it a second time on a project where it already succeeded.

do $$
begin
  if exists (
    select 1
    from information_schema.tables
    where table_schema = 'public'
      and table_name = 'profiles'
  ) then
    raise exception 'Collective Proof tables already exist. Run this file once on an empty project.';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------

create type public.focus_condition as enum ('blood_pressure', 'cholesterol', 'both');
create type public.member_role as enum ('member', 'moderator', 'admin');
create type public.unit_preference as enum ('mg_dl', 'mmol_l');
create type public.mission_type as enum ('science_backed', 'community');
create type public.mission_status as enum ('draft', 'unlisted', 'live', 'hidden', 'rejected');
create type public.content_review_status as enum ('draft', 'approved');
create type public.enrollment_status as enum ('active', 'completed', 'ended_early');
create type public.result_tag as enum ('clean', 'combo');
create type public.science_grade as enum ('A', 'B', 'C', 'D', 'not_yet_studied');
create type public.metric_type as enum (
  'systolic',
  'diastolic',
  'ldl',
  'hdl',
  'triglycerides',
  'total_cholesterol',
  'weight',
  'other'
);
create type public.reading_unit as enum ('mmhg', 'mg_dl', 'mmol_l', 'kg', 'lb');
create type public.review_category as enum ('lifestyle', 'supplement', 'med', 'procedure');
create type public.event_type as enum ('run', 'walking_group', 'food_fair', 'bp_screening', 'other');
create type public.event_status as enum ('pending_review', 'live', 'hidden', 'rejected');
create type public.event_recurrence as enum ('none', 'weekly', 'monthly');
create type public.rsvp_status as enum ('going', 'went');
create type public.flag_target as enum ('mission', 'event', 'review');
create type public.article_section as enum ('start_here', 'mission_guide', 'meds_procedures', 'myth_vs_fact');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  date_of_birth date not null,
  focus public.focus_condition,
  zip_code text,
  is_pro boolean not null default false,
  role public.member_role not null default 'member',
  unit_preference public.unit_preference not null default 'mg_dl',
  onboarding_completed_at timestamptz,
  suspended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_shape check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  constraint profiles_zip check (zip_code is null or zip_code ~ '^[0-9]{5}$')
);

create unique index profiles_username_lower_idx on public.profiles (lower(username));

comment on table public.profiles is
  'Member profile. Email and password live only in auth.users and are never shown in the app.';

create table public.conditions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  created_at timestamptz not null default now(),
  constraint conditions_slug_shape check (slug ~ '^[a-z0-9_]+$')
);

create table public.safety_notices (
  code text primary key,
  message text not null,
  content_review_status public.content_review_status not null default 'draft',
  content_review_label text not null default 'DRAFT, needs review',
  created_at timestamptz not null default now(),
  constraint safety_notices_label check (length(trim(content_review_label)) > 0)
);

comment on table public.safety_notices is
  'Red-flag wording from the spec. Stored as draft for admin review. Alerts still return this text because members cannot turn them off.';

create table public.missions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  type public.mission_type not null,
  category text not null,
  browse_rows text[] not null default '{}',
  target_metric text not null,
  instructions text not null,
  how_it_works jsonb not null default '[]'::jsonb,
  duration_days integer not null,
  difficulty text,
  estimated_cost text,
  doctor_warning text,
  science_grade public.science_grade,
  science_note text,
  sources jsonb not null default jsonb_build_array(jsonb_build_object('label', 'DRAFT, needs review', 'url', null)),
  status public.mission_status not null default 'draft',
  content_review_status public.content_review_status not null default 'draft',
  content_review_label text not null default 'DRAFT, needs review',
  proposer_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint missions_slug_shape check (slug ~ '^[a-z0-9-]+$'),
  constraint missions_duration check (duration_days between 1 and 3650),
  constraint missions_category check (category in ('lifestyle', 'supplement')),
  constraint missions_target check (target_metric in ('blood_pressure', 'ldl', 'hdl', 'triglycerides', 'weight', 'other')),
  constraint missions_science_backed_grade check (type = 'community' or science_grade is not null),
  constraint missions_review_label check (length(trim(content_review_label)) > 0),
  constraint missions_instructions check (length(trim(instructions)) > 0)
);

comment on table public.missions is
  'Mission copy is medical content. Members can read a row only after content_review_status is approved and status is live or unlisted.';

create table public.mission_conditions (
  mission_id uuid not null references public.missions (id) on delete cascade,
  condition_id uuid not null references public.conditions (id) on delete cascade,
  primary key (mission_id, condition_id)
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles (id) on delete cascade,
  mission_id uuid not null references public.missions (id),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  status public.enrollment_status not null default 'active',
  share_results boolean not null default false,
  result_tag public.result_tag,
  created_at timestamptz not null default now(),
  constraint enrollments_end_after_start check (ended_at is null or ended_at >= started_at)
);

comment on table public.enrollments is
  'share_results defaults to false. Only opted-in rows may ever be included in pooled totals, and only as aggregates.';

create table public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.enrollments (id) on delete cascade,
  log_date date not null,
  done boolean not null default true,
  created_at timestamptz not null default now(),
  unique (enrollment_id, log_date)
);

create table public.readings (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles (id) on delete cascade,
  enrollment_id uuid references public.enrollments (id) on delete set null,
  metric public.metric_type not null,
  metric_label text,
  value numeric not null,
  unit public.reading_unit not null,
  measured_at timestamptz not null,
  entered_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint readings_value_range check (value > 0 and value <= 100000),
  constraint readings_other_label check (metric <> 'other' or length(trim(coalesce(metric_label, ''))) > 0)
);

comment on table public.readings is
  'Private health numbers. Members can read only their own rows. Inserts go through database functions that reject impossible values. entered_at is always set by the database.';

create index readings_member_measured_idx on public.readings (member_id, measured_at desc);
create index enrollments_member_status_idx on public.enrollments (member_id, status);

create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.enrollments (id) on delete cascade,
  week_number integer not null,
  difficulty integer not null,
  created_at timestamptz not null default now(),
  unique (enrollment_id, week_number),
  constraint check_ins_week check (week_number >= 1),
  constraint check_ins_difficulty check (difficulty between 1 and 5)
);

create table public.review_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category public.review_category not null,
  drug_class text,
  dose text,
  condition_id uuid references public.conditions (id),
  science_grade public.science_grade,
  typical_cost text,
  content_review_status public.content_review_status not null default 'draft',
  content_review_label text not null default 'DRAFT, needs review',
  created_at timestamptz not null default now(),
  constraint review_items_slug_shape check (slug ~ '^[a-z0-9-]+$')
);

create table public.ratings (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles (id) on delete cascade,
  enrollment_id uuid references public.enrollments (id) on delete cascade,
  review_item_id uuid references public.review_items (id) on delete cascade,
  stars integer not null,
  review_text text,
  verified_numbers boolean not null default false,
  stopped_reason text,
  medication_changed boolean,
  helpful_count integer not null default 0,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  constraint ratings_stars check (stars between 1 and 5),
  constraint ratings_one_target check (
    ((enrollment_id is not null)::integer + (review_item_id is not null)::integer) = 1
  ),
  constraint ratings_review_length check (review_text is null or char_length(review_text) <= 2000),
  constraint ratings_stopped_length check (stopped_reason is null or char_length(stopped_reason) <= 500)
);

create table public.side_effects (
  id uuid primary key default gen_random_uuid(),
  rating_id uuid not null references public.ratings (id) on delete cascade,
  effect text not null,
  stopped_because_of_it boolean not null default false,
  constraint side_effects_effect check (length(trim(effect)) > 0)
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  address text,
  zip_code text,
  latitude double precision,
  longitude double precision,
  description text,
  event_type public.event_type not null,
  mission_id uuid references public.missions (id),
  is_free boolean not null default true,
  cost_cents integer,
  official_url text,
  recurrence public.event_recurrence not null default 'none',
  status public.event_status not null default 'pending_review',
  source text,
  external_id text,
  suggested_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint events_zip check (zip_code is null or zip_code ~ '^[0-9]{5}$'),
  constraint events_cost check (cost_cents is null or cost_cents >= 0)
);

create index events_starts_idx on public.events (starts_at);

create table public.event_rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  member_id uuid not null references public.profiles (id) on delete cascade,
  status public.rsvp_status not null default 'going',
  created_at timestamptz not null default now(),
  unique (event_id, member_id)
);

create table public.flags (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles (id) on delete cascade,
  target_type public.flag_target not null,
  target_id uuid not null,
  reason text,
  created_at timestamptz not null default now(),
  unique (member_id, target_type, target_id)
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  section public.article_section not null,
  condition_id uuid references public.conditions (id),
  body text not null,
  key_number text,
  bottom_line text,
  minutes integer,
  sources jsonb not null default '[]'::jsonb,
  last_reviewed date,
  reviewer_credit text,
  action_type text,
  action_target text,
  content_review_status public.content_review_status not null default 'draft',
  content_review_label text not null default 'DRAFT, needs review',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint articles_slug_shape check (slug ~ '^[a-z0-9-]+$'),
  constraint articles_minutes check (minutes is null or minutes between 1 and 30),
  constraint articles_action check (action_type is null or action_type in ('start_mission', 'see_reviews'))
);

comment on table public.articles is
  'Learn articles are medical content. Public reads require published = true and content_review_status = approved.';

create table public.affiliate_products (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid references public.missions (id) on delete cascade,
  name text not null,
  url text not null,
  disclosure text not null default 'We may earn a commission',
  created_at timestamptz not null default now()
);

create table public.affiliate_clicks (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.affiliate_products (id) on delete cascade,
  member_id uuid references public.profiles (id) on delete set null,
  clicked_at timestamptz not null default now()
);

comment on table public.affiliate_clicks is
  'First-party click counts only. Do not send these to a third-party tracker.';

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  target_type text,
  target_id uuid,
  details jsonb,
  created_at timestamptz not null default now()
);

comment on table public.audit_log is
  'Moderator actions. Do not store health readings in details.';

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and suspended_at is null
  );
$$;

create or replace function public.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('moderator', 'admin')
      and suspended_at is null
  );
$$;

create or replace function public.is_active_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and suspended_at is null
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.enforce_profile_rules()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.date_of_birth > (current_date - interval '18 years')::date then
    raise exception 'Members must be 18 or older';
  end if;

  if new.date_of_birth < date '1900-01-01' then
    raise exception 'Enter a real date of birth';
  end if;

  return new;
end;
$$;

create or replace function public.protect_profile()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.role() = 'service_role' or public.is_admin() then
    new.updated_at = now();
    return new;
  end if;

  new.id = old.id;
  new.role = old.role;
  new.is_pro = old.is_pro;
  new.suspended_at = old.suspended_at;
  new.date_of_birth = old.date_of_birth;
  new.created_at = old.created_at;

  if old.onboarding_completed_at is not null then
    new.onboarding_completed_at = old.onboarding_completed_at;
  end if;

  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  dob date;
  uname text;
begin
  uname = nullif(btrim(new.raw_user_meta_data ->> 'username'), '');

  begin
    dob = (new.raw_user_meta_data ->> 'date_of_birth')::date;
  exception
    when others then
      raise exception 'Enter a real date of birth';
  end;

  if uname is null or uname !~ '^[A-Za-z0-9_]{3,20}$' then
    raise exception 'Username must be 3 to 20 letters, numbers, or underscores';
  end if;

  if dob is null or dob > (current_date - interval '18 years')::date then
    raise exception 'Members must be 18 or older';
  end if;

  if dob < date '1900-01-01' then
    raise exception 'Enter a real date of birth';
  end if;

  insert into public.profiles (id, username, date_of_birth)
  values (new.id, uname, dob);

  return new;
end;
$$;

create or replace function public.profile_id_for_username(p_username text)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id
  from public.profiles
  where lower(username) = lower(btrim(p_username))
  limit 1;
$$;

comment on function public.profile_id_for_username(text) is
  'Service-role only. Returns an id, never an email. Login uses it on the server.';

create or replace function public.safety_message(p_code text)
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  msg text;
begin
  select message into msg
  from public.safety_notices
  where code = p_code;

  if msg is not null then
    return msg;
  end if;

  return case p_code
    when 'bp_very_high' then
      'Rest 5 minutes and recheck. If it''s still this high, contact your doctor today. If you have chest pain, shortness of breath, weakness, numbness, or trouble seeing or speaking, call 911.'
    when 'bp_low' then
      'If you feel dizzy or faint, contact your doctor.'
    when 'ldl_high' then
      'This level needs a doctor''s evaluation. It can run in families.'
    when 'triglycerides_high' then
      'See your doctor soon. Very high triglycerides can inflame the pancreas.'
    else
      'Contact your doctor about this reading.'
  end;
end;
$$;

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

create or replace function public.protect_reading()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  assessment jsonb;
begin
  if tg_op = 'INSERT' then
    new.entered_at := now();
    if auth.uid() is not null then
      new.member_id := auth.uid();
    end if;
  else
    new.member_id := old.member_id;
    new.entered_at := old.entered_at;
    new.created_at := old.created_at;
  end if;

  if new.measured_at is null then
    raise exception 'A reading needs the date it was measured.';
  end if;

  if new.measured_at > now() + interval '5 minutes' then
    raise exception 'A reading cannot be dated in the future.';
  end if;

  assessment := public.assess_reading(new.metric::text, new.value, new.unit::text);

  if (assessment ->> 'impossible')::boolean then
    raise exception '%', assessment ->> 'impossible_message';
  end if;

  return new;
end;
$$;

create or replace function public.enforce_enrollment()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null then
    new.member_id := auth.uid();
  end if;

  if not exists (
    select 1
    from public.missions
    where id = new.mission_id
      and content_review_status = 'approved'
      and status in ('live', 'unlisted')
  ) then
    raise exception 'That mission is not available.';
  end if;

  return new;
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
    allowed := array['ldl', 'hdl', 'triglycerides', 'total_cholesterol'];
  else
    allowed := array['systolic', 'diastolic', 'ldl', 'hdl', 'triglycerides', 'total_cholesterol'];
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

comment on function public.complete_onboarding(text, text, jsonb, boolean) is
  'Saves focus and optional starting numbers for the signed-in member. Rejects impossible values. Unusual values require p_confirm_unusual. Red-flag text is always returned when a saved reading crosses a threshold.';

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create trigger profiles_protect
  before update on public.profiles
  for each row execute function public.protect_profile();

create trigger profiles_enforce
  before insert or update on public.profiles
  for each row execute function public.enforce_profile_rules();

create trigger missions_set_updated_at
  before update on public.missions
  for each row execute function public.set_updated_at();

create trigger articles_set_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

create trigger readings_protect
  before insert or update on public.readings
  for each row execute function public.protect_reading();

create trigger enrollments_enforce
  before insert or update of member_id, mission_id on public.enrollments
  for each row execute function public.enforce_enrollment();

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.conditions enable row level security;
alter table public.safety_notices enable row level security;
alter table public.missions enable row level security;
alter table public.mission_conditions enable row level security;
alter table public.enrollments enable row level security;
alter table public.daily_logs enable row level security;
alter table public.readings enable row level security;
alter table public.check_ins enable row level security;
alter table public.review_items enable row level security;
alter table public.ratings enable row level security;
alter table public.side_effects enable row level security;
alter table public.events enable row level security;
alter table public.event_rsvps enable row level security;
alter table public.flags enable row level security;
alter table public.articles enable row level security;
alter table public.affiliate_products enable row level security;
alter table public.affiliate_clicks enable row level security;
alter table public.audit_log enable row level security;

create policy profiles_select_own on public.profiles
  for select using (id = auth.uid());

create policy profiles_update_own on public.profiles
  for update
  using (id = auth.uid() and suspended_at is null)
  with check (id = auth.uid() and suspended_at is null);

create policy conditions_read on public.conditions
  for select using (true);

create policy conditions_admin_write on public.conditions
  for all
  using (public.is_admin())
  with check (public.is_admin());

create policy safety_notices_read on public.safety_notices
  for select using (auth.uid() is not null);

create policy safety_notices_admin_write on public.safety_notices
  for all
  using (public.is_admin())
  with check (public.is_admin());

create policy missions_read on public.missions
  for select using (
    (content_review_status = 'approved' and status in ('live', 'unlisted'))
    or proposer_id = auth.uid()
    or public.is_moderator()
  );

create policy missions_admin_write on public.missions
  for all
  using (public.is_admin())
  with check (public.is_admin());

create policy mission_conditions_read on public.mission_conditions
  for select using (
    exists (
      select 1
      from public.missions
      where missions.id = mission_conditions.mission_id
    )
  );

create policy mission_conditions_admin_write on public.mission_conditions
  for all
  using (public.is_admin())
  with check (public.is_admin());

create policy enrollments_own on public.enrollments
  for all
  using (member_id = auth.uid() and public.is_active_member())
  with check (member_id = auth.uid() and public.is_active_member());

create policy daily_logs_own on public.daily_logs
  for all
  using (
    public.is_active_member()
    and exists (
      select 1 from public.enrollments
      where enrollments.id = daily_logs.enrollment_id
        and enrollments.member_id = auth.uid()
    )
  )
  with check (
    public.is_active_member()
    and exists (
      select 1 from public.enrollments
      where enrollments.id = daily_logs.enrollment_id
        and enrollments.member_id = auth.uid()
    )
  );

create policy readings_select_own on public.readings
  for select using (member_id = auth.uid() and public.is_active_member());

create policy check_ins_own on public.check_ins
  for all
  using (
    public.is_active_member()
    and exists (
      select 1 from public.enrollments
      where enrollments.id = check_ins.enrollment_id
        and enrollments.member_id = auth.uid()
    )
  )
  with check (
    public.is_active_member()
    and exists (
      select 1 from public.enrollments
      where enrollments.id = check_ins.enrollment_id
        and enrollments.member_id = auth.uid()
    )
  );

create policy review_items_read on public.review_items
  for select using (content_review_status = 'approved' or public.is_moderator());

create policy review_items_admin_write on public.review_items
  for all
  using (public.is_admin())
  with check (public.is_admin());

create policy ratings_own on public.ratings
  for all
  using (member_id = auth.uid() and public.is_active_member())
  with check (member_id = auth.uid() and public.is_active_member());

create policy side_effects_own on public.side_effects
  for all
  using (
    public.is_active_member()
    and exists (
      select 1 from public.ratings
      where ratings.id = side_effects.rating_id
        and ratings.member_id = auth.uid()
    )
  )
  with check (
    public.is_active_member()
    and exists (
      select 1 from public.ratings
      where ratings.id = side_effects.rating_id
        and ratings.member_id = auth.uid()
    )
  );

create policy events_read on public.events
  for select using (
    status = 'live'
    or suggested_by = auth.uid()
    or public.is_moderator()
  );

create policy events_admin_write on public.events
  for all
  using (public.is_admin())
  with check (public.is_admin());

create policy event_rsvps_own on public.event_rsvps
  for all
  using (member_id = auth.uid() and public.is_active_member())
  with check (member_id = auth.uid() and public.is_active_member());

create policy flags_select_own on public.flags
  for select using (member_id = auth.uid() or public.is_moderator());

create policy flags_insert_own on public.flags
  for insert with check (member_id = auth.uid() and public.is_active_member());

create policy articles_read on public.articles
  for select using (
    (published = true and content_review_status = 'approved')
    or public.is_moderator()
  );

create policy articles_admin_write on public.articles
  for all
  using (public.is_admin())
  with check (public.is_admin());

create policy affiliate_products_admin on public.affiliate_products
  for all
  using (public.is_admin())
  with check (public.is_admin());

create policy affiliate_clicks_insert_own on public.affiliate_clicks
  for insert with check (member_id = auth.uid() and public.is_active_member());

create policy affiliate_clicks_admin_read on public.affiliate_clicks
  for select using (public.is_admin());

create policy audit_log_staff_select on public.audit_log
  for select using (public.is_moderator());

create policy audit_log_staff_insert on public.audit_log
  for insert with check (
    public.is_moderator()
    and actor_id = auth.uid()
  );

-- ---------------------------------------------------------------------------
-- Grants. Members cannot insert readings directly; complete_onboarding does.
-- ---------------------------------------------------------------------------

revoke all on table public.profiles from anon, authenticated;
revoke all on table public.conditions from anon, authenticated;
revoke all on table public.safety_notices from anon, authenticated;
revoke all on table public.missions from anon, authenticated;
revoke all on table public.mission_conditions from anon, authenticated;
revoke all on table public.enrollments from anon, authenticated;
revoke all on table public.daily_logs from anon, authenticated;
revoke all on table public.readings from anon, authenticated;
revoke all on table public.check_ins from anon, authenticated;
revoke all on table public.review_items from anon, authenticated;
revoke all on table public.ratings from anon, authenticated;
revoke all on table public.side_effects from anon, authenticated;
revoke all on table public.events from anon, authenticated;
revoke all on table public.event_rsvps from anon, authenticated;
revoke all on table public.flags from anon, authenticated;
revoke all on table public.articles from anon, authenticated;
revoke all on table public.affiliate_products from anon, authenticated;
revoke all on table public.affiliate_clicks from anon, authenticated;
revoke all on table public.audit_log from anon, authenticated;

grant select on table public.profiles to authenticated;
grant update (username, focus, unit_preference, zip_code) on table public.profiles to authenticated;

grant select on table public.conditions to anon, authenticated;
grant select on table public.safety_notices to authenticated;
grant select on table public.missions to anon, authenticated;
grant select on table public.mission_conditions to anon, authenticated;
grant select on table public.review_items to anon, authenticated;
grant select on table public.events to anon, authenticated;
grant select on table public.articles to anon, authenticated;

grant select, insert, update, delete on table public.enrollments to authenticated;
grant select, insert, update, delete on table public.daily_logs to authenticated;
grant select on table public.readings to authenticated;
grant select, insert, update, delete on table public.check_ins to authenticated;
grant select, insert, update, delete on table public.ratings to authenticated;
grant select, insert, update, delete on table public.side_effects to authenticated;
grant select, insert, update, delete on table public.event_rsvps to authenticated;
grant select, insert on table public.flags to authenticated;
grant insert on table public.affiliate_clicks to authenticated;

-- The server uses the secret key as service_role. New Supabase projects do not
-- grant that role access to tables it did not create.
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

revoke all on function public.is_admin() from public;
revoke all on function public.is_moderator() from public;
revoke all on function public.is_active_member() from public;
revoke all on function public.handle_new_user() from public;
revoke all on function public.profile_id_for_username(text) from public;
revoke all on function public.safety_message(text) from public;
revoke all on function public.assess_reading(text, numeric, text) from public;
revoke all on function public.complete_onboarding(text, text, jsonb, boolean) from public;
revoke all on function public.protect_profile() from public;
revoke all on function public.protect_reading() from public;
revoke all on function public.enforce_profile_rules() from public;
revoke all on function public.enforce_enrollment() from public;
revoke all on function public.set_updated_at() from public;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_moderator() to anon, authenticated;
grant execute on function public.is_active_member() to anon, authenticated;
grant execute on function public.complete_onboarding(text, text, jsonb, boolean) to authenticated;
grant execute on function public.profile_id_for_username(text) to service_role;
grant execute on function public.handle_new_user() to supabase_auth_admin, service_role;
grant execute on function public.safety_message(text) to service_role;
grant execute on function public.assess_reading(text, numeric, text) to service_role;
grant execute on function public.protect_profile() to authenticated, service_role;
grant execute on function public.enforce_profile_rules() to authenticated, service_role;
grant execute on function public.set_updated_at() to authenticated, service_role;
grant execute on function public.protect_reading() to service_role;
grant execute on function public.enforce_enrollment() to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Seed: red-flag wording (spec text) and 10 draft Science-Backed Missions.
-- None of the mission copy is approved, so members cannot read it yet.
-- ---------------------------------------------------------------------------

insert into public.safety_notices (code, message) values
  (
    'bp_very_high',
    'Rest 5 minutes and recheck. If it''s still this high, contact your doctor today. If you have chest pain, shortness of breath, weakness, numbness, or trouble seeing or speaking, call 911.'
  ),
  (
    'bp_low',
    'If you feel dizzy or faint, contact your doctor.'
  ),
  (
    'ldl_high',
    'This level needs a doctor''s evaluation. It can run in families.'
  ),
  (
    'triglycerides_high',
    'See your doctor soon. Very high triglycerides can inflame the pancreas.'
  );

insert into public.missions (
  slug,
  name,
  type,
  category,
  browse_rows,
  target_metric,
  instructions,
  how_it_works,
  duration_days,
  difficulty,
  estimated_cost,
  doctor_warning,
  science_grade,
  science_note
) values
  (
    '30-minute-daily-walk',
    '30-Minute Daily Walk',
    'science_backed',
    'lifestyle',
    array['movement', 'easiest_wins'],
    'blood_pressure',
    'DRAFT, needs review. Walk for 30 minutes on most days at a pace where you can talk but not sing. Keep taking prescribed medicines. Do not stop or change them.',
    to_jsonb(array[
      'Walk at a pace where you can talk but not sing.',
      'Aim for 30 minutes on most days.',
      'Log a blood pressure reading when you can.',
      'Keep taking prescribed medicines. Do not stop or change them.'
    ]::text[]),
    30,
    'Easy',
    'Free',
    'DRAFT, needs review. Check with your doctor first if you have chest pain, feel faint when you exercise, or your doctor has told you to limit activity.',
    'A',
    'Sample grade for layout. DRAFT, needs review.'
  ),
  (
    'psyllium-10g-a-day',
    'Psyllium 10 g a day',
    'science_backed',
    'supplement',
    array['supplements', 'easiest_wins'],
    'ldl',
    'DRAFT, needs review. Take 10 g of psyllium a day with water, often split across meals. Take other medicines a couple of hours apart. Keep taking prescribed medicines. Do not stop or change them.',
    to_jsonb(array[
      'Log a baseline lipid panel.',
      'Take 10 g a day with plenty of water.',
      'Take other medicines a couple of hours apart.',
      'Retest lipids after at least 4 weeks.',
      'Keep taking prescribed medicines. Do not stop or change them.'
    ]::text[]),
    42,
    'Easy',
    'About $10/month',
    'DRAFT, needs review. Check with your doctor first if you take other medicines (take them a couple of hours apart), have trouble swallowing, or have had a bowel blockage.',
    'A',
    'Sample layout figure. DRAFT, needs review. Studies show about −7% LDL.'
  ),
  (
    'plant-sterols-2g-a-day',
    'Plant Sterols 2 g a day',
    'science_backed',
    'supplement',
    array['supplements'],
    'ldl',
    'DRAFT, needs review. Take 2 g of plant sterols a day with your largest meal. Keep taking prescribed medicines. Do not stop or change them.',
    to_jsonb(array[
      'Log a baseline lipid panel.',
      'Take 2 g with your biggest meal.',
      'Retest at week 3 and week 6.',
      'Keep taking prescribed medicines. Do not stop or change them.'
    ]::text[]),
    42,
    'Easy',
    'About $15/month',
    'DRAFT, needs review. Check with your doctor first if you are pregnant or breastfeeding.',
    'B',
    'Sample layout figure. DRAFT, needs review. Studies show −8 to −10% LDL.'
  ),
  (
    'switch-to-filtered-coffee',
    'Switch to Filtered Coffee',
    'science_backed',
    'lifestyle',
    array['food_swaps', 'easiest_wins'],
    'ldl',
    'DRAFT, needs review. If you drink French press, boiled, or other unfiltered coffee, switch to coffee made through a paper filter. Keep taking prescribed medicines. Do not stop or change them.',
    to_jsonb(array[
      'Log a baseline lipid panel if you have one.',
      'Switch unfiltered coffee for paper-filtered coffee.',
      'Keep the rest of your routine the same so you can tell what changed.',
      'Keep taking prescribed medicines. Do not stop or change them.'
    ]::text[]),
    30,
    'Easy',
    'Free',
    'DRAFT, needs review. Check with your doctor first if you have been told to limit caffeine, or caffeine makes your heart race or your blood pressure jump.',
    'A',
    'Sample layout figure. DRAFT, needs review. Studies show about −6% LDL.'
  ),
  (
    'handful-of-nuts-daily',
    'Handful of Nuts Daily',
    'science_backed',
    'lifestyle',
    array['food_swaps', 'easiest_wins'],
    'ldl',
    'DRAFT, needs review. Eat a small handful of unsalted nuts most days, in place of a less healthy snack. Keep taking prescribed medicines. Do not stop or change them.',
    to_jsonb(array[
      'Choose unsalted nuts.',
      'Eat about a handful most days.',
      'Use them instead of a snack you already eat, not as an extra meal.',
      'Keep taking prescribed medicines. Do not stop or change them.'
    ]::text[]),
    30,
    'Easy',
    'About $15/month',
    'DRAFT, needs review. Check with your doctor first if you have a nut allergy.',
    'B',
    'Sample layout figure. DRAFT, needs review. Studies show about −5% LDL.'
  ),
  (
    'olive-oil-for-butter',
    'Olive Oil for Butter',
    'science_backed',
    'lifestyle',
    array['food_swaps'],
    'ldl',
    'DRAFT, needs review. Use olive oil where you would have used butter. Keep taking prescribed medicines. Do not stop or change them.',
    to_jsonb(array[
      'Swap butter for olive oil when you cook or spread.',
      'Keep the amount of fat similar to what you already use.',
      'Log a follow-up lipid panel after at least 4 weeks.',
      'Keep taking prescribed medicines. Do not stop or change them.'
    ]::text[]),
    30,
    'Easy',
    'About $10/month',
    'DRAFT, needs review. Check with your doctor first if you have been told to follow a fat-restricted diet.',
    'A',
    'Sample layout figure. DRAFT, needs review. Studies show about −8% LDL.'
  ),
  (
    'oats-every-morning',
    'Oats Every Morning',
    'science_backed',
    'lifestyle',
    array['food_swaps'],
    'ldl',
    'DRAFT, needs review. Eat a bowl of oats most mornings. Keep taking prescribed medicines. Do not stop or change them.',
    to_jsonb(array[
      'Eat oats on most mornings.',
      'Choose plain oats and add fruit if you want it sweeter.',
      'Log a follow-up lipid panel after at least 4 weeks.',
      'Keep taking prescribed medicines. Do not stop or change them.'
    ]::text[]),
    30,
    'Easy',
    'About $5/month',
    'DRAFT, needs review. Check with your doctor first if you are being treated for an oat or gluten problem, or extra fiber bothers you.',
    'A',
    'Sample layout figure. DRAFT, needs review. Studies show about −5% LDL.'
  ),
  (
    'cut-sodium',
    'Cut Sodium',
    'science_backed',
    'lifestyle',
    array['food_swaps', 'easiest_wins'],
    'blood_pressure',
    'DRAFT, needs review. Cut back on salty packaged food and restaurant meals, and taste food before you add salt. Do not change a sodium limit your doctor already set. Keep taking prescribed medicines. Do not stop or change them.',
    to_jsonb(array[
      'Taste food before adding salt.',
      'Swap one salty packaged food or restaurant meal for a lower-sodium option.',
      'Keep measuring your blood pressure at home.',
      'Keep taking prescribed medicines. Do not stop or change them.'
    ]::text[]),
    30,
    'Easy',
    'Free',
    'DRAFT, needs review. Check with your doctor first if you have kidney disease, heart failure, or a sodium limit your doctor already set. Do not change a prescribed diet on your own.',
    'A',
    'Sample grade for layout. DRAFT, needs review.'
  ),
  (
    '7-day-bp-baseline',
    '7-Day BP Baseline',
    'science_backed',
    'lifestyle',
    array['easiest_wins'],
    'blood_pressure',
    'DRAFT, needs review. For 7 days, measure your blood pressure in the morning and evening after sitting quietly for 5 minutes. This challenge records a baseline. It is not a treatment. Keep taking prescribed medicines. Do not stop or change them.',
    to_jsonb(array[
      'Sit with your back supported and feet on the floor.',
      'Rest for 5 minutes, then measure.',
      'Measure once in the morning and once in the evening for 7 days.',
      'Keep taking prescribed medicines. Do not stop or change them.'
    ]::text[]),
    7,
    'Easy',
    'Free',
    'DRAFT, needs review. Check with your doctor first if you get dizzy when you sit or stand. If a reading is in the red-flag range, follow the alert on the screen.',
    'B',
    'Sample grade for a measurement routine, not a treatment effect. DRAFT, needs review.'
  ),
  (
    'mediterranean-diet',
    'Mediterranean Diet',
    'science_backed',
    'lifestyle',
    array['food_swaps', 'biggest_outcomes'],
    'ldl',
    'DRAFT, needs review. Build meals around vegetables, fruit, beans, whole grains, fish, and olive oil, and cut back on processed food. Keep taking prescribed medicines. Do not stop or change them.',
    to_jsonb(array[
      'Fill most of the plate with vegetables, beans, and whole grains.',
      'Use olive oil instead of butter.',
      'Include fish a couple of times a week if you eat it.',
      'Keep taking prescribed medicines. Do not stop or change them.'
    ]::text[]),
    42,
    'Moderate',
    'Varies',
    'DRAFT, needs review. Check with your doctor first if you need a special diet for a medical condition. Do not replace a diet your doctor or dietitian prescribed.',
    'A',
    'Sample layout figure. DRAFT, needs review. Studies show about −8% LDL.'
  );

insert into public.conditions (slug, name) values
  ('blood_pressure', 'Blood pressure'),
  ('cholesterol', 'Cholesterol');

insert into public.mission_conditions (mission_id, condition_id)
select missions.id, conditions.id
from (
  values
    ('30-minute-daily-walk', 'blood_pressure'),
    ('psyllium-10g-a-day', 'cholesterol'),
    ('plant-sterols-2g-a-day', 'cholesterol'),
    ('switch-to-filtered-coffee', 'cholesterol'),
    ('handful-of-nuts-daily', 'cholesterol'),
    ('olive-oil-for-butter', 'cholesterol'),
    ('oats-every-morning', 'cholesterol'),
    ('cut-sodium', 'blood_pressure'),
    ('7-day-bp-baseline', 'blood_pressure'),
    ('mediterranean-diet', 'cholesterol'),
    ('mediterranean-diet', 'blood_pressure')
) as pairing (mission_slug, condition_slug)
join public.missions on missions.slug = pairing.mission_slug
join public.conditions on conditions.slug = pairing.condition_slug;
