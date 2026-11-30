-- Phase 5: Learn guides.
-- Testing project only: the id starts with mwxc and ends with kiyv.
-- Run the Phase 4 file first if you have not. Then paste this whole file
-- and click Run with nothing highlighted. Safe to run again.
-- Sample guides are drafts. They stay off the public page until a reviewer
-- replaces the draft wording and publishes them from the review desk.

create or replace function public.staff_learn_articles()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'code', 'forbidden', 'message', 'This page is for admins.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'articles', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', articles.id,
        'title', articles.title,
        'section', articles.section,
        'body', articles.body,
        'credit', coalesce(articles.reviewer_credit, ''),
        'reviewed', articles.last_reviewed,
        'published', articles.published,
        'keyNumber', coalesce(articles.key_number, ''),
        'bottomLine', coalesce(articles.bottom_line, ''),
        'minutes', articles.minutes,
        'actionType', coalesce(articles.action_type, ''),
        'actionTarget', coalesce(articles.action_target, ''),
        'condition', coalesce(conditions.slug, 'both'),
        'sources', coalesce((
          select string_agg(
            case
              when source->>'label' = source->>'url' then source->>'url'
              else source->>'label' || ' | ' || source->>'url'
            end,
            E'\n'
          )
          from jsonb_array_elements(articles.sources) as source
        ), '')
      ) order by articles.updated_at desc)
      from public.articles
      left join public.conditions on conditions.id = articles.condition_id
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.staff_save_learn_article(
  p_id uuid,
  p_title text,
  p_section text,
  p_body text,
  p_credit text,
  p_reviewed date,
  p_publish boolean,
  p_key text,
  p_bottom text,
  p_minutes integer,
  p_sources jsonb,
  p_action text,
  p_target text,
  p_condition text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  article_title text := btrim(coalesce(p_title, ''));
  article_body text := btrim(coalesce(p_body, ''));
  reviewer text := btrim(coalesce(p_credit, ''));
  key_text text := btrim(coalesce(p_key, ''));
  bottom_text text := btrim(coalesce(p_bottom, ''));
  action_kind text := btrim(coalesce(p_action, ''));
  action_target text := btrim(coalesce(p_target, ''));
  condition_slug text := nullif(btrim(coalesce(p_condition, '')), '');
  condition_uuid uuid;
  source_rows jsonb := '[]'::jsonb;
  source_count integer := 0;
  combined text;
  base text;
  next_slug text;
  n integer := 1;
  kind text;
  target_slug text;
  saved uuid;
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'message', 'This page is for admins.');
  end if;

  if p_section not in ('start_here', 'mission_guide', 'meds_procedures', 'myth_vs_fact') then
    return jsonb_build_object('ok', false, 'message', 'Choose a section.');
  end if;

  if char_length(article_title) < 3 or char_length(article_title) > 120 or char_length(article_body) < 20 then
    return jsonb_build_object('ok', false, 'message', 'Add a title and a short article.');
  end if;

  if condition_slug is not null and condition_slug <> 'both' then
    select id into condition_uuid from public.conditions where slug = condition_slug;
    if condition_uuid is null then
      return jsonb_build_object('ok', false, 'message', 'Choose blood pressure, cholesterol, or both.');
    end if;
  else
    condition_uuid := null;
  end if;

  if action_kind <> '' and action_kind not in ('start_mission', 'see_reviews') then
    return jsonb_build_object('ok', false, 'message', 'Choose an action.');
  end if;

  select coalesce(jsonb_agg(jsonb_build_object('label', label, 'url', url)), '[]'::jsonb), count(*)::integer
  into source_rows, source_count
  from (
    select
      left(btrim(coalesce(nullif(item->>'label', ''), item->>'url', 'Source')), 120) as label,
      btrim(item->>'url') as url
    from jsonb_array_elements(coalesce(p_sources, '[]'::jsonb)) as item
  ) as source
  where source.url ~ '^https://' and char_length(source.url) <= 300;

  if p_publish then
    if char_length(reviewer) < 2 or p_reviewed is null then
      return jsonb_build_object('ok', false, 'message', 'Add the reviewer credit and the last-reviewed date before publishing.');
    end if;

    if char_length(key_text) < 3 or char_length(key_text) > 160 or char_length(bottom_text) < 3 or char_length(bottom_text) > 500 then
      return jsonb_build_object('ok', false, 'message', 'Add the key number and a bottom line before publishing.');
    end if;

    if p_minutes is null or p_minutes < 1 or p_minutes > 30 then
      return jsonb_build_object('ok', false, 'message', 'Add a read time between 1 and 30 minutes.');
    end if;

    if source_count < 1 then
      return jsonb_build_object('ok', false, 'message', 'Add at least one https source before publishing.');
    end if;

    if action_kind = '' or action_target = '' then
      return jsonb_build_object('ok', false, 'message', 'Every guide needs an action before it can be published.');
    end if;

    combined := concat_ws(' ', article_title, article_body, key_text, bottom_text, reviewer);
    if combined ~* 'draft|sample' then
      return jsonb_build_object('ok', false, 'message', 'Replace the draft wording before publishing.');
    end if;

    if combined ~* '(stop|discontinue|quit|taper|halve).{0,80}(prescription|prescribed|medication|medicine|statin|dose)'
       and combined !~* 'do not (stop|discontinue|change|quit)' then
      return jsonb_build_object('ok', false, 'message', 'Take out any line that tells people to change a prescription.');
    end if;

    if action_kind = 'start_mission' then
      if action_target !~ '^[a-z0-9-]+$'
         or not exists (
           select 1 from public.missions
           where slug = action_target and status in ('live', 'unlisted')
         ) then
        return jsonb_build_object('ok', false, 'message', 'That mission is not available to start.');
      end if;
    elsif action_target !~ '^(mission|item)/[a-z0-9-]+$' then
      return jsonb_build_object('ok', false, 'message', 'Use mission/slug or item/slug for a review link.');
    else
      kind := split_part(action_target, '/', 1);
      target_slug := split_part(action_target, '/', 2);
      if kind = 'mission' and (
        target_slug !~ '^[a-z0-9-]+$'
        or not exists (select 1 from public.missions where slug = target_slug and status in ('live', 'unlisted'))
      ) then
        return jsonb_build_object('ok', false, 'message', 'That review page was not found.');
      elsif kind = 'item' and (
        target_slug !~ '^[a-z0-9-]+$'
        or not exists (select 1 from public.review_items where slug = target_slug)
      ) then
        return jsonb_build_object('ok', false, 'message', 'That review page was not found.');
      elsif kind not in ('mission', 'item') then
        return jsonb_build_object('ok', false, 'message', 'Use mission/slug or item/slug for a review link.');
      end if;
    end if;
  end if;

  if p_id is null then
    base := left(trim(both '-' from regexp_replace(lower(article_title), '[^a-z0-9]+', '-', 'g')), 54);
    if base is null or char_length(base) < 3 then
      base := 'guide';
    end if;
    next_slug := base;
    while exists (select 1 from public.articles where slug = next_slug) loop
      n := n + 1;
      next_slug := left(base, 54) || '-' || n::text;
    end loop;

    insert into public.articles (
      slug, title, section, condition_id, body, key_number, bottom_line, minutes,
      sources, reviewer_credit, last_reviewed, action_type, action_target,
      published, content_review_status, content_review_label
    ) values (
      next_slug,
      article_title,
      p_section::public.article_section,
      condition_uuid,
      article_body,
      nullif(key_text, ''),
      nullif(bottom_text, ''),
      p_minutes,
      source_rows,
      nullif(reviewer, ''),
      p_reviewed,
      nullif(action_kind, ''),
      nullif(action_target, ''),
      coalesce(p_publish, false),
      case when p_publish then 'approved'::public.content_review_status else 'draft'::public.content_review_status end,
      case when p_publish then 'Approved' else 'DRAFT, needs review' end
    )
    returning id into saved;
  else
    update public.articles
    set title = article_title,
        section = p_section::public.article_section,
        condition_id = condition_uuid,
        body = article_body,
        key_number = nullif(key_text, ''),
        bottom_line = nullif(bottom_text, ''),
        minutes = p_minutes,
        sources = source_rows,
        reviewer_credit = nullif(reviewer, ''),
        last_reviewed = p_reviewed,
        action_type = nullif(action_kind, ''),
        action_target = nullif(action_target, ''),
        published = coalesce(p_publish, false),
        content_review_status = case
          when p_publish then 'approved'::public.content_review_status
          else 'draft'::public.content_review_status
        end,
        content_review_label = case when p_publish then 'Approved' else 'DRAFT, needs review' end
    where id = p_id
    returning id into saved;

    if saved is null then
      return jsonb_build_object('ok', false, 'message', 'That article was not found.');
    end if;
  end if;

  insert into public.audit_log (actor_id, action, target_type, target_id, details)
  values (auth.uid(), 'save_article', 'article', saved, jsonb_build_object('published', coalesce(p_publish, false)));

  return jsonb_build_object('ok', true);
end;
$$;

insert into public.articles (
  slug,
  title,
  section,
  condition_id,
  body,
  key_number,
  bottom_line,
  minutes,
  sources,
  action_type,
  action_target,
  published,
  content_review_status,
  content_review_label
)
select
  seed.slug,
  seed.title,
  seed.section::public.article_section,
  conditions.id,
  seed.body,
  'DRAFT, needs review.',
  'DRAFT, needs review. This sample is not a medical claim.',
  seed.minutes,
  jsonb_build_array(jsonb_build_object('label', 'MedlinePlus', 'url', seed.source_url)),
  seed.action_type,
  seed.action_target,
  false,
  'draft',
  'DRAFT, needs review'
from (
  values
    (
      'your-lipid-panel-decoded',
      'Your lipid panel, decoded',
      'start_here',
      'cholesterol',
      'DRAFT, needs review. This sample is a placeholder for a short guide to LDL, HDL, and triglycerides. A pharmacist or dietitian replaces this text before it can be published. Keep taking prescribed medicines. Do not stop or change them.',
      4,
      'https://medlineplus.gov/cholesterol.html',
      'see_reviews',
      'mission/mediterranean-diet'
    ),
    (
      'why-french-press-coffee-raises-ldl',
      'Why French press coffee raises LDL',
      'mission_guide',
      'cholesterol',
      'DRAFT, needs review. This sample is a placeholder for the filtered-coffee guide. A pharmacist or dietitian replaces this text before it can be published. Keep taking prescribed medicines. Do not stop or change them.',
      3,
      'https://medlineplus.gov/cholesterol.html',
      'start_mission',
      'switch-to-filtered-coffee'
    ),
    (
      'measuring-bp-at-home',
      'Measuring BP at home the right way',
      'start_here',
      'blood_pressure',
      'DRAFT, needs review. This sample is a placeholder for the home blood-pressure guide. A pharmacist or dietitian replaces this text before it can be published. Keep taking prescribed medicines. Do not stop or change them.',
      2,
      'https://medlineplus.gov/highbloodpressure.html',
      'start_mission',
      '7-day-bp-baseline'
    ),
    (
      'statin-muscle-aches',
      'Statin muscle aches: what the research says',
      'meds_procedures',
      'cholesterol',
      'DRAFT, needs review. This sample is a placeholder for a neutral statin explainer. A pharmacist or dietitian replaces this text before it can be published. Keep taking prescribed medicines. Do not stop or change them.',
      5,
      'https://medlineplus.gov/cholesterol.html',
      'see_reviews',
      'item/atorvastatin'
    ),
    (
      'do-eggs-raise-cholesterol',
      'Do eggs raise cholesterol?',
      'myth_vs_fact',
      'cholesterol',
      'DRAFT, needs review. This sample is a placeholder for a myth-versus-fact card. A pharmacist or dietitian replaces this text before it can be published. Keep taking prescribed medicines. Do not stop or change them.',
      2,
      'https://medlineplus.gov/cholesterol.html',
      'start_mission',
      'mediterranean-diet'
    )
) as seed (slug, title, section, condition_slug, body, minutes, source_url, action_type, action_target)
join public.conditions on conditions.slug = seed.condition_slug
where not exists (
  select 1 from public.articles existing where existing.slug = seed.slug
);

revoke all on function public.staff_learn_articles() from public, anon, authenticated;
revoke all on function public.staff_save_learn_article(uuid, text, text, text, text, date, boolean, text, text, integer, jsonb, text, text, text) from public, anon, authenticated;
grant execute on function public.staff_learn_articles() to authenticated;
grant execute on function public.staff_save_learn_article(uuid, text, text, text, text, date, boolean, text, text, integer, jsonb, text, text, text) to authenticated;

notify pgrst, 'reload schema';
