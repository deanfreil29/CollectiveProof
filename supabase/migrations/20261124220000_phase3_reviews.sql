-- Collective Proof — Phase 3 scores and reviews
-- Run this whole file in the testing project first (the one whose id
-- starts with mwxc and ends with kiyv). Safe to run again.
--
-- Community Outcome is calculated here. The functions return only
-- aggregates: median, middle 50%, and counts. Member numbers stay private.
-- A mission outcome is hidden until 10 clean, opted-in results qualify.
-- Science grades, costs, and doses stay hidden until content is approved.

alter table public.review_items
  add column if not exists target_metric text;

alter table public.ratings
  add column if not exists share_numbers boolean not null default false;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'review_items_target') then
    alter table public.review_items
      add constraint review_items_target
      check (
        target_metric is null
        or target_metric in ('blood_pressure', 'ldl', 'hdl', 'triglycerides', 'total_cholesterol', 'weight')
      );
  end if;
end $$;

create table if not exists public.rating_points (
  id uuid primary key default gen_random_uuid(),
  rating_id uuid not null references public.ratings (id) on delete cascade,
  metric public.metric_type not null,
  phase text not null,
  value numeric not null,
  unit public.reading_unit not null,
  measured_at timestamptz not null,
  unique (rating_id, metric, phase),
  constraint rating_points_phase check (phase in ('start', 'end'))
);

comment on table public.rating_points is
  'Private before-and-after numbers for a direct review. Never select this table from the app. Pooled functions return aggregates only.';

create table if not exists public.rating_votes (
  rating_id uuid not null references public.ratings (id) on delete cascade,
  member_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (rating_id, member_id)
);

create unique index if not exists ratings_one_per_item
  on public.ratings (member_id, review_item_id)
  where review_item_id is not null;

alter table public.rating_points enable row level security;
alter table public.rating_votes enable row level security;

revoke all on table public.rating_points from anon, authenticated;
revoke all on table public.rating_votes from anon, authenticated;

insert into public.review_items (
  slug,
  name,
  category,
  drug_class,
  condition_id,
  target_metric,
  content_review_status,
  content_review_label
)
select
  seed.slug,
  seed.name,
  seed.category::public.review_category,
  seed.drug_class,
  conditions.id,
  seed.target_metric,
  'draft',
  'DRAFT, needs review'
from (
  values
    ('atorvastatin', 'Atorvastatin', 'med', 'Statin', 'cholesterol', 'ldl'),
    ('ezetimibe', 'Ezetimibe', 'med', 'Cholesterol absorption inhibitor', 'cholesterol', 'ldl'),
    ('pcsk9-inhibitor', 'PCSK9 inhibitor', 'med', 'PCSK9 inhibitor', 'cholesterol', 'ldl'),
    ('ace-inhibitor', 'ACE inhibitor', 'med', 'ACE inhibitor', 'blood_pressure', 'blood_pressure'),
    ('angiotensin-receptor-blocker', 'Angiotensin receptor blocker', 'med', 'Angiotensin receptor blocker', 'blood_pressure', 'blood_pressure'),
    ('calcium-channel-blocker', 'Calcium channel blocker', 'med', 'Calcium channel blocker', 'blood_pressure', 'blood_pressure'),
    ('thiazide-diuretic', 'Thiazide diuretic', 'med', 'Thiazide diuretic', 'blood_pressure', 'blood_pressure'),
    ('renal-denervation', 'Renal denervation', 'procedure', 'Procedure', 'blood_pressure', 'blood_pressure')
) as seed (slug, name, category, drug_class, condition_slug, target_metric)
join public.conditions on conditions.slug = seed.condition_slug
where not exists (
  select 1 from public.review_items existing where existing.slug = seed.slug
);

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
    when p_metric in ('ldl', 'hdl', 'triglycerides', 'total_cholesterol') and p_unit = 'mg_dl' then p_value
    when p_metric in ('systolic', 'diastolic') and p_unit = 'mmhg' then p_value
    else null
  end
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
    where readings.member_id = en.member_id
      and readings.metric = 'systolic'
      and readings.unit = 'mmhg'
      and readings.measured_at >= en.started_at - interval '7 days'
      and readings.measured_at < en.started_at + interval '7 days';

    select count(*)::integer, avg(readings.value)
    into n_end_sys, end_sys
    from public.readings
    where readings.member_id = en.member_id
      and readings.metric = 'systolic'
      and readings.unit = 'mmhg'
      and readings.measured_at >= en.ended_at - interval '7 days'
      and readings.measured_at <= en.ended_at + interval '12 hours';

    select count(*)::integer, avg(readings.value)
    into n_start_dia, start_dia
    from public.readings
    where readings.member_id = en.member_id
      and readings.metric = 'diastolic'
      and readings.unit = 'mmhg'
      and readings.measured_at >= en.started_at - interval '7 days'
      and readings.measured_at < en.started_at + interval '7 days';

    select count(*)::integer, avg(readings.value)
    into n_end_dia, end_dia
    from public.readings
    where readings.member_id = en.member_id
      and readings.metric = 'diastolic'
      and readings.unit = 'mmhg'
      and readings.measured_at >= en.ended_at - interval '7 days'
      and readings.measured_at <= en.ended_at + interval '12 hours';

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

  if target not in ('ldl', 'hdl', 'triglycerides', 'total_cholesterol') then
    return;
  end if;

  select readings.measured_at, public.canonical_reading(target, readings.value, readings.unit::text)
  into baseline_at, start_lipid
  from public.readings
  where readings.member_id = en.member_id
    and readings.metric::text = target
    and readings.measured_at >= en.started_at - interval '30 days'
    and readings.measured_at <= en.started_at + interval '1 day'
    and public.canonical_reading(target, readings.value, readings.unit::text) is not null
  order by abs(extract(epoch from (readings.measured_at - en.started_at)))
  limit 1;

  if baseline_at is null or start_lipid is null or start_lipid <= 0 then
    return;
  end if;

  select public.canonical_reading(target, readings.value, readings.unit::text)
  into end_lipid
  from public.readings
  where readings.member_id = en.member_id
    and readings.metric::text = target
    and readings.measured_at >= en.started_at + interval '28 days'
    and readings.measured_at > baseline_at
    and readings.measured_at <= en.ended_at + interval '30 days'
    and public.canonical_reading(target, readings.value, readings.unit::text) is not null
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
    or rating.medication_changed is distinct from false
  then
    return;
  end if;

  select review_items.target_metric into target
  from public.review_items
  where review_items.id = rating.review_item_id;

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

create or replace function public.pooled_stats(p_mission_id uuid, p_tag text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
  med_pct numeric;
  med_abs numeric;
  low_pct numeric;
  high_pct numeric;
  low_abs numeric;
  high_abs numeric;
  med_dia numeric;
begin
  select count(*)::integer into n
  from public.enrollments enrolled
  cross join lateral public.pooled_change(enrolled.id) change
  where enrolled.mission_id = p_mission_id
    and enrolled.result_tag = p_tag::public.result_tag;

  if coalesce(n, 0) < 10 then
    return jsonb_build_object('ready', false, 'count', coalesce(n, 0));
  end if;

  select
    round((percentile_cont(0.5) within group (order by change.pct))::numeric, 1),
    round((percentile_cont(0.5) within group (order by change.absolute))::numeric, 1),
    round((percentile_cont(0.25) within group (order by change.pct))::numeric, 1),
    round((percentile_cont(0.75) within group (order by change.pct))::numeric, 1),
    round((percentile_cont(0.25) within group (order by change.absolute))::numeric, 1),
    round((percentile_cont(0.75) within group (order by change.absolute))::numeric, 1),
    round((percentile_cont(0.5) within group (order by change.diastolic_absolute))::numeric, 1)
  into med_pct, med_abs, low_pct, high_pct, low_abs, high_abs, med_dia
  from public.enrollments enrolled
  cross join lateral public.pooled_change(enrolled.id) change
  where enrolled.mission_id = p_mission_id
    and enrolled.result_tag = p_tag::public.result_tag;

  return jsonb_strip_nulls(jsonb_build_object(
    'ready', true,
    'count', n,
    'medianPercent', med_pct,
    'medianAbsolute', med_abs,
    'lowPercent', low_pct,
    'highPercent', high_pct,
    'lowAbsolute', low_abs,
    'highAbsolute', high_abs,
    'diastolicAbsolute', med_dia
  ));
end;
$$;

create or replace function public.item_stats(p_item_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
  med_pct numeric;
  med_abs numeric;
  low_pct numeric;
  high_pct numeric;
  low_abs numeric;
  high_abs numeric;
  med_dia numeric;
begin
  select count(*)::integer into n
  from public.ratings rated
  cross join lateral public.item_change(rated.id) change
  where rated.review_item_id = p_item_id;

  if coalesce(n, 0) < 10 then
    return jsonb_build_object('ready', false, 'count', coalesce(n, 0));
  end if;

  select
    round((percentile_cont(0.5) within group (order by change.pct))::numeric, 1),
    round((percentile_cont(0.5) within group (order by change.absolute))::numeric, 1),
    round((percentile_cont(0.25) within group (order by change.pct))::numeric, 1),
    round((percentile_cont(0.75) within group (order by change.pct))::numeric, 1),
    round((percentile_cont(0.25) within group (order by change.absolute))::numeric, 1),
    round((percentile_cont(0.75) within group (order by change.absolute))::numeric, 1),
    round((percentile_cont(0.5) within group (order by change.diastolic_absolute))::numeric, 1)
  into med_pct, med_abs, low_pct, high_pct, low_abs, high_abs, med_dia
  from public.ratings rated
  cross join lateral public.item_change(rated.id) change
  where rated.review_item_id = p_item_id;

  return jsonb_strip_nulls(jsonb_build_object(
    'ready', true,
    'count', n,
    'medianPercent', med_pct,
    'medianAbsolute', med_abs,
    'lowPercent', low_pct,
    'highPercent', high_pct,
    'lowAbsolute', low_abs,
    'highAbsolute', high_abs,
    'diastolicAbsolute', med_dia
  ));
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
begin
  select * into mission from public.missions where id = p_mission_id;

  if not found then
    return '{}'::jsonb;
  end if;

  select round(avg(ratings.stars)::numeric, 1), count(*)::integer
  into stars, star_count
  from public.ratings
  join public.enrollments on enrollments.id = ratings.enrollment_id
  where enrollments.mission_id = mission.id
    and ratings.hidden is not true;

  if coalesce(star_count, 0) = 0 then
    stars := null;
  end if;

  if mission.type = 'community' then
    science := 'not_studied';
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

  return jsonb_build_object(
    'science', science,
    'stars', stars,
    'starCount', coalesce(star_count, 0),
    'lowerIsBetter', mission.target_metric is distinct from 'hdl',
    'clean', public.pooled_stats(mission.id, 'clean'),
    'combo', public.pooled_stats(mission.id, 'combo')
  );
end;
$$;

create or replace function public.score_for_item(p_item_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  item public.review_items%rowtype;
  stars numeric;
  star_count integer;
  science text;
begin
  select * into item from public.review_items where id = p_item_id;

  if not found then
    return '{}'::jsonb;
  end if;

  select round(avg(ratings.stars)::numeric, 1), count(*)::integer
  into stars, star_count
  from public.ratings
  where ratings.review_item_id = item.id
    and ratings.hidden is not true;

  if coalesce(star_count, 0) = 0 then
    stars := null;
  end if;

  if item.content_review_status = 'approved'
    and item.content_review_label not ilike '%draft%'
    and item.science_grade is not null
  then
    science := item.science_grade::text;
  else
    science := 'in_review';
  end if;

  return jsonb_build_object(
    'science', science,
    'stars', stars,
    'starCount', coalesce(star_count, 0),
    'lowerIsBetter', item.target_metric is distinct from 'hdl',
    'clean', public.item_stats(item.id),
    'combo', jsonb_build_object('ready', false, 'count', 0)
  );
end;
$$;

create or replace function public.review_catalog()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_active_member() then
    return '[]'::jsonb;
  end if;

  return coalesce((
    select jsonb_agg(entry order by entry->>'name')
    from (
      select jsonb_build_object(
        'kind', 'mission',
        'id', missions.id,
        'slug', missions.slug,
        'name', missions.name,
        'category', missions.category::text,
        'type', missions.type::text,
        'conditions', public.condition_slugs(missions.id),
        'target', missions.target_metric,
        'drugClass', null,
        'score', public.score_for_mission(missions.id)
      ) as entry
      from public.missions
      where missions.status in ('live', 'unlisted')
      union all
      select jsonb_build_object(
        'kind', 'item',
        'id', review_items.id,
        'slug', review_items.slug,
        'name', review_items.name,
        'category', review_items.category::text,
        'type', 'review',
        'conditions', coalesce((
          select jsonb_build_array(conditions.slug)
          from public.conditions
          where conditions.id = review_items.condition_id
        ), '[]'::jsonb),
        'target', coalesce(review_items.target_metric, 'other'),
        'drugClass', case
          when review_items.drug_class is null or review_items.drug_class ilike '%draft%' then null
          else review_items.drug_class
        end,
        'score', public.score_for_item(review_items.id)
      )
      from public.review_items
    ) listed
  ), '[]'::jsonb);
end;
$$;

create or replace function public.review_page(p_kind text, p_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  mission public.missions%rowtype;
  item public.review_items%rowtype;
  found_item boolean := false;
  entry jsonb;
  rating_count integer := 0;
  effects jsonb := '[]'::jsonb;
  stopped_percent numeric;
  cost text;
  mine jsonb;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  if p_kind = 'mission' then
    select * into mission
    from public.missions
    where slug = p_slug
      and status in ('live', 'unlisted');

    if not found then
      return jsonb_build_object('ok', false, 'code', 'missing');
    end if;

    entry := jsonb_build_object(
      'kind', 'mission',
      'id', mission.id,
      'slug', mission.slug,
      'name', mission.name,
      'category', mission.category::text,
      'type', mission.type::text,
      'conditions', public.condition_slugs(mission.id),
      'target', mission.target_metric,
      'drugClass', null,
      'score', public.score_for_mission(mission.id)
    );

    select count(*)::integer into rating_count
    from public.ratings
    join public.enrollments on enrollments.id = ratings.enrollment_id
    where enrollments.mission_id = mission.id
      and ratings.hidden is not true;

    select jsonb_build_object('stars', ratings.stars, 'verified', ratings.verified_numbers)
    into mine
    from public.ratings
    join public.enrollments on enrollments.id = ratings.enrollment_id
    where enrollments.mission_id = mission.id
      and enrollments.member_id = uid
      and ratings.hidden is not true
    order by ratings.created_at desc
    limit 1;

    if rating_count >= 10 then
      select coalesce(jsonb_agg(jsonb_build_object(
        'name', effect_name,
        'percent', percent
      ) order by percent desc, effect_name), '[]'::jsonb)
      into effects
      from (
        select side_effects.effect as effect_name,
          round(100.0 * count(*) / rating_count)::integer as percent
        from public.side_effects
        join public.ratings on ratings.id = side_effects.rating_id
        join public.enrollments on enrollments.id = ratings.enrollment_id
        where enrollments.mission_id = mission.id
          and ratings.hidden is not true
          and length(btrim(side_effects.effect)) > 0
        group by side_effects.effect
        order by percent desc, effect_name
        limit 8
      ) grouped;

      select round(100.0 * count(distinct ratings.id) / rating_count)::integer
      into stopped_percent
      from public.ratings
      join public.enrollments on enrollments.id = ratings.enrollment_id
      join public.side_effects on side_effects.rating_id = ratings.id
      where enrollments.mission_id = mission.id
        and ratings.hidden is not true
        and side_effects.stopped_because_of_it;
    end if;

    cost := case
      when mission.content_review_status = 'approved'
        and mission.content_review_label not ilike '%draft%'
        and mission.estimated_cost is not null
        and mission.estimated_cost not ilike '%draft%'
        and mission.estimated_cost not ilike '%sample%'
      then mission.estimated_cost
      else null
    end;

    return jsonb_build_object(
      'ok', true,
      'item', entry,
      'effectsReady', rating_count >= 10,
      'effects', effects,
      'stoppedPercent', stopped_percent,
      'cost', cost,
      'reviews', coalesce((
        select jsonb_agg(review order by review->>'verified' desc, (review->>'helpful')::integer desc, review->>'createdAt' desc)
        from (
          select jsonb_build_object(
            'id', ratings.id,
            'username', profiles.username,
            'stars', ratings.stars,
            'text', nullif(btrim(ratings.review_text), ''),
            'verified', ratings.verified_numbers,
            'helpful', ratings.helpful_count,
            'mine', ratings.member_id = uid,
            'voted', exists (
              select 1 from public.rating_votes
              where rating_votes.rating_id = ratings.id
                and rating_votes.member_id = uid
            ),
            'createdAt', ratings.created_at
          ) as review
          from public.ratings
          join public.enrollments on enrollments.id = ratings.enrollment_id
          join public.profiles on profiles.id = ratings.member_id
          where enrollments.mission_id = mission.id
            and ratings.hidden is not true
          order by ratings.verified_numbers desc, ratings.helpful_count desc, ratings.created_at desc
          limit 50
        ) listed
      ), '[]'::jsonb),
      'mine', mine
    );
  end if;

  if p_kind = 'item' then
    select * into item from public.review_items where slug = p_slug;
    found_item := found;

    if not found_item then
      return jsonb_build_object('ok', false, 'code', 'missing');
    end if;

    entry := jsonb_build_object(
      'kind', 'item',
      'id', item.id,
      'slug', item.slug,
      'name', item.name,
      'category', item.category::text,
      'type', 'review',
      'conditions', coalesce((
        select jsonb_build_array(conditions.slug)
        from public.conditions
        where conditions.id = item.condition_id
      ), '[]'::jsonb),
      'target', coalesce(item.target_metric, 'other'),
      'drugClass', case
        when item.drug_class is null or item.drug_class ilike '%draft%' then null
        else item.drug_class
      end,
      'score', public.score_for_item(item.id)
    );

    select count(*)::integer into rating_count
    from public.ratings
    where review_item_id = item.id
      and hidden is not true;

    select jsonb_build_object('stars', stars, 'verified', verified_numbers)
    into mine
    from public.ratings
    where review_item_id = item.id
      and member_id = uid
      and hidden is not true
    order by created_at desc
    limit 1;

    if rating_count >= 10 then
      select coalesce(jsonb_agg(jsonb_build_object(
        'name', effect_name,
        'percent', percent
      ) order by percent desc, effect_name), '[]'::jsonb)
      into effects
      from (
        select side_effects.effect as effect_name,
          round(100.0 * count(*) / rating_count)::integer as percent
        from public.side_effects
        join public.ratings on ratings.id = side_effects.rating_id
        where ratings.review_item_id = item.id
          and ratings.hidden is not true
          and length(btrim(side_effects.effect)) > 0
        group by side_effects.effect
        order by percent desc, effect_name
        limit 8
      ) grouped;

      select round(100.0 * count(distinct ratings.id) / rating_count)::integer
      into stopped_percent
      from public.ratings
      join public.side_effects on side_effects.rating_id = ratings.id
      where ratings.review_item_id = item.id
        and ratings.hidden is not true
        and side_effects.stopped_because_of_it;
    end if;

    cost := case
      when item.content_review_status = 'approved'
        and item.content_review_label not ilike '%draft%'
        and item.typical_cost is not null
        and item.typical_cost not ilike '%draft%'
        and item.typical_cost not ilike '%sample%'
      then item.typical_cost
      else null
    end;

    return jsonb_build_object(
      'ok', true,
      'item', entry,
      'effectsReady', rating_count >= 10,
      'effects', effects,
      'stoppedPercent', stopped_percent,
      'cost', cost,
      'reviews', coalesce((
        select jsonb_agg(review order by review->>'verified' desc, (review->>'helpful')::integer desc, review->>'createdAt' desc)
        from (
          select jsonb_build_object(
            'id', ratings.id,
            'username', profiles.username,
            'stars', ratings.stars,
            'text', nullif(btrim(ratings.review_text), ''),
            'verified', ratings.verified_numbers,
            'helpful', ratings.helpful_count,
            'mine', ratings.member_id = uid,
            'voted', exists (
              select 1 from public.rating_votes
              where rating_votes.rating_id = ratings.id
                and rating_votes.member_id = uid
            ),
            'createdAt', ratings.created_at
          ) as review
          from public.ratings
          join public.profiles on profiles.id = ratings.member_id
          where ratings.review_item_id = item.id
            and ratings.hidden is not true
          order by ratings.verified_numbers desc, ratings.helpful_count desc, ratings.created_at desc
          limit 50
        ) listed
      ), '[]'::jsonb),
      'mine', mine
    );
  end if;

  return jsonb_build_object('ok', false, 'code', 'missing');
end;
$$;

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
  point jsonb;
  metric text;
  phase text;
  unit text;
  val numeric;
  measured timestamptz;
  assessment jsonb;
  points jsonb := '[]'::jsonb;
  results jsonb := '[]'::jsonb;
  red_flags jsonb := '[]'::jsonb;
  flag jsonb;
  seen_codes text[] := '{}';
  keys text[];
  has_impossible boolean := false;
  has_unusual boolean := false;
  impossible_message text;
  review text;
  effect jsonb;
  effect_name text;
  has_none boolean := false;
  has_other boolean := false;
  rating_id uuid;
  start_span interval;
  end_span interval;
  follow_gap interval;
  required_gap interval;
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

  if p_points is not null and jsonb_typeof(p_points) = 'array' and jsonb_array_length(p_points) > 0 then
    if jsonb_array_length(p_points) > 4 then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter the before and after numbers only.');
    end if;

    if item.target_metric is null then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'This page cannot take numbers yet.');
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

    select array_agg(item_key order by item_key)
    into keys
    from (
      select distinct entered->>'metric' || ':' || entered->>'phase' as item_key
      from jsonb_array_elements(points) entered
    ) keyed;

    if item.target_metric = 'blood_pressure' then
      if keys is distinct from array['diastolic:end', 'diastolic:start', 'systolic:end', 'systolic:start'] then
        return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter the top and bottom numbers before and after.');
      end if;
    elsif keys is distinct from array[item.target_metric || ':end', item.target_metric || ':start'] then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter the before and after numbers.');
    end if;

    select max((entered->>'measured_at')::timestamptz) - min((entered->>'measured_at')::timestamptz)
    into start_span
    from jsonb_array_elements(points) entered
    where entered->>'phase' = 'start';

    select max((entered->>'measured_at')::timestamptz) - min((entered->>'measured_at')::timestamptz)
    into end_span
    from jsonb_array_elements(points) entered
    where entered->>'phase' = 'end';

    select min((entered->>'measured_at')::timestamptz) filter (where entered->>'phase' = 'end')
      - max((entered->>'measured_at')::timestamptz) filter (where entered->>'phase' = 'start')
    into follow_gap
    from jsonb_array_elements(points) entered;

    if item.target_metric = 'blood_pressure' and (start_span > interval '1 day' or end_span > interval '1 day') then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter the top and bottom numbers from the same reading.');
    end if;

    required_gap := case when item.target_metric = 'blood_pressure' then interval '7 days' else interval '28 days' end;

    if follow_gap is null or follow_gap < required_gap then
      return jsonb_build_object(
        'ok', false,
        'code', 'invalid_readings',
        'message', case
          when item.target_metric = 'blood_pressure' then 'The follow-up needs to be at least a week after the first reading.'
          else 'The follow-up needs to be at least 4 weeks after the first test.'
        end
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
  end if;

  insert into public.ratings (
    member_id,
    review_item_id,
    stars,
    review_text,
    verified_numbers,
    medication_changed,
    share_numbers
  )
  values (
    uid,
    item.id,
    p_stars,
    review,
    jsonb_array_length(points) > 0,
    p_medication_changed,
    coalesce(p_share, false) and jsonb_array_length(points) > 0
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
      null,
      (entered ->> 'value')::numeric,
      (entered ->> 'unit')::public.reading_unit,
      (entered ->> 'measured_at')::timestamptz,
      now()
    from jsonb_array_elements(points) entered;
  end if;

  return jsonb_build_object('ok', true, 'red_flags', red_flags);
end;
$$;

create or replace function public.toggle_helpful(p_rating_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  owner uuid;
  hidden boolean;
  voted boolean;
  helpful integer;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  select ratings.member_id, ratings.hidden
  into owner, hidden
  from public.ratings
  where ratings.id = p_rating_id
  for update;

  if owner is null or hidden then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That review is not available.');
  end if;

  if owner = uid then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'You cannot mark your own review helpful.');
  end if;

  if exists (
    select 1 from public.rating_votes
    where rating_id = p_rating_id and member_id = uid
  ) then
    delete from public.rating_votes
    where rating_id = p_rating_id and member_id = uid;

    update public.ratings
    set helpful_count = greatest(helpful_count - 1, 0)
    where id = p_rating_id
    returning helpful_count into helpful;

    voted := false;
  else
    insert into public.rating_votes (rating_id, member_id)
    values (p_rating_id, uid);

    update public.ratings
    set helpful_count = helpful_count + 1
    where id = p_rating_id
    returning helpful_count into helpful;

    voted := true;
  end if;

  return jsonb_build_object('ok', true, 'helpful', helpful, 'voted', voted);
end;
$$;

revoke all on function public.canonical_reading(text, numeric, text) from public;
revoke all on function public.pooled_change(uuid) from public;
revoke all on function public.item_change(uuid) from public;
revoke all on function public.pooled_stats(uuid, text) from public;
revoke all on function public.item_stats(uuid) from public;
revoke all on function public.score_for_mission(uuid) from public;
revoke all on function public.score_for_item(uuid) from public;
revoke all on function public.review_catalog() from public;
revoke all on function public.review_page(text, text) from public;
revoke all on function public.submit_item_review(uuid, integer, text, boolean, jsonb, boolean, jsonb, boolean) from public;
revoke all on function public.toggle_helpful(uuid) from public;

grant execute on function public.review_catalog() to authenticated;
grant execute on function public.review_page(text, text) to authenticated;
grant execute on function public.submit_item_review(uuid, integer, text, boolean, jsonb, boolean, jsonb, boolean) to authenticated;
grant execute on function public.toggle_helpful(uuid) to authenticated;

notify pgrst, 'reload schema';
