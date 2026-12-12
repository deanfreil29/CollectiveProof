-- Leave/finish still fails if finish_mission uses INSERT...SELECT with a
-- name that matches side_effects.effect. This rewrite inserts with VALUES
-- and #variable_conflict use_variable. Paste the whole file into the
-- testing project (id starts with mwxc and ends with kiyv). Click Run with
-- nothing highlighted. You should see a row: finish_mission updated.
-- Safe to re-run.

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
#variable_conflict use_variable
declare
  uid uuid := auth.uid();
  enrollment public.enrollments%rowtype;
  review_body text;
  stop_reason text;
  effect_item jsonb;
  effect_name text;
  new_rating_id uuid;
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

  review_body := nullif(btrim(coalesce(p_review, '')), '');
  if review_body is not null and char_length(review_body) > 2000 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Keep the review under 2,000 characters.');
  end if;

  stop_reason := nullif(btrim(coalesce(p_stopped_reason, '')), '');
  if p_outcome = 'ended_early' and (stop_reason is null or char_length(stop_reason) > 500) then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Say what stopped you, in a short note.');
  end if;

  if p_outcome = 'completed' then
    stop_reason := null;
  end if;

  if p_effects is null or jsonb_typeof(p_effects) <> 'array' or jsonb_array_length(p_effects) = 0 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose None or describe what you noticed.');
  end if;

  if jsonb_array_length(p_effects) > 6 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose up to 6 side effects.');
  end if;

  for effect_item in
    select elem from jsonb_array_elements(p_effects) as effect_rows(elem)
  loop
    effect_name := nullif(btrim(coalesce(effect_item ->> 'effect', '')), '');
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

  select ratings.id into new_rating_id
  from public.ratings
  where ratings.enrollment_id = enrollment.id
  for update;

  if new_rating_id is null then
    insert into public.ratings (
      member_id,
      enrollment_id,
      stars,
      review_text,
      verified_numbers,
      stopped_reason,
      medication_changed
    )
    values (uid, enrollment.id, p_stars, review_body, verified, stop_reason, p_medication_changed)
    returning ratings.id into new_rating_id;
  else
    update public.ratings
    set
      stars = p_stars,
      review_text = review_body,
      verified_numbers = verified,
      stopped_reason = stop_reason,
      medication_changed = p_medication_changed
    where ratings.id = new_rating_id;

    delete from public.side_effects where side_effects.rating_id = new_rating_id;
  end if;

  for effect_item in
    select elem from jsonb_array_elements(p_effects) as effect_rows(elem)
  loop
    insert into public.side_effects (rating_id, effect, stopped_because_of_it)
    values (
      new_rating_id,
      btrim(effect_item ->> 'effect'),
      coalesce((effect_item ->> 'stopped')::boolean, false)
        and lower(btrim(effect_item ->> 'effect')) <> 'none'
    );
  end loop;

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

select 'finish_mission updated' as status;
