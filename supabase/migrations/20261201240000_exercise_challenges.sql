-- Walking, strength training, and DASH now cover blood pressure and cholesterol.
-- Renames olive oil, oats, and filtered coffee to match the wider steps.
-- Adds wall sits and the remaining steps from the actionable-steps list.
-- Paste this whole file once in the Supabase SQL editor (testing first).

update public.missions
set name = 'Strength Training'
where slug = 'lift-twice-a-week'
  and name = 'Lift Twice a Week';

update public.missions
set name = 'Use Olive or Canola Oil'
where slug = 'olive-oil-for-butter';

update public.missions
set name = 'Eat More Oats or Barley'
where slug = 'oats-every-morning';

update public.missions
set name = 'Filtered or Instant Coffee'
where slug = 'switch-to-filtered-coffee';

insert into public.mission_conditions (mission_id, condition_id)
select missions.id, conditions.id
from public.missions
join public.conditions on conditions.slug in ('blood_pressure', 'cholesterol')
where missions.slug in ('30-minute-daily-walk', 'lift-twice-a-week', 'build-a-dash-plate', 'low-fat-dairy', 'lose-5-to-10-percent')
  and not exists (
    select 1
    from public.mission_conditions existing
    where existing.mission_id = missions.id
      and existing.condition_id = conditions.id
  );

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
  difficulty,
  estimated_cost,
  doctor_warning,
  science_grade,
  science_note,
  sources,
  status,
  content_review_status,
  content_review_label
)
select
  'wall-sits',
  'Wall Sits',
  'science_backed',
  'lifestyle',
  array['movement'],
  'blood_pressure',
  'Do wall sits on 3 days a week: 4 holds of 2 minutes, with a rest between holds.',
  to_jsonb(array[
    'Do wall sits on 3 days a week.',
    'Hold each sit for 2 minutes, rest, and repeat for 4 holds.',
    'Breathe steadily. Stop for chest pain, severe shortness of breath, or dizziness.'
  ]::text[]),
  42,
  'Moderate',
  'Free',
  'DRAFT, needs review. Ask your clinician before starting if you have a heart condition or have been told to limit exercise.',
  'not_yet_studied',
  'DRAFT, needs review.',
  jsonb_build_array(
    jsonb_build_object(
      'label', 'Isometric training meta-analysis, 2025',
      'url', 'https://pubmed.ncbi.nlm.nih.gov/41846839/'
    ),
    jsonb_build_object(
      'label', 'Isometric exercise review, 2024',
      'url', 'https://doi.org/10.1007/s40279-024-02036-x'
    )
  ),
  'live',
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.missions where slug = 'wall-sits'
);

insert into public.mission_conditions (mission_id, condition_id)
select missions.id, conditions.id
from public.missions
join public.conditions on conditions.slug = 'blood_pressure'
where missions.slug = 'wall-sits'
  and not exists (
    select 1
    from public.mission_conditions existing
    where existing.mission_id = missions.id
      and existing.condition_id = conditions.id
  );

insert into public.missions (
  slug, name, type, category, browse_rows, target_metric, instructions, how_it_works,
  duration_days, difficulty, estimated_cost, doctor_warning, science_grade, science_note,
  status, content_review_status, content_review_label
)
select
  v.slug,
  v.name,
  'science_backed',
  'lifestyle',
  array['easiest_wins'],
  v.target_metric,
  v.instructions,
  to_jsonb(array[v.instructions]::text[]),
  42,
  'Easy',
  'Free',
  'DRAFT, needs review. Keep taking prescribed medicines. Do not stop or change them.',
  'not_yet_studied',
  'DRAFT, needs review.',
  'live',
  'draft',
  'DRAFT, needs review'
from (
  values
    ('lose-5-to-10-percent', 'Lose 5-10% Weight', 'triglycerides', 'If you are overweight, lose 5% to 10% of your body weight.'),
    ('fish-poultry-or-beans', 'Fish, Poultry, or Beans', 'ldl', 'Choose fish, skinless poultry, or beans instead of red and processed meat.'),
    ('low-fat-dairy', 'Switch to Low-Fat Dairy', 'ldl', 'Switch from whole milk, cream, and full-fat cheese to fat-free or low-fat dairy.'),
    ('skip-trans-fat', 'Avoid Trans Fats', 'ldl', 'Avoid foods that list partially hydrogenated oil on the label.'),
    ('one-serving-of-soy', 'Eat More Soy', 'ldl', 'Replace one serving of meat or dairy a day with soy, such as tofu, edamame, or soy milk.'),
    ('potassium-rich-foods', 'Eat Potassium-Rich Foods', 'blood_pressure', 'Eat potassium-rich foods every day, such as beans, leafy greens, potatoes, bananas, or yogurt.'),
    ('daily-meditation', 'Daily Meditation', 'blood_pressure', 'Meditate every day.'),
    ('slow-breathing', 'Slow Breathing', 'blood_pressure', 'Practice slow, deep breathing every day.'),
    ('yoga-or-tai-chi', 'Yoga or Tai Chi', 'blood_pressure', 'Do yoga or tai chi several times a week.'),
    ('check-for-sleep-apnea', 'Check for Sleep Apnea', 'blood_pressure', 'If you snore loudly or feel sleepy in the daytime, get tested for sleep apnea. Use CPAP every night if it is prescribed.')
) as v(slug, name, target_metric, instructions)
where not exists (
  select 1 from public.missions existing where existing.slug = v.slug
);

insert into public.mission_conditions (mission_id, condition_id)
select missions.id, conditions.id
from (
  values
    ('lose-5-to-10-percent', 'blood_pressure'),
    ('lose-5-to-10-percent', 'cholesterol'),
    ('fish-poultry-or-beans', 'cholesterol'),
    ('low-fat-dairy', 'blood_pressure'),
    ('low-fat-dairy', 'cholesterol'),
    ('skip-trans-fat', 'cholesterol'),
    ('one-serving-of-soy', 'cholesterol'),
    ('potassium-rich-foods', 'blood_pressure'),
    ('daily-meditation', 'blood_pressure'),
    ('slow-breathing', 'blood_pressure'),
    ('yoga-or-tai-chi', 'blood_pressure'),
    ('check-for-sleep-apnea', 'blood_pressure'),
    ('build-a-dash-plate', 'cholesterol')
) as wanted(slug, condition_slug)
join public.missions on missions.slug = wanted.slug
join public.conditions on conditions.slug = wanted.condition_slug
where not exists (
  select 1
  from public.mission_conditions existing
  where existing.mission_id = missions.id
    and existing.condition_id = conditions.id
);
