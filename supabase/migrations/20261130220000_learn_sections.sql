-- Learn sections: Diet, Lifestyle, Medications, and Procedures.
-- Testing project id starts with mwxc and ends with kiyv.
-- Run this after cp-app/supabase/migrations/20261130210000_learn_site_copy.sql.
-- Paste this whole file into the SQL editor and click Run with nothing highlighted.
-- Safe to re-run.
--
-- Moves known articles into diet, lifestyle, medications, or procedures.
-- Does not change titles or article bodies.
-- Does not set published to true and does not change content_review_status.
-- Drafts stay drafts.
--
-- The older section names remain on the enum so earlier Learn files can still run.
-- If one of those files moves a guide back, run this file again. It still does not publish.

do $prepare$
declare
  column_type text;
  has_diet boolean;
begin
  select c.udt_name
    into column_type
  from information_schema.columns c
  where c.table_schema = 'public'
    and c.table_name = 'articles'
    and c.column_name = 'section';

  if column_type is null then
    raise exception 'public.articles.section was not found. Run the earlier Learn SQL first.';
  end if;

  select exists (
    select 1
    from pg_enum e
    join pg_type t on t.oid = e.enumtypid
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'article_section'
      and e.enumlabel = 'diet'
  )
  into has_diet;

  if not has_diet and column_type in ('article_section', 'text') then
    if not exists (
      select 1
      from pg_type t
      join pg_namespace n on n.oid = t.typnamespace
      where n.nspname = 'public'
        and t.typname = 'article_section_next'
    ) then
      create type public.article_section_next as enum (
        'diet',
        'lifestyle',
        'medications',
        'procedures',
        'start_here',
        'mission_guide',
        'meds_procedures',
        'myth_vs_fact'
      );
    end if;
  end if;

  if column_type = 'article_section' and not has_diet then
    alter table public.articles
      alter column section type text
      using section::text;
  end if;
end
$prepare$;

-- Drop the old enum after these replacements, then install the real functions.
-- These stubs do not reference article_section, so the type can be replaced in this file.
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
as $stub$
begin
  return jsonb_build_object('ok', false, 'message', 'Choose a section.');
end;
$stub$;

create or replace function public.staff_save_article(
  p_id uuid,
  p_title text,
  p_section text,
  p_body text,
  p_credit text,
  p_reviewed date,
  p_publish boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $stub$
begin
  return jsonb_build_object('ok', false, 'message', 'Choose a section.');
end;
$stub$;

do $swap$
declare
  column_type text;
  has_diet boolean;
  old_exists boolean;
  next_exists boolean;
begin
  select c.udt_name
    into column_type
  from information_schema.columns c
  where c.table_schema = 'public'
    and c.table_name = 'articles'
    and c.column_name = 'section';

  old_exists := exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'article_section'
  );
  next_exists := exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'article_section_next'
  );
  has_diet := exists (
    select 1
    from pg_enum e
    join pg_type t on t.oid = e.enumtypid
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'article_section'
      and e.enumlabel = 'diet'
  );

  if column_type = 'text' and next_exists then
    alter table public.articles
      alter column section type public.article_section_next
      using section::public.article_section_next;
    column_type := 'article_section_next';
  end if;

  if old_exists and not has_diet and column_type <> 'article_section' then
    drop type public.article_section;
    old_exists := false;
  end if;

  if next_exists and not old_exists then
    alter type public.article_section_next rename to article_section;
    next_exists := false;
    old_exists := true;
    has_diet := true;
    column_type := 'article_section';
  end if;

  if has_diet and next_exists and column_type = 'article_section' then
    drop type public.article_section_next;
  end if;

  if column_type <> 'article_section' or not exists (
    select 1
    from pg_enum e
    join pg_type t on t.oid = e.enumtypid
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'article_section'
      and e.enumlabel = 'procedures'
  ) then
    raise exception 'Learn sections were not updated. articles.section is %', column_type;
  end if;
end
$swap$;

-- Same admin save as Phase 5, with the four section names.
-- Saving still publishes only when the reviewer asks to publish.
-- use_variable keeps the action_target variable distinct from the column.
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
#variable_conflict use_variable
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

  if p_section not in ('diet', 'lifestyle', 'medications', 'procedures') then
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

-- Same older save path, limited to the four section names.
create or replace function public.staff_save_article(
  p_id uuid,
  p_title text,
  p_section text,
  p_body text,
  p_credit text,
  p_reviewed date,
  p_publish boolean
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
  base text;
  next_slug text;
  n integer := 1;
  saved uuid;
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'message', 'This page is for admins.');
  end if;

  if p_section not in ('diet', 'lifestyle', 'medications', 'procedures') then
    return jsonb_build_object('ok', false, 'message', 'Choose a section.');
  end if;

  if char_length(article_title) < 3 or char_length(article_title) > 120 or char_length(article_body) < 20 then
    return jsonb_build_object('ok', false, 'message', 'Add a title and a short article.');
  end if;

  if p_publish and (char_length(reviewer) < 2 or p_reviewed is null) then
    return jsonb_build_object('ok', false, 'message', 'Add the reviewer credit and the last-reviewed date before publishing.');
  end if;

  if p_id is null then
    base := public.slugify(article_title);
    next_slug := base;
    while exists (select 1 from public.articles where slug = next_slug) loop
      n := n + 1;
      next_slug := left(base, 54) || '-' || n::text;
    end loop;

    insert into public.articles (
      slug, title, section, body, reviewer_credit, last_reviewed,
      published, content_review_status, content_review_label
    ) values (
      next_slug,
      article_title,
      p_section::public.article_section,
      article_body,
      nullif(reviewer, ''),
      p_reviewed,
      coalesce(p_publish, false),
      case when p_publish then 'approved'::public.content_review_status else 'draft'::public.content_review_status end,
      case when p_publish then 'Approved' else 'DRAFT, needs review' end
    )
    returning id into saved;
  else
    update public.articles
    set title = article_title,
        section = p_section::public.article_section,
        body = article_body,
        reviewer_credit = nullif(reviewer, ''),
        last_reviewed = p_reviewed,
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

  perform public.staff_audit('save_article', 'article', saved, jsonb_build_object('published', coalesce(p_publish, false)));
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.staff_save_learn_article(uuid, text, text, text, text, date, boolean, text, text, integer, jsonb, text, text, text) from public, anon, authenticated;
revoke all on function public.staff_save_article(uuid, text, text, text, text, date, boolean) from public, anon, authenticated;
grant execute on function public.staff_save_learn_article(uuid, text, text, text, text, date, boolean, text, text, integer, jsonb, text, text, text) to authenticated;
grant execute on function public.staff_save_article(uuid, text, text, text, text, date, boolean) to authenticated;

-- Section only. Published, review status, title, and body stay as they are.
update public.articles as articles
set section = mapping.section::public.article_section
from (
  values
    ('how-ldl-leads-to-plaque-in-your-arteries', 'diet'),
    ('your-lipid-panel-decoded', 'diet'),
    ('sodium-and-blood-pressure', 'diet'),
    ('how-to-spot-the-lower-sodium-choice-on-a-label', 'diet'),
    ('is-potassium-salt-a-good-fit-for-your-kitchen', 'diet'),
    ('dash-style-eating', 'diet'),
    ('order-a-lower-sodium-meal-you-still-look-forward-to', 'diet'),
    ('soluble-fiber-and-ldl', 'diet'),
    ('taking-psyllium-for-ldl-dose-water-and-timing', 'diet'),
    ('do-your-oats-have-enough-beta-glucan', 'diet'),
    ('a-scoop-of-beans-for-ldl-without-rushing-your-gut', 'diet'),
    ('lowering-saturated-fat-what-takes-its-place', 'diet'),
    ('olive-canola-or-coconut-pick-a-cooking-fat-for-the-job', 'diet'),
    ('why-french-press-coffee-raises-ldl', 'diet'),
    ('nuts-and-soy-two-practical-swaps-for-ldl', 'diet'),
    ('plant-sterols-and-ldl', 'diet'),
    ('the-portfolio-diet-four-ways-to-work-on-ldl', 'diet'),
    ('non-hdl-and-apob', 'diet'),
    ('understanding-triglycerides', 'diet'),
    ('do-eggs-raise-cholesterol', 'diet'),
    ('what-blood-pressure-numbers-mean', 'lifestyle'),
    ('measuring-bp-at-home', 'lifestyle'),
    ('how-to-average-a-week-of-blood-pressure-readings', 'lifestyle'),
    ('walking-for-blood-pressure', 'lifestyle'),
    ('strength-training-for-blood-pressure-one-set-at-a-time', 'lifestyle'),
    ('alcohol-and-blood-pressure-what-changes-when-you-cut-back', 'lifestyle'),
    ('did-your-challenge-work-read-your-own-results-fairly', 'lifestyle'),
    ('understanding-systolic-and-diastolic', 'lifestyle'),
    ('myth-high-blood-pressure-has-symptoms', 'lifestyle'),
    ('myth-healthy-weight-means-healthy-cholesterol', 'lifestyle'),
    ('ace-inhibitors-explained', 'medications'),
    ('arbs-explained', 'medications'),
    ('calcium-channel-blockers-explained', 'medications'),
    ('ezetimibe-explained', 'medications'),
    ('statin-muscle-aches', 'medications')
) as mapping(slug, section)
where articles.slug = mapping.slug
  and articles.section::text is distinct from mapping.section;

notify pgrst, 'reload schema';

select section::text as section, count(*)::integer as guides
from public.articles
group by section
order by section::text;

select slug, title, section::text as section, published, content_review_status::text as review_status
from public.articles
where section::text not in ('diet', 'lifestyle', 'medications', 'procedures')
order by title;
