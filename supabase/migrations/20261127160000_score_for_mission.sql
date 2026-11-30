-- Proof Board scores. review_catalog calls score_for_mission for every challenge.
-- A missing column inside that function hides every challenge and review item.
-- The testing database has no ratings.mission_id column, so this function
-- counts direct mission reviews only when that column exists.
-- Science outcome columns are added here when they are missing.
-- Draft and sample labels are not returned as outcomes. No rows are seeded.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens.
-- Click Run with nothing highlighted. Safe to re-run.

alter table public.missions
  add column if not exists science_outcome_label text,
  add column if not exists science_outcome_rank numeric;

alter table public.missions
  drop constraint if exists missions_science_outcome_label;

alter table public.missions
  add constraint missions_science_outcome_label
  check (
    science_outcome_label is null
    or char_length(btrim(science_outcome_label)) between 1 and 80
  );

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
    'combo', public.pooled_stats(mission.id, 'combo')
  );
end;
$$;

notify pgrst, 'reload schema';
