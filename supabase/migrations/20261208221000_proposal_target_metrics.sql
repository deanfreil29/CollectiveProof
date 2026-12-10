-- A proposed challenge can track more than one number, including ApoB.
-- The first selected metric is still stored in target_metric, which the
-- existing result uses. Every selected metric is stored in target_metrics,
-- and a shared reading is linked when it matches any of them.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.
-- If you later re-paste 20261206190000_reading_privacy.sql, paste this file again
-- so shared readings still match every selected metric.

alter table public.missions drop constraint if exists missions_target;
alter table public.missions
  add constraint missions_target
  check (target_metric in ('blood_pressure', 'ldl', 'hdl', 'triglycerides', 'apob', 'weight', 'other'));

alter table public.missions
  add column if not exists target_metrics text[] not null default '{}';

alter table public.missions drop constraint if exists missions_target_metrics_check;
alter table public.missions
  add constraint missions_target_metrics_check
  check (
    cardinality(target_metrics) <= 5
    and target_metrics <@ array['blood_pressure', 'ldl', 'apob', 'triglycerides', 'other']::text[]
  );

update public.missions
set target_metrics = array[target_metric]
where cardinality(target_metrics) = 0
  and target_metric in ('blood_pressure', 'ldl', 'apob', 'triglycerides', 'other');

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
  p_citations text,
  p_targets text[]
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
  allowed text[] := array['blood_pressure', 'ldl', 'apob', 'triglycerides', 'other'];
  chosen text[];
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

  select coalesce(array_agg(metric order by ord), '{}'::text[])
  into chosen
  from unnest(allowed) with ordinality as listed(metric, ord)
  where metric = any (coalesce(p_targets, array[p_target]::text[]));

  if cardinality(chosen) < 1 then
    return jsonb_build_object('ok', false, 'message', 'Choose at least one target.');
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
      target_metrics,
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
      chosen[1],
      chosen,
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
        target_metric = chosen[1],
        target_metrics = chosen,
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
  uuid, uuid, text, text, text, integer, text, text, text, text, text, text, text, text[]
) from public;
grant execute on function public.apply_proposal(
  uuid, uuid, text, text, text, integer, text, text, text, text, text, text, text, text[]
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
          'targets', case
            when cardinality(missions.target_metrics) = 0 then array[missions.target_metric]
            else missions.target_metrics
          end,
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

create or replace function public.staff_queue()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_moderator() then
    return jsonb_build_object('ok', false, 'code', 'forbidden', 'message', 'This page is for reviewers.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'experiments', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', missions.id,
        'name', missions.name,
        'slug', missions.slug,
        'what', missions.instructions,
        'amount', missions.amount_note,
        'days', missions.duration_days,
        'target', missions.target_metric,
        'targets', case
          when cardinality(missions.target_metrics) = 0 then array[missions.target_metric]
          else missions.target_metrics
        end,
        'source', missions.idea_source,
        'lane', missions.triage_lane,
        'reason', missions.triage_reason,
        'reasoning', missions.science_note,
        'sources', coalesce(missions.sources, '[]'::jsonb),
        'conditions', public.condition_slugs(missions.id),
        'proposer', profiles.username,
        'createdAt', missions.created_at
      ) order by missions.created_at)
      from public.missions
      join public.profiles on profiles.id = missions.proposer_id
      where missions.type = 'community'
        and missions.status = 'draft'
    ), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', events.id,
        'name', events.name,
        'startsAt', events.starts_at,
        'officialUrl', events.official_url,
        'status', events.status,
        'note', events.staff_note
      ) order by events.starts_at)
      from public.events
      where events.status = 'pending_review'
        or (events.status = 'live' and nullif(btrim(events.official_url), '') is null)
    ), '[]'::jsonb),
    'reviews', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', ratings.id,
        'text', ratings.review_text,
        'stars', ratings.stars,
        'username', profiles.username,
        'reason', ratings.hold_reason,
        'createdAt', ratings.created_at,
        'targetName', coalesce(missions.name, review_items.name, 'Rating')
      ) order by ratings.created_at)
      from public.ratings
      join public.profiles on profiles.id = ratings.member_id
      left join public.enrollments on enrollments.id = ratings.enrollment_id
      left join public.missions on missions.id = enrollments.mission_id
      left join public.review_items on review_items.id = ratings.review_item_id
      where ratings.hidden is true
        and ratings.hold_reason is not null
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.staff_queue() from public, anon, authenticated;
grant execute on function public.staff_queue() to authenticated;

create or replace function public.save_logged_readings(
  p_readings jsonb,
  p_confirm_unusual boolean,
  p_keep_private boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  uid uuid := auth.uid();
  saved jsonb;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  saved := public.save_readings(null, p_readings, p_confirm_unusual);

  if coalesce((saved ->> 'ok')::boolean, false) is not true then
    return saved;
  end if;

  if coalesce(p_keep_private, false) then
    update public.readings
    set keep_private = true,
        link_mode = 'private'
    where readings.member_id = uid
      and readings.enrollment_id is null
      and readings.entered_at = now();
    return saved;
  end if;

  insert into public.reading_enrollments (reading_id, enrollment_id)
  select readings.id, enrollments.id
  from public.readings
  join public.enrollments
    on enrollments.member_id = uid
   and enrollments.status = 'active'
  join public.missions on missions.id = enrollments.mission_id
  where readings.member_id = uid
    and readings.enrollment_id is null
    and readings.entered_at = now()
    and (
      (
        readings.metric in ('systolic', 'diastolic')
        and (
          missions.target_metric = 'blood_pressure'
          or 'blood_pressure' = any (missions.target_metrics)
        )
      )
      or readings.metric::text = missions.target_metric
      or readings.metric::text = any (missions.target_metrics)
    )
  on conflict do nothing;

  update public.readings
  set link_mode = 'selected'
  where readings.member_id = uid
    and readings.enrollment_id is null
    and readings.link_mode = 'window'
    and readings.entered_at = now()
    and exists (
      select 1
      from public.reading_enrollments linked
      where linked.reading_id = readings.id
    );

  return saved;
end;
$fn$;

revoke all on function public.save_logged_readings(jsonb, boolean, boolean) from public, anon;
grant execute on function public.save_logged_readings(jsonb, boolean, boolean) to authenticated, service_role;

notify pgrst, 'reload schema';
