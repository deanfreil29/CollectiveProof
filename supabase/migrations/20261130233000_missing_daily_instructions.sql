-- Daily instructions for the four science challenges that have no section in
-- collective-proof-learn-site/challenges.md.
-- Testing project id starts with mwxc and ends with kiyv.
-- Paste this whole file into the SQL editor and click Run with nothing highlighted.
-- Safe to re-run. It does not publish and it does not approve.
--
-- The twelve challenges already filled from challenges.md are not updated.
-- A row is updated only while content_review_status is still draft and the
-- instructions are still missing a Daily instructions section: null, a
-- placeholder, or the original sentence that starts with "DRAFT, needs review".
-- Approved copy is left as it is. Status is left as it is.
--
-- Wording is the challenge's existing one-line description. The "DRAFT, needs
-- review" prefix and the medicines sentence are not part of the daily text.
-- The page footer still says "Not medical advice. Keep taking prescribed meds."

update public.missions as mission
set
  instructions = fill.daily,
  how_it_works = to_jsonb(array[fill.daily])
from (
  values
    (
      'handful-of-nuts-daily',
      $nuts_daily$Daily instructions. Eat a small handful of unsalted nuts most days, in place of a less healthy snack.$nuts_daily$
    ),
    (
      'plant-sterols-2g-a-day',
      $sterol_daily$Daily instructions. Take 2 g of plant sterols a day with your largest meal.$sterol_daily$
    ),
    (
      '7-day-bp-baseline',
      $bp_daily$Daily instructions. For 7 days, measure your blood pressure in the morning and evening after sitting quietly for 5 minutes. This challenge records a baseline. It is not a treatment.$bp_daily$
    ),
    (
      'mediterranean-diet',
      $med_daily$Daily instructions. Build meals around vegetables, fruit, beans, whole grains, fish, and olive oil, and cut back on processed food.$med_daily$
    )
) as fill(slug, daily)
where mission.slug = fill.slug
  and mission.content_review_status = 'draft'
  and coalesce(mission.instructions, '') not ilike '%Daily instructions.%'
  and (
    mission.instructions is null
    or mission.instructions ilike 'DRAFT, needs review.%'
    or mission.instructions ilike '%placeholder%'
  );

select
  slug,
  content_review_status,
  status,
  (instructions like '%Daily instructions.%') as has_daily_instructions,
  (instructions like '%The evidence.%') as has_evidence,
  (instructions like '%Not medical advice.%') as has_disclaimer
from public.missions
where slug in (
  'handful-of-nuts-daily',
  'plant-sterols-2g-a-day',
  '7-day-bp-baseline',
  'mediterranean-diet'
)
order by slug;
