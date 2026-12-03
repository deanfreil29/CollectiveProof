-- Add exercise / activity challenges: fitness class, 150 minutes/week, and race milestones.
-- Paste this whole file once in the Supabase SQL editor (testing first).
-- Safe to re-run: inserts only when the slug is missing.
-- Status is live so the challenges appear in Find Challenges. Content review stays draft
-- until a clinician approves the medical copy. Do not duplicate walk / strength / wall sits / yoga.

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
      'attend-a-fitness-class-once-a-week',
      'Attend a Fitness Class Once a Week',
      array['movement']::text[],
      'blood_pressure',
      84,
      'Easy',
      'Low to moderate',
      $class_copy$Attend one instructor-led fitness class each week (studio, gym, community center, or virtual).

The evidence. Regular moderate-to-vigorous activity is recommended in heart and blood pressure guidance. A weekly class is one structured way to keep that habit. This challenge supports showing up. It does not promise a specific blood pressure change for every person.

Daily instructions. Pick one class day this week. Confirm the booking. Attend the class, or make up another class before the week ends. Log which class you did and about how many minutes it lasted. On other days, rest or do light mobility only if you want — the check-in is whether this class week is on track.

Tips for success. Choose a class you will actually attend (beginner, senior, or low-impact is fine). Put it on your calendar and set a reminder the day before. Use the dashboard Near you tile when you want local class listings.

How to track it. Log each week as class attended or missed. Note the class name and minutes when you go.

Safety. DRAFT, needs review. Ask your clinician before starting if you have a heart condition, chest pain with activity, or have been told to limit exercise. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.

Not medical advice. Keep taking prescribed medicines. Do not stop or change them.

Sources. AHA physical activity statement, 2021. https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196

AHA/ACC blood pressure guideline, 2025. https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0$class_copy$,
      $class_warn$DRAFT, needs review. Ask your clinician before starting if you have a heart condition or have been told to limit exercise. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.$class_warn$,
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
      'obtain-150-minutes-exercise-per-week',
      'Obtain 150 Minutes Exercise Per Week',
      array['movement']::text[],
      'blood_pressure',
      84,
      'Moderate',
      'Free',
      $minutes_copy$Accumulate about 150 minutes of moderate aerobic activity each week (or about 75 minutes vigorous), with any mix of activities you will stick to — not walk-only.

The evidence. Meeting the weekly aerobic volume is a core lifestyle lever in physical activity and blood pressure guidance, and it supports better lipid and cardiovascular risk profiles over time. This challenge tracks weekly minutes. It does not promise a specific lab or blood pressure number.

Daily instructions. Choose today’s activity (walk, bike, swim, elliptical, dance, or similar). Note the minutes and whether the effort was moderate or vigorous. Keep a simple weekly running total toward 150 moderate minutes (vigorous minutes can count about double). On light days, add short bouts that still count.

Tips for success. Break the week into chunks you can keep, such as five 30-minute sessions or shorter pieces across more days. Mix activities so the total is not a second daily-walk twin. Indoor options count when weather is bad.

How to track it. Log today’s minutes and your week-to-date total. Mark the week complete when you reach about 150 moderate minutes (or the vigorous equivalent).

Safety. DRAFT, needs review. Ask your clinician before a big jump in exercise if you have heart disease, chest pain with activity, or have been told to limit exercise. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.

Not medical advice. Keep taking prescribed medicines. Do not stop or change them.

Sources. AHA physical activity statement, 2021. https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196

ACC/AHA cholesterol guideline, 2026. https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423

AHA/ACC blood pressure guideline, 2025. https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0$minutes_copy$,
      $minutes_warn$DRAFT, needs review. Ask your clinician before a big jump in exercise if you have heart disease or have been told to limit exercise. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.$minutes_warn$,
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
    ),
    (
      'complete-a-5k',
      'Complete a 5K',
      array['movement']::text[],
      'blood_pressure',
      56,
      'Moderate',
      'Low to moderate',
      $fivek_copy$Train toward and finish a 5K race (or an equivalent timed 5K).

The evidence. Building sustained aerobic habit through training and a clear finish supports heart-healthy activity patterns linked with blood pressure and cholesterol benefit over time. This challenge is a milestone habit. It does not promise a specific blood pressure or lab change.

Daily instructions. Follow today’s plan type: easy run/walk, rest, or an optional quality or longer day. Check in with the distance or time you did. In race week, taper and complete the 5K. Use the dashboard Near you tile for local race listings when helpful.

Tips for success. A first 5K can be run/walk. Pick a race date about 6 to 8 weeks out, or set a date to time 5 kilometers on a known route. Keep most days easy.

How to track it. Log the day’s plan type and what you completed. On race day, log that you finished the 5K.

Safety. DRAFT, needs review. Ask your clinician before race training if you have a heart condition, chest pain with activity, or have been told to limit exercise. Increase distance gradually. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.

Not medical advice. Keep taking prescribed medicines. Do not stop or change them.

Sources. AHA physical activity statement, 2021. https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196

AHA/ACC blood pressure guideline, 2025. https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0$fivek_copy$,
      $fivek_warn$DRAFT, needs review. Ask your clinician before race training if you have a heart condition or have been told to limit exercise. Increase distance gradually. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.$fivek_warn$,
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
      'complete-a-10k',
      'Complete a 10K',
      array['movement']::text[],
      'blood_pressure',
      84,
      'Moderate',
      'Low to moderate',
      $tenk_copy$Train toward and finish a 10K race (or an equivalent timed 10K).

The evidence. A longer weekly aerobic base supports fitness and weight maintenance linked with blood pressure and LDL/CVD risk improvement over time. This challenge is a milestone habit. It does not promise a specific number change.

Daily instructions. Follow today’s plan type: easy day, rest, or one longer effort. Check in with distance or time. In race week, taper and complete the 10K. Use Near you for local events when helpful.

Tips for success. Build from a comfortable 5K base when you can. Keep most miles easy. Plan about 8 to 12 weeks to race day if you are stepping up from a 5K.

How to track it. Log the day’s plan type and what you completed. On race day, log that you finished the 10K.

Safety. DRAFT, needs review. Ask your clinician before longer race training if you have a heart condition or have been told to limit exercise. Increase distance gradually. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.

Not medical advice. Keep taking prescribed medicines. Do not stop or change them.

Sources. AHA physical activity statement, 2021. https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196

ACC/AHA cholesterol guideline, 2026. https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423$tenk_copy$,
      $tenk_warn$DRAFT, needs review. Ask your clinician before longer race training if you have a heart condition or have been told to limit exercise. Increase distance gradually. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.$tenk_warn$,
      jsonb_build_array(
        jsonb_build_object(
          'label', 'AHA physical activity statement, 2021',
          'url', 'https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196'
        ),
        jsonb_build_object(
          'label', 'ACC/AHA cholesterol guideline, 2026',
          'url', 'https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423'
        )
      )
    ),
    (
      'complete-a-half-marathon',
      'Complete a Half Marathon',
      array['movement']::text[],
      'blood_pressure',
      112,
      'Hard',
      'Low to moderate',
      $half_copy$Commit to a half-marathon finish with a structured multi-month build.

The evidence. Endurance training often raises weekly minutes well above guideline minimums and can support blood pressure and lipid risk when progressed sensibly. This challenge is a milestone habit. It does not promise a specific lab or blood pressure change.

Daily instructions. Check in on today’s key day type only: long day, easy day, rest, or optional quality. Log planned versus done. In race week, taper and finish the half marathon. Use Near you for local halves when helpful.

Tips for success. Plan about 12 to 16 weeks to race day. Keep most days easy. Protect sleep and recovery on long-week weeks.

How to track it. Log the day’s plan type and whether you completed it. On race day, log that you finished the half marathon.

Safety. DRAFT, needs review. Ask your clinician before half-marathon training if you have a heart condition, prior injury that limits running, or have been told to limit exercise. Increase distance gradually. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.

Not medical advice. Keep taking prescribed medicines. Do not stop or change them.

Sources. AHA physical activity statement, 2021. https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196

AHA/ACC blood pressure guideline, 2025. https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0$half_copy$,
      $half_warn$DRAFT, needs review. Ask your clinician before half-marathon training if you have a heart condition or have been told to limit exercise. Increase distance gradually. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.$half_warn$,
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
      'complete-a-marathon',
      'Complete a Marathon',
      array['movement']::text[],
      'blood_pressure',
      140,
      'Hard',
      'Low to moderate',
      $full_copy$Train toward and finish a full marathon as a major endurance milestone.

The evidence. High aerobic volume can support blood pressure and cardiovascular risk markers when progressed carefully. This challenge is habit and milestone check-in only. It does not promise a specific medical result.

Daily instructions. Check in on today’s plan type: long, easy, rest, or optional quality. Emphasize consistency over hard prescriptions. In race week, taper and complete the marathon. Use Near you for local marathons when helpful.

Tips for success. Plan about 16 to 20 or more weeks to race day. Build from a solid half-marathon base when you can. Keep most miles easy and protect recovery.

How to track it. Log the day’s plan type and whether you completed it. On race day, log that you finished the marathon.

Safety. DRAFT, needs review. Ask your clinician before marathon training if you have a heart condition, concerning symptoms with exercise, or have been told to limit exercise. Increase distance gradually. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.

Not medical advice. Keep taking prescribed medicines. Do not stop or change them.

Sources. AHA physical activity statement, 2021. https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196

ACC/AHA cholesterol guideline, 2026. https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423$full_copy$,
      $full_warn$DRAFT, needs review. Ask your clinician before marathon training if you have a heart condition or have been told to limit exercise. Increase distance gradually. Stop for chest pain, severe shortness of breath, or dizziness. Keep taking prescribed medicines. Do not stop or change them.$full_warn$,
      jsonb_build_array(
        jsonb_build_object(
          'label', 'AHA physical activity statement, 2021',
          'url', 'https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196'
        ),
        jsonb_build_object(
          'label', 'ACC/AHA cholesterol guideline, 2026',
          'url', 'https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423'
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
    ('attend-a-fitness-class-once-a-week', 'blood_pressure'),
    ('obtain-150-minutes-exercise-per-week', 'blood_pressure'),
    ('obtain-150-minutes-exercise-per-week', 'cholesterol'),
    ('complete-a-5k', 'blood_pressure'),
    ('complete-a-5k', 'cholesterol'),
    ('complete-a-10k', 'blood_pressure'),
    ('complete-a-10k', 'cholesterol'),
    ('complete-a-half-marathon', 'blood_pressure'),
    ('complete-a-half-marathon', 'cholesterol'),
    ('complete-a-marathon', 'blood_pressure'),
    ('complete-a-marathon', 'cholesterol')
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
  'attend-a-fitness-class-once-a-week',
  'obtain-150-minutes-exercise-per-week',
  'complete-a-5k',
  'complete-a-10k',
  'complete-a-half-marathon',
  'complete-a-marathon'
)
order by slug;
