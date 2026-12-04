-- Toggle off an accidental Mark Complete day, and enrich challenge proposals:
-- blood pressure / cholesterol / both, plus reasoning and cited sources.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.

-- Mark done can now unmark ------------------------------------------------------------

create or replace function public.mark_done(p_enrollment_id uuid, p_today date)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  mission uuid;
  checked integer := 0;
  existing_done boolean;
  existing_skipped boolean;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if p_today is null or p_today < current_date - 1 or p_today > current_date + 1 then
    return jsonb_build_object('ok', false, 'code', 'bad_date', 'message', 'That date does not look right.');
  end if;

  select mission_id into mission
  from public.enrollments
  where id = p_enrollment_id and member_id = uid and status = 'active'
  for update;

  if mission is null then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That mission is not active.');
  end if;

  select daily_logs.done, daily_logs.skipped
  into existing_done, existing_skipped
  from public.daily_logs
  where enrollment_id = p_enrollment_id
    and log_date = p_today;

  if existing_skipped then
    return jsonb_build_object('ok', false, 'code', 'skipped', 'message', 'Today is a skip, so it is not marked done.');
  end if;

  if existing_done then
    delete from public.daily_logs
    where enrollment_id = p_enrollment_id
      and log_date = p_today
      and done
      and not skipped;

    checked := public.challenge_checked_in_today(mission, p_today);

    return jsonb_build_object('ok', true, 'done', false, 'checkedInToday', checked);
  end if;

  insert into public.daily_logs (enrollment_id, log_date)
  values (p_enrollment_id, p_today)
  on conflict (enrollment_id, log_date) do nothing;

  checked := public.challenge_checked_in_today(mission, p_today);

  return jsonb_build_object('ok', true, 'done', true, 'checkedInToday', checked);
end;
$$;

revoke all on function public.mark_done(uuid, date) from public;
grant execute on function public.mark_done(uuid, date) to authenticated;

-- Leave challenge: end enrollment even if a rating row already exists -----------------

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
  effect jsonb;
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

    delete from public.side_effects where rating_id = rating_id;
  end if;

  insert into public.side_effects (rating_id, effect, stopped_because_of_it)
  select
    rating_id,
    btrim(effect ->> 'effect'),
    coalesce((effect ->> 'stopped')::boolean, false) and lower(btrim(effect ->> 'effect')) <> 'none'
  from jsonb_array_elements(p_effects) as effect;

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

-- Propose: both conditions + reasoning + citations ------------------------------------

drop function if exists public.apply_proposal(uuid, uuid, text, text, text, integer, text, text, text, text, text);

create or replace function public.apply_proposal(
  p_member_id uuid,
  p_mission_id uuid,
  p_name text,
  p_what text,
  p_amount text,
  p_days integer,
  p_target text,
  p_source text,
  p_condition text,
  p_lane text,
  p_reason text,
  p_reasoning text,
  p_citations text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  mission public.missions%rowtype;
  next_status public.mission_status;
  next_slug text;
  base text;
  n integer := 1;
  pending_count integer;
  clean_name text := btrim(coalesce(p_name, ''));
  clean_what text := btrim(coalesce(p_what, ''));
  clean_amount text := btrim(coalesce(p_amount, ''));
  clean_reason text := left(btrim(coalesce(p_reason, '')), 400);
  clean_reasoning text := nullif(btrim(coalesce(p_reasoning, '')), '');
  clean_citations text := nullif(btrim(coalesce(p_citations, '')), '');
  source_rows jsonb := '[]'::jsonb;
  line text;
  label text;
  url text;
  condition_slugs text[];
begin
  if auth.role() is distinct from 'service_role' then
    return jsonb_build_object('ok', false, 'message', 'That action is not available.');
  end if;

  if not exists (
    select 1 from public.profiles
    where id = p_member_id and suspended_at is null
  ) then
    return jsonb_build_object('ok', false, 'message', 'Sign in to continue.');
  end if;

  if char_length(clean_name) < 3 or char_length(clean_name) > 80 then
    return jsonb_build_object('ok', false, 'message', 'Name the experiment in 3 to 80 characters.');
  end if;

  if char_length(clean_what) < 10 or char_length(clean_what) > 1000 then
    return jsonb_build_object('ok', false, 'message', 'Say what to do in 10 to 1000 characters.');
  end if;

  if char_length(clean_amount) < 1 or char_length(clean_amount) > 200 then
    return jsonb_build_object('ok', false, 'message', 'Say how much or how often.');
  end if;

  if clean_reasoning is null or char_length(clean_reasoning) < 20 or char_length(clean_reasoning) > 2000 then
    return jsonb_build_object('ok', false, 'message', 'Explain why this should help, in 20 to 2,000 characters.');
  end if;

  if clean_citations is null or char_length(clean_citations) < 8 or char_length(clean_citations) > 4000 then
    return jsonb_build_object('ok', false, 'message', 'Cite at least one study or source (8 to 4,000 characters).');
  end if;

  if p_days is null or p_days < 1 or p_days > 3650 then
    return jsonb_build_object('ok', false, 'message', 'Choose a length between 1 day and 10 years.');
  end if;

  if p_target not in ('blood_pressure', 'ldl', 'triglycerides', 'other') then
    return jsonb_build_object('ok', false, 'message', 'Choose a target.');
  end if;

  if p_source not in ('study', 'doctor', 'article', 'personal') then
    return jsonb_build_object('ok', false, 'message', 'Choose where the idea came from.');
  end if;

  if p_condition not in ('blood_pressure', 'cholesterol', 'both') then
    return jsonb_build_object('ok', false, 'message', 'Choose blood pressure, cholesterol, or both.');
  end if;

  if p_lane not in ('green', 'yellow', 'red') or clean_reason = '' then
    return jsonb_build_object('ok', false, 'message', 'The check did not finish with a result.');
  end if;

  condition_slugs := case p_condition
    when 'both' then array['blood_pressure', 'cholesterol']
    else array[p_condition]
  end;

  if (
    select count(*)::integer
    from public.conditions
    where slug = any (condition_slugs)
  ) <> cardinality(condition_slugs) then
    return jsonb_build_object('ok', false, 'message', 'That condition is not available.');
  end if;

  for line in
    select btrim(value)
    from unnest(string_to_array(replace(clean_citations, E'\r\n', E'\n'), E'\n')) as value
    where btrim(value) <> ''
  loop
    if position('|' in line) > 0 then
      label := btrim(split_part(line, '|', 1));
      url := nullif(btrim(split_part(line, '|', 2)), '');
    elsif line ~* '^https?://'
    then
      label := left(line, 120);
      url := left(line, 500);
    else
      label := left(line, 200);
      url := null;
    end if;

    if label = '' then
      continue;
    end if;

    if url is not null and url !~* '^https?://' then
      url := null;
    end if;

    source_rows := source_rows || jsonb_build_array(
      jsonb_build_object('label', left(label, 200), 'url', url)
    );

    if jsonb_array_length(source_rows) >= 12 then
      exit;
    end if;
  end loop;

  if jsonb_array_length(source_rows) = 0 then
    return jsonb_build_object('ok', false, 'message', 'Cite at least one study or source.');
  end if;

  next_status := case p_lane
    when 'green' then 'unlisted'::public.mission_status
    when 'yellow' then 'draft'::public.mission_status
    else 'rejected'::public.mission_status
  end;

  if p_mission_id is not null then
    select * into mission
    from public.missions
    where id = p_mission_id
      and proposer_id = p_member_id
      and type = 'community';

    if not found then
      return jsonb_build_object('ok', false, 'message', 'That proposal was not found.');
    end if;

    if mission.status not in ('draft', 'unlisted') then
      return jsonb_build_object('ok', false, 'message', 'This proposal can no longer be edited.');
    end if;
  end if;

  if next_status = 'draft' and (p_mission_id is null or mission.status is distinct from 'draft') then
    select count(*)::integer into pending_count
    from public.missions
    where proposer_id = p_member_id
      and type = 'community'
      and status = 'draft';

    if pending_count >= 3 then
      return jsonb_build_object('ok', false, 'message', 'You can have 3 proposals waiting for review at once.');
    end if;
  end if;

  if p_mission_id is null then
    base := public.slugify(clean_name);
    next_slug := base;

    while exists (select 1 from public.missions where slug = next_slug) loop
      n := n + 1;
      next_slug := left(base, 54) || '-' || n::text;
      if n > 30 then
        next_slug := left(base, 48) || '-' || substr(md5(clock_timestamp()::text), 1, 8);
        exit;
      end if;
    end loop;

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
      amount_note,
      idea_source,
      science_grade,
      science_note,
      sources,
      status,
      proposer_id,
      triage_lane,
      triage_reason
    ) values (
      next_slug,
      clean_name,
      'community',
      'lifestyle',
      array['community']::text[],
      p_target,
      clean_what,
      jsonb_build_array(clean_what, clean_reasoning),
      p_days,
      clean_amount,
      p_source,
      'not_yet_studied'::public.science_grade,
      clean_reasoning,
      source_rows,
      next_status,
      p_member_id,
      p_lane,
      clean_reason
    )
    returning * into mission;
  else
    update public.missions
    set name = clean_name,
        target_metric = p_target,
        instructions = clean_what,
        how_it_works = jsonb_build_array(clean_what, clean_reasoning),
        duration_days = p_days,
        amount_note = clean_amount,
        idea_source = p_source,
        science_note = clean_reasoning,
        sources = source_rows,
        status = next_status,
        triage_lane = p_lane,
        triage_reason = clean_reason,
        science_grade = 'not_yet_studied'::public.science_grade
    where id = mission.id
    returning * into mission;
  end if;

  delete from public.mission_conditions where mission_id = mission.id;

  insert into public.mission_conditions (mission_id, condition_id)
  select mission.id, conditions.id
  from public.conditions
  where conditions.slug = any (condition_slugs);

  return jsonb_build_object(
    'ok', true,
    'lane', p_lane,
    'status', mission.status,
    'slug', mission.slug,
    'missionId', mission.id,
    'reason', clean_reason
  );
end;
$$;

revoke all on function public.apply_proposal(
  uuid, uuid, text, text, text, integer, text, text, text, text, text, text, text
) from public;
grant execute on function public.apply_proposal(
  uuid, uuid, text, text, text, integer, text, text, text, text, text, text, text
) to service_role;

create or replace function public.my_proposals()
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

  return jsonb_build_object(
    'ok', true,
    'notes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', notes.id,
        'body', notes.body,
        'href', notes.href
      ) order by notes.created_at desc)
      from public.notifications notes
      where notes.member_id = uid
        and notes.read_at is null
    ), '[]'::jsonb),
    'proposals', coalesce((
      select jsonb_agg(item order by item->>'createdAt' desc)
      from (
        select jsonb_build_object(
          'id', missions.id,
          'slug', missions.slug,
          'name', missions.name,
          'status', missions.status,
          'lane', missions.triage_lane,
          'reason', missions.triage_reason,
          'createdAt', missions.created_at,
          'memberCount', (
            select count(distinct enrollments.member_id)::integer
            from public.enrollments
            where enrollments.mission_id = missions.id
          ),
          'what', missions.instructions,
          'amount', coalesce(missions.amount_note, ''),
          'days', missions.duration_days,
          'target', missions.target_metric,
          'source', coalesce(missions.idea_source, 'personal'),
          'reasoning', coalesce(missions.science_note, ''),
          'citations', coalesce((
            select string_agg(
              case
                when nullif(src ->> 'url', '') is null then src ->> 'label'
                else (src ->> 'label') || ' | ' || (src ->> 'url')
              end,
              E'\n'
              order by ordinality
            )
            from jsonb_array_elements(coalesce(missions.sources, '[]'::jsonb)) with ordinality as src
          ), ''),
          'condition', case
            when public.condition_slugs(missions.id) @> '["blood_pressure","cholesterol"]'::jsonb
              then 'both'
            else coalesce(public.condition_slugs(missions.id)->>0, 'blood_pressure')
          end,
          'score', public.score_for_mission(missions.id)
        ) as item
        from public.missions
        where missions.proposer_id = uid
          and missions.type = 'community'
      ) listed
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.my_proposals() from public;
grant execute on function public.my_proposals() to authenticated;
