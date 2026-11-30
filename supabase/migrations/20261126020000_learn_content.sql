-- Testing project id starts with mwxc and ends with kiyv.
-- Run the Phase 5 Learn migration first. Then paste this whole file into the
-- SQL editor and click Run with nothing highlighted. Safe to re-run.
-- This replaces only untouched placeholder drafts. It does not publish them.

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
  'DRAFT placeholder. Content is added by the updates below.',
  'DRAFT placeholder.',
  'DRAFT placeholder.',
  seed.minutes,
  '[]'::jsonb,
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
      4,
      'see_reviews',
      'mission/mediterranean-diet'
    ),
    (
      'why-french-press-coffee-raises-ldl',
      'Why French press coffee raises LDL',
      'mission_guide',
      'cholesterol',
      3,
      'start_mission',
      'switch-to-filtered-coffee'
    ),
    (
      'measuring-bp-at-home',
      'Measuring BP at home the right way',
      'start_here',
      'blood_pressure',
      2,
      'start_mission',
      '7-day-bp-baseline'
    ),
    (
      'statin-muscle-aches',
      'Statin muscle aches: what the research says',
      'meds_procedures',
      'cholesterol',
      5,
      'see_reviews',
      'item/atorvastatin'
    ),
    (
      'do-eggs-raise-cholesterol',
      'Do eggs raise cholesterol?',
      'myth_vs_fact',
      'cholesterol',
      2,
      'start_mission',
      'mediterranean-diet'
    )
) as seed (slug, title, section, condition_slug, minutes, action_type, action_target)
join public.conditions on conditions.slug = seed.condition_slug
on conflict (slug) do nothing;

update public.articles
set
  body = $body$
A lipid panel usually reports total cholesterol, LDL cholesterol, HDL cholesterol, and triglycerides. LDL carries cholesterol to tissues. Higher LDL is associated with a higher risk of plaque building up in arteries, although a clinician considers it alongside age, blood pressure, smoking, diabetes, family history, and other factors.

HDL helps transport cholesterol back toward the liver. A higher HDL value is often associated with lower cardiovascular risk, but HDL is not a treatment target by itself. Triglycerides are another type of blood fat. They can rise after eating and may also be affected by alcohol, diabetes, body weight, medicines, and genetics.

Results may be reported in mg/dL or mmol/L. Whether fasting is needed depends on the test and the clinical question. Compare results taken in the same units, and ask the ordering clinician how the numbers fit your overall risk.

Keep taking prescribed medicines. Do not stop or change them based on one result or this guide.
$body$,
  key_number = 'A standard lipid panel reports four related numbers: total cholesterol, LDL, HDL, and triglycerides.',
  bottom_line = 'No single lipid value tells the whole story. Trends, units, and overall cardiovascular risk all matter.',
  sources = jsonb_build_array(
    jsonb_build_object('label', 'MedlinePlus: Cholesterol', 'url', 'https://medlineplus.gov/cholesterol.html'),
    jsonb_build_object('label', 'CDC: About Cholesterol', 'url', 'https://www.cdc.gov/cholesterol/about/index.html')
  )
where slug = 'your-lipid-panel-decoded'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%draft%');

update public.articles
set
  body = $body$
Coffee contains oily compounds called diterpenes, including cafestol and kahweol. Brewing methods that leave more coffee oils in the cup can raise LDL cholesterol in some people when used regularly.

Paper filters trap much of these compounds. French press, boiled coffee, and some unfiltered preparations allow more of them into the drink. Espresso contains diterpenes too, but a serving is much smaller; total exposure depends on serving size and frequency.

Switching the brewing method changes the filter, not the caffeine. Decaffeinated coffee can still contain diterpenes if it is unfiltered. If coffee affects your sleep, heart rhythm, or blood pressure, discuss the amount and timing with a clinician.

Keep taking prescribed medicines. Do not stop or change them when changing how coffee is prepared.
$body$,
  key_number = 'Paper filtration removes much of coffee’s LDL-raising diterpenes.',
  bottom_line = 'For regular coffee drinkers concerned about LDL, paper-filtered coffee is a practical way to reduce diterpene exposure.',
  sources = jsonb_build_array(
    jsonb_build_object('label', 'PubMed: Coffee diterpenes and serum lipids', 'url', 'https://pubmed.ncbi.nlm.nih.gov/2029499/'),
    jsonb_build_object('label', 'MedlinePlus: Cholesterol', 'url', 'https://medlineplus.gov/cholesterol.html')
  )
where slug = 'why-french-press-coffee-raises-ldl'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%draft%');

update public.articles
set
  body = $body$
Use a validated automatic monitor with an upper-arm cuff that fits your arm. Wrist and finger devices are more sensitive to position and are generally less reliable for routine home tracking.

For 30 minutes before measuring, avoid smoking, caffeine, and exercise. Empty your bladder, then sit quietly for at least five minutes. Keep your back supported, feet flat, legs uncrossed, and the cuffed arm supported at heart level. Put the cuff on bare skin.

Take two readings about one minute apart and record both. Measuring at roughly the same times each day makes trends easier to compare. A single reading is a snapshot; repeated readings are more useful for understanding your usual pressure.

If a reading is 180/120 mmHg or higher, wait at least one minute and check again. Seek urgent medical help for a very high reading with symptoms such as chest pain, shortness of breath, weakness, vision change, or difficulty speaking.

Keep taking prescribed medicines. Do not stop or change them based on home readings without speaking with a clinician.
$body$,
  key_number = 'Rest quietly for at least 5 minutes before a home blood-pressure reading.',
  bottom_line = 'A fitted upper-arm cuff, consistent posture, and two readings improve the usefulness of home measurements.',
  sources = jsonb_build_array(
    jsonb_build_object('label', 'American Heart Association: Home monitoring', 'url', 'https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home'),
    jsonb_build_object('label', 'CDC: Measure your blood pressure', 'url', 'https://www.cdc.gov/high-blood-pressure/measure/index.html')
  )
where slug = 'measuring-bp-at-home'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%draft%');

update public.articles
set
  body = $body$
Muscle aches are reported by some people taking statins. Typical symptoms include soreness, heaviness, cramps, or weakness. These symptoms are common in the general population too, so timing, other medicines, exercise, thyroid disease, and vitamin deficiencies may be relevant.

In blinded trials, the difference in muscle symptoms between statin and placebo groups is smaller than reports from routine care suggest. That does not mean symptoms are imaginary. A clinician can assess the pattern, check for interactions or other causes, and discuss options such as a different dose or statin when appropriate.

Severe muscle pain or weakness, especially with dark urine, fever, or marked illness, needs prompt medical attention because serious muscle injury is rare but possible.

Keep taking prescribed medicines. Do not stop or change a statin on your own; contact the prescriber about symptoms.
$body$,
  key_number = 'Serious statin-related muscle injury is rare, but new severe weakness or dark urine needs prompt attention.',
  bottom_line = 'Muscle symptoms deserve evaluation. Many people can find a tolerable plan with their prescriber.',
  sources = jsonb_build_array(
    jsonb_build_object('label', 'MedlinePlus: Statins', 'url', 'https://medlineplus.gov/statins.html'),
    jsonb_build_object('label', 'American Heart Association: Statins and other medicines', 'url', 'https://www.heart.org/en/health-topics/cholesterol/prevention-and-treatment-of-high-cholesterol-hyperlipidemia/statins-and-other-cholesterol-lowering-medications')
  )
where slug = 'statin-muscle-aches'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%draft%');

update public.articles
set
  body = $body$
Egg yolks contain dietary cholesterol. Eating dietary cholesterol can raise blood cholesterol in some people, but the response varies. For many people, the overall eating pattern and the amount of saturated fat have a larger effect on LDL than one individual food.

Eggs also provide protein and nutrients. What accompanies them matters: eggs served with vegetables and whole grains create a different overall pattern from eggs routinely paired with processed meats, butter, or refined carbohydrates.

People with high LDL, diabetes, or a strong family history may receive individualized advice. Looking at the whole diet is more useful than labeling eggs as universally good or bad.

Keep taking prescribed medicines. Do not stop or change them based on a food choice or this guide.
$body$,
  key_number = 'The LDL response to dietary cholesterol varies from person to person.',
  bottom_line = 'Eggs can fit many eating patterns; saturated fat and the overall diet remain important context.',
  sources = jsonb_build_array(
    jsonb_build_object('label', 'AHA Scientific Advisory: Dietary cholesterol', 'url', 'https://www.ahajournals.org/doi/10.1161/CIR.0000000000000743'),
    jsonb_build_object('label', 'Dietary Guidelines for Americans', 'url', 'https://www.dietaryguidelines.gov/')
  )
where slug = 'do-eggs-raise-cholesterol'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%draft%');

notify pgrst, 'reload schema';

select count(*) as learn_guides_created
from public.articles
where slug in (
  'your-lipid-panel-decoded',
  'why-french-press-coffee-raises-ldl',
  'measuring-bp-at-home',
  'statin-muscle-aches',
  'do-eggs-raise-cholesterol'
);
