-- Testing project id starts with mwxc and ends with kiyv.
-- Run the Phase 3 reviews migration first. Then paste this whole file into
-- the SQL editor and click Run with nothing highlighted. Safe to re-run.

alter table public.ratings
  add column if not exists mission_id uuid references public.missions (id) on delete cascade;

alter table public.ratings
  drop constraint if exists ratings_one_target;

alter table public.ratings
  add constraint ratings_one_target check (
    (
      (enrollment_id is not null)::integer
      + (review_item_id is not null)::integer
      + (mission_id is not null)::integer
    ) = 1
  );

create unique index if not exists ratings_one_direct_review_per_mission
  on public.ratings (member_id, mission_id)
  where mission_id is not null;

create or replace function public.replace_direct_rating_on_mission_finish()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  finished_mission_id uuid;
begin
  if new.enrollment_id is null then
    return new;
  end if;

  select mission_id into finished_mission_id
  from public.enrollments
  where id = new.enrollment_id and member_id = new.member_id;

  if finished_mission_id is not null then
    delete from public.ratings
    where member_id = new.member_id
      and mission_id = finished_mission_id;
  end if;

  return new;
end;
$$;

drop trigger if exists ratings_replace_direct_on_finish on public.ratings;
create trigger ratings_replace_direct_on_finish
before insert on public.ratings
for each row execute function public.replace_direct_rating_on_mission_finish();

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
  left join public.enrollments on enrollments.id = ratings.enrollment_id
  where (ratings.mission_id = mission.id or enrollments.mission_id = mission.id)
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

create or replace function public.mission_direct_review_data(p_mission_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  if not exists (
    select 1 from public.missions
    where id = p_mission_id and status in ('live', 'unlisted')
  ) then
    return jsonb_build_object('ok', false, 'code', 'missing');
  end if;

  return jsonb_build_object(
    'ok', true,
    'reviews', coalesce((
      select jsonb_agg(review order by (review->>'helpful')::integer desc, review->>'createdAt' desc)
      from (
        select jsonb_build_object(
          'id', ratings.id,
          'username', profiles.username,
          'stars', ratings.stars,
          'text', nullif(btrim(ratings.review_text), ''),
          'verified', false,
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
        where ratings.mission_id = p_mission_id
          and ratings.hidden is not true
        order by ratings.helpful_count desc, ratings.created_at desc
        limit 50
      ) listed
    ), '[]'::jsonb),
    'mine', (
      select jsonb_build_object('stars', ratings.stars, 'verified', false)
      from public.ratings
      where ratings.mission_id = p_mission_id
        and ratings.member_id = uid
        and ratings.hidden is not true
      order by ratings.created_at desc
      limit 1
    )
  );
end;
$$;

create or replace function public.submit_mission_review(
  p_mission_id uuid,
  p_stars integer,
  p_review text,
  p_medication_changed boolean,
  p_effects jsonb,
  p_hidden boolean default false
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
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if not exists (
    select 1 from public.missions
    where id = p_mission_id and status in ('live', 'unlisted')
  ) then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That mission is not available.');
  end if;

  if exists (
    select 1
    from public.ratings
    left join public.enrollments on enrollments.id = ratings.enrollment_id
    where ratings.member_id = uid
      and (ratings.mission_id = p_mission_id or enrollments.mission_id = p_mission_id)
  ) then
    return jsonb_build_object('ok', false, 'code', 'already', 'message', 'You already reviewed this mission.');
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

  insert into public.ratings (
    member_id,
    mission_id,
    stars,
    review_text,
    verified_numbers,
    medication_changed,
    hidden
  )
  values (
    uid,
    p_mission_id,
    p_stars,
    review,
    false,
    p_medication_changed,
    coalesce(p_hidden, false)
  )
  returning id into rating_id;

  for effect in select value from jsonb_array_elements(p_effects)
  loop
    insert into public.side_effects (rating_id, effect, stopped_because_of_it)
    values (
      rating_id,
      btrim(effect ->> 'effect'),
      coalesce((effect ->> 'stopped')::boolean, false)
    );
  end loop;

  return jsonb_build_object('ok', true, 'ratingId', rating_id);
end;
$$;

revoke all on function public.mission_direct_review_data(uuid) from public, anon;
revoke all on function public.submit_mission_review(uuid, integer, text, boolean, jsonb, boolean) from public, anon;
grant execute on function public.mission_direct_review_data(uuid) to authenticated;
grant execute on function public.submit_mission_review(uuid, integer, text, boolean, jsonb, boolean) to authenticated;

notify pgrst, 'reload schema';
