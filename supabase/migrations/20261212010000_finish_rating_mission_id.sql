-- Leaving or finishing a challenge inserts a rating. Testing never got
-- ratings.mission_id, but a trigger still deletes by that column and throws.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.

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
  has_direct boolean;
begin
  if new.enrollment_id is null then
    return new;
  end if;

  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'ratings'
      and column_name = 'mission_id'
  ) into has_direct;

  if not has_direct then
    return new;
  end if;

  select mission_id into finished_mission_id
  from public.enrollments
  where id = new.enrollment_id and member_id = new.member_id;

  if finished_mission_id is not null then
    execute
      'delete from public.ratings where member_id = $1 and mission_id = $2'
      using new.member_id, finished_mission_id;
  end if;

  return new;
end;
$$;

drop trigger if exists ratings_replace_direct_on_finish on public.ratings;
create trigger ratings_replace_direct_on_finish
before insert on public.ratings
for each row execute function public.replace_direct_rating_on_mission_finish();

create or replace function public.finish_mission(
  p_enrollment_id uuid,
  p_outcome text,
  p_stars integer,
  p_review text,
  p_stopped_reason text,
  p_medication_changed boolean,
  p_effects jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  enrollment public.enrollments%rowtype;
  review text;
  reason text;
  entered jsonb;
  effect_name text;
  rating_id uuid;
  tag public.result_tag;
  has_other boolean := false;
  has_none boolean := false;
  verified boolean;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if p_outcome not in ('completed', 'ended_early') then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose whether you finished or stopped early.');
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

  reason := nullif(btrim(coalesce(p_stopped_reason, '')), '');
  if p_outcome = 'ended_early' and (reason is null or char_length(reason) > 500) then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Say what stopped you, in a short note.');
  end if;

  if p_outcome = 'completed' then
    reason := null;
  end if;

  if p_effects is null or jsonb_typeof(p_effects) <> 'array' or jsonb_array_length(p_effects) = 0 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose None or describe what you noticed.');
  end if;

  if jsonb_array_length(p_effects) > 6 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose up to 6 side effects.');
  end if;

  for entered in select value from jsonb_array_elements(p_effects)
  loop
    effect_name := nullif(btrim(coalesce(entered ->> 'effect', '')), '');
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

  select * into enrollment
  from public.enrollments
  where id = p_enrollment_id
    and member_id = uid
  for update;

  if not found or enrollment.status <> 'active' then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That mission is not active.');
  end if;

  if exists (
    select 1
    from public.enrollments other
    where other.member_id = uid
      and other.id <> enrollment.id
      and other.started_at < now()
      and coalesce(other.ended_at, now()) > enrollment.started_at
  ) then
    tag := 'combo';
  else
    tag := 'clean';
  end if;

  verified := exists (
    select 1
    from public.readings
    where member_id = uid
      and measured_at >= enrollment.started_at - interval '30 days'
      and measured_at <= now()
  );

  select id into rating_id
  from public.ratings
  where enrollment_id = enrollment.id
  for update;

  if rating_id is null then
    insert into public.ratings (
      member_id,
      enrollment_id,
      stars,
      review_text,
      verified_numbers,
      stopped_reason,
      medication_changed
    )
    values (uid, enrollment.id, p_stars, review, verified, reason, p_medication_changed)
    returning id into rating_id;
  else
    update public.ratings
    set
      stars = p_stars,
      review_text = review,
      verified_numbers = verified,
      stopped_reason = reason,
      medication_changed = p_medication_changed
    where id = rating_id;

    delete from public.side_effects where side_effects.rating_id = rating_id;
  end if;

  insert into public.side_effects (rating_id, effect, stopped_because_of_it)
  select
    rating_id,
    btrim(entered ->> 'effect'),
    coalesce((entered ->> 'stopped')::boolean, false) and lower(btrim(entered ->> 'effect')) <> 'none'
  from jsonb_array_elements(p_effects) as entered;

  update public.enrollments
  set
    status = p_outcome::public.enrollment_status,
    ended_at = now(),
    result_tag = tag
  where id = enrollment.id;

  update public.enrollments other
  set result_tag = 'combo'
  where other.member_id = uid
    and other.id <> enrollment.id
    and other.result_tag = 'clean'
    and other.started_at < now()
    and coalesce(other.ended_at, now()) > enrollment.started_at;

  return jsonb_build_object('ok', true, 'resultTag', tag);
end;
$$;

revoke all on function public.finish_mission(uuid, text, integer, text, text, boolean, jsonb) from public;
grant execute on function public.finish_mission(uuid, text, integer, text, text, boolean, jsonb) to authenticated;

notify pgrst, 'reload schema';
