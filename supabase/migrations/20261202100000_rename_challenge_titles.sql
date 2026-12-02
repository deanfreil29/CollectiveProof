-- Rename challenge display titles. Slugs stay the same so links keep working.
-- Paste this whole file once in the Supabase SQL editor (testing first).
-- Safe to re-run.

update public.missions
set name = 'Lose 5-10% Weight'
where slug = 'lose-5-to-10-percent';

update public.missions
set name = 'Switch to Low-Fat Dairy'
where slug = 'low-fat-dairy';

update public.missions
set name = 'Use Olive or Canola Oil'
where slug = 'olive-oil-for-butter';

update public.missions
set name = 'Eat More Oats or Barley'
where slug = 'oats-every-morning';

update public.missions
set name = 'Eat More Soy'
where slug = 'one-serving-of-soy';

update public.missions
set name = 'Eat More Plant Sterols'
where slug = 'plant-sterols-2g-a-day';

update public.missions
set name = 'Eat Potassium-Rich Foods'
where slug = 'potassium-rich-foods';

update public.missions
set name = 'Psyllium Husk 5-10 Grams'
where slug = 'psyllium-10g-a-day';

update public.missions
set name = 'Avoid Trans Fats'
where slug = 'skip-trans-fat';
