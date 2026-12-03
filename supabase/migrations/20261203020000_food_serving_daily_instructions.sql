-- Add practical serving/amount wording to food-challenge Daily instructions
-- (plain-language product examples so grams are actionable; soft literature framing).
-- Testing project id starts with mwxc and ends with kiyv.
-- Paste this whole file into the SQL editor and click Run with nothing highlighted.
-- Safe to re-run. It does not publish and it does not approve.
--
-- For each food challenge, replace the Daily instructions paragraph when present,
-- or set a Daily-instructions-only script when that section is missing.
-- Plant sterols includes fortified spreads/yogurts/juices and typical serving math.

create or replace function public._cp_replace_daily_instructions(
  body text,
  daily text
) returns text
language plpgsql
as $$
declare
  marker text := 'Daily instructions.';
  start_at integer;
  rest text;
  cut_at integer;
  label text;
  labels text[] := array[
    E'\nThe evidence.',
    E'\nTips for success.',
    E'\nHow to track it.',
    E'\nSafety.',
    E'\nNot medical advice.',
    E'\nSources.',
    'The evidence.',
    'Tips for success.',
    'How to track it.',
    'Safety.',
    'Not medical advice.',
    'Sources.'
  ];
begin
  if body is null or btrim(body) = '' or body not ilike '%' || marker || '%' then
    return daily;
  end if;

  start_at := position(marker in body);
  rest := substring(body from start_at + length(marker));
  cut_at := null;

  foreach label in array labels loop
    if position(label in rest) > 0 then
      if cut_at is null or position(label in rest) < cut_at then
        cut_at := position(label in rest);
      end if;
    end if;
  end loop;

  if cut_at is null then
    return left(body, start_at - 1) || daily;
  end if;

  return left(body, start_at - 1) || daily || substring(rest from cut_at);
end;
$$;

update public.missions as mission
set
  instructions = public._cp_replace_daily_instructions(mission.instructions, fill.daily),
  how_it_works = to_jsonb(
    string_to_array(
      public._cp_replace_daily_instructions(mission.instructions, fill.daily),
      E'\n\n'
    )
  )
from (
  values
    (
      'oats-every-morning',
      $oats$Daily instructions. Eat oatmeal, oat bran, or barley every day. A common breakfast is about ½ cup dry rolled oats (about 40 g) cooked with water or a nut-based milk — that usually supplies about 1.5–2 g of oat beta-glucan. Guidance often aims for about 3 g across the day, so have a second oat serving later or use oat bran (about ⅓ cup dry is denser in beta-glucan).$oats$
    ),
    (
      'add-a-scoop-of-beans',
      $beans$Daily instructions. Eat beans, lentils, or chickpeas on most days. A common serving is about ½ to ⅔ cup cooked beans (roughly 130 grams), used in place of part of a usual grain or meat portion.$beans$
    ),
    (
      'one-serving-of-soy',
      $soy$Daily instructions. Replace one serving of meat or dairy a day with soy, such as tofu, edamame, or soy milk. One serving is about ½ cup tofu, ½ cup shelled edamame, or about 1 cup soy milk.$soy$
    ),
    (
      'handful-of-nuts-daily',
      $nuts$Daily instructions. Eat a small handful of unsalted nuts most days, in place of a less healthy snack. A common serving is about 1 ounce (28 grams) — for example a small handful of almonds, walnuts, pecans, or cashews.$nuts$
    ),
    (
      'plant-sterols-2g-a-day',
      $sterols$Daily instructions. Aim for about 2 g of plant sterols or stanols a day with meals. Ordinary fruits, vegetables, and nuts only supply tiny amounts, so use fortified foods labeled with plant sterols or stanols — spreads, yogurts, yogurt drinks, or juices. One gram is 1,000 mg. Typical labeled servings: about 0.5–1 g per tablespoon of fortified spread (often about 2–4 tablespoons across the day), about 2 g in one fortified yogurt drink bottle, or about 1 g per cup of fortified juice (two cups). Add the labeled amounts until you reach about 2 g.$sterols$
    ),
    (
      'psyllium-10g-a-day',
      $psyllium$Daily instructions. Take psyllium fiber every day with a full glass of water (at least 8 ounces). A common daily amount is about 5 to 10 grams of psyllium husk; a common starting amount is about 3.4 grams (often one rounded teaspoon of plain husk powder, or one labeled scoop of a flavored mix) at breakfast.$psyllium$
    ),
    (
      'fish-poultry-or-beans',
      $fish$Daily instructions. Choose fish, skinless poultry, or beans instead of red and processed meat. A common cooked fish or poultry serving is about 3 to 4 ounces; for beans, about ½ cup cooked is a usual serving. Make one swap a day.$fish$
    ),
    (
      'build-a-dash-plate',
      $dash$Daily instructions. Fill half the plate with vegetables and fruit at every meal, and use low-fat dairy. For someone eating about 2,000 calories a day, aim for about 4–5 vegetable servings, 4–5 fruit servings, and 2–3 low-fat dairy servings. A common serving is ½ cup cooked vegetables, 1 cup raw leafy greens, one medium fruit, or 1 cup milk or yogurt.$dash$
    ),
    (
      'low-fat-dairy',
      $dairy$Daily instructions. Switch from whole milk, cream, and full-fat cheese to fat-free or low-fat dairy. A common dairy serving is about 1 cup of milk or yogurt, or about 1½ ounces of cheese.$dairy$
    ),
    (
      'olive-oil-for-butter',
      $oil$Daily instructions. Cook with olive oil or canola oil instead of butter, lard, coconut oil, or palm oil. For a swap, a common amount is about 1 tablespoon of oil in place of a similar spoonful of butter.$oil$
    ),
    (
      'mediterranean-diet',
      $med$Daily instructions. Build meals around vegetables, fruit, beans, whole grains, fish, and olive oil, and cut back on processed food. Common servings include about ½ cup cooked vegetables or beans, 1 cup raw leafy greens, one medium fruit, about 1 tablespoon olive oil when you cook or dress food, a small handful of unsalted nuts (~1 ounce), and about 3 to 4 ounces cooked fish when you have seafood.$med$
    ),
    (
      'try-the-portfolio-diet',
      $portfolio$Daily instructions. Each day, aim for about 45 g of nuts (a generous handful or two small handfuls), about 45 g of plant protein such as soy or beans (for example roughly ½ cup tofu plus beans across meals), about 20 g of gel-forming fiber from oats, barley, beans, or psyllium, and about 2 g of plant sterols from fortified spreads, yogurts, yogurt drinks, or juices labeled with plant sterols or stanols (add labeled amounts until you reach about 2 g).$portfolio$
    ),
    (
      'potassium-rich-foods',
      $potassium$Daily instructions. Eat potassium-rich foods every day, such as beans, leafy greens, potatoes, bananas, or yogurt. Common servings include one medium banana, about 1 cup cooked beans or yogurt, one medium potato, or about 1 cup cooked leafy greens.$potassium$
    )
) as fill(slug, daily)
where mission.slug = fill.slug;

drop function public._cp_replace_daily_instructions(text, text);

select
  slug,
  name,
  content_review_status,
  status,
  (instructions like '%Daily instructions.%') as has_daily_instructions,
  (
    instructions ilike '%common serving%'
    or instructions ilike '%common daily amount%'
    or instructions ilike '%Common servings%'
    or instructions ilike '%Typical labeled servings%'
    or instructions ilike '%common breakfast%'
    or instructions ilike '%fortified%'
  ) as has_serving_wording
from public.missions
where slug in (
  'oats-every-morning',
  'add-a-scoop-of-beans',
  'one-serving-of-soy',
  'handful-of-nuts-daily',
  'plant-sterols-2g-a-day',
  'psyllium-10g-a-day',
  'fish-poultry-or-beans',
  'build-a-dash-plate',
  'low-fat-dairy',
  'olive-oil-for-butter',
  'mediterranean-diet',
  'try-the-portfolio-diet',
  'potassium-rich-foods'
)
order by slug;
