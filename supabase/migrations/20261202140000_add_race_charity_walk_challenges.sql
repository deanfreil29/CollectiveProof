-- Add race milestones: Sign Up and Finish a Race, Finish a Charity Walk (5-10 Miles).
-- Paste this whole file once in the Supabase SQL editor (testing first).
-- Safe to re-run: inserts only when the slug is missing.
-- Status is live so the challenges appear in Find Challenges. Content review stays draft
-- until a clinician approves the medical copy. Do not duplicate 5K / 10K / half / marathon.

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
  v.slug,
  v.name,
  'science_backed',
  'lifestyle',
  v.browse_rows,
  v.target_metric,
  v.instructions,
  to_jsonb(string_to_array(v.instructions, E'\n\n')),
  v.duration_days,
  v.difficulty,
  v.estimated_cost,
  v.doctor_warning,
  'not_yet_studied',
  'DRAFT, needs review.',
  v.sources,
  'live',
  'draft',
  'DRAFT, needs review'
from (
  values
    (
      'sign-up-and-finish-a-race',
      'Sign Up and Finish a Race',
      array['movement']::text[],
      'blood_pressure',
      84,
      'Moderate',
      'Low to moderate',
      $race_copy$Sign up for a race of any distance and finish it on race day.

The evidence. Committing to a race date builds sustained aerobic training that supports heart-healthy activity patterns linked with blood pressure and cholesterol benefit over time. This challenge is a milestone habit. It does not promise a specific blood pressure or lab change.

Daily instructions. Confirm your race signup and date. Follow today’s plan type: easy day, rest, or an optional longer or quality day. Check in with the distance or time you did. In race week, taper and finish the race. Use the dashboard Near you tile for local race listings when helpful.

Tips for success. Pick a distance that fits your current base — a fun run, 5K, or longer. Put the race date on your calendar and set reminders for registration deadlines and taper week. Keep most training days easy.

How to track it. Log the day’s plan type and what you completed. On race day, log that you finished the race and which distance.

Safety. DRAFT, needs review. Ask your clinician before race training if you have a heart condition, chest pain with activity, or have been told to limit exercise. Increase distance gradually. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.

Not medical advice. Keep taking prescribed medicines. Do not stop or change them.

Sources. AHA physical activity statement, 2021. https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196

AHA/ACC blood pressure guideline, 2025. https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0$race_copy$,
      $race_warn$DRAFT, needs review. Ask your clinician before race training if you have a heart condition or have been told to limit exercise. Increase distance gradually. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.$race_warn$,
      jsonb_build_array(
        jsonb_build_object(
          'label', 'AHA physical activity statement, 2021',
          'url', 'https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196'
        ),
        jsonb_build_object(
          'label', 'AHA/ACC blood pressure guideline, 2025',
          'url', 'https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0'
        )
      )
    ),
    (
      'finish-a-charity-walk-5-10-miles',
      'Finish a Charity Walk (5-10 Miles)',
      array['movement']::text[],
      'blood_pressure',
      56,
      'Moderate',
      'Low to moderate',
      $walk_copy$Train toward and finish a charity walk of about 5 to 10 miles.

The evidence. A longer continuous walk builds aerobic minutes that support blood pressure control and cardiovascular fitness linked with better lipid risk over time. This challenge is a milestone habit. It does not promise a specific lab or blood pressure change.

Daily instructions. Follow today’s plan type: easy walk, rest, or a longer practice day. Check in with the miles or minutes you did. In event week, taper and finish the charity walk (about 5 to 10 miles). Use the dashboard Near you tile for local walk listings when helpful.

Tips for success. Pick a cause and date you care about. Build distance gradually with one longer walk each week. Comfortable shoes and a small hydration plan matter more than pace.

How to track it. Log the day’s plan type and what you completed. On event day, log that you finished the charity walk and about how many miles.

Safety. DRAFT, needs review. Ask your clinician before longer walking events if you have a heart condition, chest pain with activity, joint limits, or have been told to limit exercise. Increase distance gradually. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.

Not medical advice. Keep taking prescribed medicines. Do not stop or change them.

Sources. AHA physical activity statement, 2021. https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196

ACC/AHA cholesterol guideline, 2026. https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423

AHA/ACC blood pressure guideline, 2025. https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0$walk_copy$,
      $walk_warn$DRAFT, needs review. Ask your clinician before longer walking events if you have a heart condition or have been told to limit exercise. Increase distance gradually. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.$walk_warn$,
      jsonb_build_array(
        jsonb_build_object(
          'label', 'AHA physical activity statement, 2021',
          'url', 'https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196'
        ),
        jsonb_build_object(
          'label', 'ACC/AHA cholesterol guideline, 2026',
          'url', 'https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423'
        ),
        jsonb_build_object(
          'label', 'AHA/ACC blood pressure guideline, 2025',
          'url', 'https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0'
        )
      )
    )
) as v(
  slug,
  name,
  browse_rows,
  target_metric,
  duration_days,
  difficulty,
  estimated_cost,
  instructions,
  doctor_warning,
  sources
)
where not exists (
  select 1 from public.missions existing where existing.slug = v.slug
);

insert into public.mission_conditions (mission_id, condition_id)
select missions.id, conditions.id
from (
  values
    ('sign-up-and-finish-a-race', 'blood_pressure'),
    ('sign-up-and-finish-a-race', 'cholesterol'),
    ('finish-a-charity-walk-5-10-miles', 'blood_pressure'),
    ('finish-a-charity-walk-5-10-miles', 'cholesterol')
) as wanted(slug, condition_slug)
join public.missions on missions.slug = wanted.slug
join public.conditions on conditions.slug = wanted.condition_slug
where not exists (
  select 1
  from public.mission_conditions existing
  where existing.mission_id = missions.id
    and existing.condition_id = conditions.id
);

select
  slug,
  name,
  status,
  content_review_status,
  target_metric,
  duration_days,
  (instructions like '%Daily instructions.%') as has_daily_instructions,
  (instructions like '%The evidence.%') as has_evidence,
  (instructions like '%Not medical advice.%') as has_disclaimer
from public.missions
where slug in (
  'sign-up-and-finish-a-race',
  'finish-a-charity-walk-5-10-miles'
)
order by slug;
