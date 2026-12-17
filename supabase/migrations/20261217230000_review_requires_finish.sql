-- Proof Board challenge reviews that use ratings.mission_id were open to any
-- signed-in member. Only people who finished or left the challenge may review.
-- Paste this whole file into the testing project (id starts with mwxc and ends
-- with kiyv), click Run with nothing highlighted, then the live project.
-- Safe to re-run.

create or replace function public.member_finished_or_left_mission(p_member_id uuid, p_mission_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.enrollments
    where member_id = p_member_id
      and mission_id = p_mission_id
      and status in ('completed', 'ended_early')
  );
$$;

revoke all on function public.member_finished_or_left_mission(uuid, uuid) from public, anon;
grant execute on function public.member_finished_or_left_mission(uuid, uuid) to authenticated;

create or replace function public.ratings_require_finished_mission()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.mission_id is null or new.enrollment_id is not null then
    return new;
  end if;

  if public.member_finished_or_left_mission(new.member_id, new.mission_id) then
    return new;
  end if;

  raise exception 'Finish or leave this challenge before reviewing.'
    using errcode = 'P0001';
end;
$$;

drop trigger if exists ratings_require_finished_mission on public.ratings;
create trigger ratings_require_finished_mission
before insert on public.ratings
for each row execute function public.ratings_require_finished_mission();

create or replace function public.submit_mission_review(
  p_mission_id uuid,
  p_stars integer,
  p_review text,
  p_medication_changed boolean,
  p_effects jsonb,
  p_hidden boolean default false,
  p_share boolean default false,
  p_points jsonb default '[]'::jsonb,
  p_confirm_unusual boolean default false,
  p_bp_medication_changed boolean default null,
  p_cholesterol_medication_changed boolean default null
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
  parsed jsonb;
  points jsonb := '[]'::jsonb;
  outcome jsonb;
  red_flags jsonb := '[]'::jsonb;
  share boolean := false;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if not exists (
    select 1 from public.missions
    where id = p_mission_id and status in ('live', 'unlisted')
  ) then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That challenge is not available.');
  end if;

  if not public.member_finished_or_left_mission(uid, p_mission_id) then
    return jsonb_build_object(
      'ok', false,
      'code', 'not_complete',
      'message', 'Finish or leave this challenge before reviewing.'
    );
  end if;

  if exists (
    select 1
    from public.ratings
    left join public.enrollments on enrollments.id = ratings.enrollment_id
    where ratings.member_id = uid
      and (ratings.mission_id = p_mission_id or enrollments.mission_id = p_mission_id)
  ) then
    return jsonb_build_object('ok', false, 'code', 'already', 'message', 'You already reviewed this challenge.');
  end if;

  if p_stars is null or p_stars < 1 or p_stars > 5 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose a star rating from 1 to 5.');
  end if;

  if p_medication_changed is null
    and p_bp_medication_changed is null
    and p_cholesterol_medication_changed is null
  then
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

  parsed := public.normalize_review_points(coalesce(p_points, '[]'::jsonb), p_confirm_unusual);

  if coalesce((parsed ->> 'ok')::boolean, false) is not true then
    return parsed;
  end if;

  points := coalesce(parsed -> 'points', '[]'::jsonb);
  outcome := parsed -> 'outcome';
  if outcome is null or jsonb_typeof(outcome) <> 'object' then
    outcome := null;
  end if;
  red_flags := coalesce(parsed -> 'red_flags', '[]'::jsonb);
  share := coalesce(p_share, false) and jsonb_array_length(points) > 0;

  insert into public.ratings (
    member_id,
    mission_id,
    stars,
    review_text,
    verified_numbers,
    medication_changed,
    share_numbers,
    member_outcome,
    hidden,
    bp_medication_changed,
    cholesterol_medication_changed
  )
  values (
    uid,
    p_mission_id,
    p_stars,
    review,
    jsonb_array_length(points) > 0,
    public.paired_medication_changed(p_medication_changed, p_bp_medication_changed, p_cholesterol_medication_changed),
    share,
    outcome,
    coalesce(p_hidden, false),
    p_bp_medication_changed,
    p_cholesterol_medication_changed
  )
  returning id into rating_id;

  for effect in select value from jsonb_array_elements(p_effects)
  loop
    insert into public.side_effects (rating_id, effect, stopped_because_of_it)
    values (
      rating_id,
      btrim(effect ->> 'effect'),
      coalesce((effect ->> 'stopped')::boolean, false) and lower(btrim(effect ->> 'effect')) <> 'none'
    );
  end loop;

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
      'review',
      (entered ->> 'value')::numeric,
      (entered ->> 'unit')::public.reading_unit,
      (entered ->> 'measured_at')::timestamptz,
      now()
    from jsonb_array_elements(points) entered;

    if exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'readings'
        and column_name = 'keep_private'
    ) then
      update public.readings
      set keep_private = not share
      where member_id = uid
        and metric_label = 'review'
        and entered_at = now();
    end if;
  end if;

  return jsonb_build_object('ok', true, 'ratingId', rating_id, 'red_flags', red_flags);
end;
$$;

revoke all on function public.submit_mission_review(uuid, integer, text, boolean, jsonb, boolean, boolean, jsonb, boolean, boolean, boolean) from public, anon;
grant execute on function public.submit_mission_review(uuid, integer, text, boolean, jsonb, boolean, boolean, jsonb, boolean, boolean, boolean) to authenticated;

notify pgrst, 'reload schema';
