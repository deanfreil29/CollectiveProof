-- Add Sleep 7-9 Hours, Avoid Sugar-Sweetened Drinks, Quit Smoking, and Quit Vaping.
-- Paste this whole file once in the Supabase SQL editor (testing first).
-- Safe to re-run: inserts only when the slug is missing; instruction updates stay on draft rows.
-- Status is live so the challenges appear in Find Challenges. Content review stays draft
-- until a clinician approves the medical copy. Quit Smoking and Quit Vaping use careful DRAFT safety wording.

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
  42,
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
      'sleep-7-9-hours',
      'Sleep 7-9 Hours',
      array['easiest_wins']::text[],
      'blood_pressure',
      $sleep_copy$Aim for 7 to 9 hours of sleep most nights as part of heart-healthy habits.

The evidence. Getting enough sleep is recommended in heart and blood pressure guidance. Short or irregular sleep is linked with higher blood pressure and higher cardiovascular risk. This challenge supports a healthy sleep window. It does not treat sleep apnea or replace a sleep study.

Daily instructions. Plan a sleep window that gives you 7 to 9 hours in bed most nights. Keep a steady bedtime and wake time, including weekends when you can.

Tips for success. Dim screens and bright lights in the hour before bed. Keep the bedroom cool and dark. If you cannot sleep after about 20 minutes, get up for a quiet activity and return when sleepy.

How to track it. Log bedtime, wake time, and estimated hours asleep each day. Note nights under 7 hours.

Safety. Loud snoring plus daytime sleepiness is a reason to ask about sleep apnea testing. Do not start a sleep medicine without clinician advice. This challenge is not a treatment for insomnia or sleep apnea.

Not medical advice. Keep taking prescribed medicines. Do not stop or change them.

Sources. AHA/ACC blood pressure guideline, 2025. https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0

AHA sleep and cardiovascular health statement, 2022. https://www.ahajournals.org/doi/10.1161/CIR.0000000000001064$sleep_copy$,
      'Easy',
      'Free',
      $sleep_warn$DRAFT, needs review. Loud snoring plus daytime sleepiness is a reason to ask about sleep apnea testing. Do not start a sleep medicine without clinician advice. Keep taking prescribed medicines. Do not stop or change them.$sleep_warn$,
      jsonb_build_array(
        jsonb_build_object(
          'label', 'AHA/ACC blood pressure guideline, 2025',
          'url', 'https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0'
        ),
        jsonb_build_object(
          'label', 'AHA sleep and cardiovascular health statement, 2022',
          'url', 'https://www.ahajournals.org/doi/10.1161/CIR.0000000000001064'
        )
      )
    ),
    (
      'avoid-sugar-sweetened-drinks',
      'Avoid Sugar-Sweetened Drinks',
      array['easiest_wins']::text[],
      'triglycerides',
      $ssb_copy$Replace sugar-sweetened drinks with water, unsweetened tea, or other drinks without added sugar.

The evidence. Heart and cholesterol guidance recommends limiting sugar-sweetened beverages. These drinks add sugar without much nutrition and are linked with weight gain and higher triglycerides. Swapping them for unsweetened drinks is a practical habit change. This is not a promise of a specific lab change for every person.

Daily instructions. Do not drink sugar-sweetened soda, sweet tea, energy drinks, or juice drinks with added sugar. Choose water, sparkling water, or unsweetened tea or coffee instead.

Tips for success. Keep a filled water bottle where you usually reach for a sweet drink. If you miss the fizz, try sparkling water with lemon. Check labels for added sugar on bottled teas and sports drinks.

How to track it. Log each sugar-sweetened drink you skip and what you drank instead. Count juice drinks and flavored coffees with syrups when they have added sugar.

Safety. People with diabetes who use insulin or medicines that can cause low blood sugar should ask their care team before a big change in sugary drinks. Keep taking prescribed medicines. Do not stop or change them.

Not medical advice. Keep taking prescribed medicines. Do not stop or change them.

Sources. ACC/AHA cholesterol guideline, 2026. https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423

AHA/ACC blood pressure guideline, 2025. https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0$ssb_copy$,
      'Easy',
      'Free',
      $ssb_warn$DRAFT, needs review. People with diabetes who use insulin or medicines that can cause low blood sugar should ask their care team before a big change in sugary drinks. Keep taking prescribed medicines. Do not stop or change them.$ssb_warn$,
      jsonb_build_array(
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
      'quit-smoking',
      'Quit Smoking',
      array['easiest_wins']::text[],
      'blood_pressure',
      $smoke_copy$Quit smoking cigarettes and other smoked tobacco. Quitting is one of the strongest steps you can take for heart and blood vessel health.

The evidence. Stopping smoking is strongly recommended to lower cardiovascular risk. Counseling plus FDA-approved medicine gives the best chance of quitting for good. Benefits begin after quitting and grow over time. This challenge supports quitting. It does not promise a specific blood pressure or cholesterol change, and it is not a substitute for medical quit support.

Daily instructions. Do not smoke cigarettes, cigars, or other smoked tobacco today. If you slip, note it, reset, and continue. Use a quit plan that includes coaching, a free quit app or text program, and medicine when they fit you.

Tips for success. Pick a quit day. Remove cigarettes, ashtrays, and lighters from home and car. Tell one supportive person. Plan what you will do in the moments you usually smoke, such as a short walk or a glass of water.

Free digital tools (not ads or affiliates): Smokefree.gov has a quit-plan builder, SmokefreeTXT daily texts, and the quitSTART app for check-ins, trigger alerts, craving tips, and getting back on track after a slip (https://smokefree.gov/ and https://smokefree.gov/tools-tips/quitstart). QuitGuide is another free federal-linked app for tracking cravings, stress, and progress (https://everytrycounts.betobaccofree.hhs.gov/). Use whichever you will actually open.

Nicotine replacement therapy (NRT) is sold over the counter as a patch, gum, or lozenge. The patch gives a steady level of nicotine; gum or lozenge can cover breakthrough cravings. Many people do better with a patch plus gum or lozenge—follow the package and ask a pharmacist how to start. Prescription NRT (inhaler or nasal spray) needs a clinician. Practical guides: CDC how to quit and how to combine medicines, and FDA consumer pages on approved products.

Prescription stop-smoking pills such as varenicline and bupropion can raise quit rates for some adults. This app does not prescribe them. Ask your clinician whether one fits you, what side effects to watch for, and how to combine a pill with counseling or NRT.

Coaching: call 1-800-QUIT-NOW (1-800-784-8669) for free quitline counseling in the U.S. Ask about group classes at a clinic, hospital, or community program, and whether your employer or health plan covers counseling or medicine. Combining counseling with medicine usually works better than either alone.

How to track it. Log smoke-free days. If you smoke, log how many and what triggered it.

Safety. DRAFT, needs review. Nicotine withdrawal can include irritability, trouble sleeping, and strong cravings. People who smoke heavily or have had withdrawal before should ask a clinician about medicines and counseling before quitting abruptly. Do not use this app as your only quit plan if you have unstable heart disease or other serious illness—get in-person advice. Call 1-800-QUIT-NOW (1-800-784-8669) in the U.S. for free quitline help. Keep taking prescribed medicines. Do not stop or change them.

Not medical advice. Keep taking prescribed medicines. Do not stop or change them.

Sources. CDC: How to quit smoking. https://www.cdc.gov/tobacco/about/how-to-quit.html

Smokefree.gov (NCI). https://smokefree.gov/

quitSTART app. https://smokefree.gov/tools-tips/quitstart

CDC: combining quit-smoking medicines. https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/quit-smoking-medications/how-to-use-quit-smoking-medicines/how-to-combine-medicines.html

FDA: Want to quit smoking? FDA-approved products can help. https://www.fda.gov/consumers/consumer-updates/want-quit-smoking-fda-approved-products-can-help

American Cancer Society: how to quit smoking. https://www.cancer.org/cancer/risk-prevention/tobacco/guide-to-quitting-smoking.html$smoke_copy$,
      'Hard',
      'Free to low',
      $smoke_warn$DRAFT, needs review. Nicotine withdrawal can include irritability, trouble sleeping, and strong cravings. Ask a clinician about medicines and counseling before quitting abruptly if you smoke heavily. Call 1-800-QUIT-NOW (1-800-784-8669) in the U.S. for free quitline help. Keep taking prescribed medicines. Do not stop or change them.$smoke_warn$,
      jsonb_build_array(
        jsonb_build_object(
          'label', 'CDC: How to quit smoking',
          'url', 'https://www.cdc.gov/tobacco/about/how-to-quit.html'
        ),
        jsonb_build_object(
          'label', 'Smokefree.gov (NCI)',
          'url', 'https://smokefree.gov/'
        ),
        jsonb_build_object(
          'label', 'quitSTART app',
          'url', 'https://smokefree.gov/tools-tips/quitstart'
        ),
        jsonb_build_object(
          'label', 'CDC: combining quit-smoking medicines',
          'url', 'https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/quit-smoking-medications/how-to-use-quit-smoking-medicines/how-to-combine-medicines.html'
        ),
        jsonb_build_object(
          'label', 'FDA: Want to quit smoking? FDA-approved products can help',
          'url', 'https://www.fda.gov/consumers/consumer-updates/want-quit-smoking-fda-approved-products-can-help'
        ),
        jsonb_build_object(
          'label', 'American Cancer Society: how to quit smoking',
          'url', 'https://www.cancer.org/cancer/risk-prevention/tobacco/guide-to-quitting-smoking.html'
        )
      )
    ),
    (
      'quit-vaping',
      'Quit Vaping',
      array['easiest_wins']::text[],
      'blood_pressure',
      $vape_copy$Quit vaping nicotine e-cigarettes. Quitting nicotine supports heart and blood vessel health.

The evidence. Nicotine products raise heart rate and can raise blood pressure in the short term. Guidance for heart health supports avoiding nicotine, including e-cigarettes, when the goal is to quit. This challenge supports stopping vaping. It does not claim vaping is safer than smoking as a long-term habit, and it does not promise a specific blood pressure number.

Daily instructions. Do not use nicotine e-cigarettes, pods, or disposables today. If you slip, note it, reset, and continue. Use clinician advice, counseling, or a quitline when you have a plan.

Tips for success. Remove devices, pods, and chargers from easy reach. Change the routines tied to vaping, such as after meals or during breaks. Ask your clinician about nicotine replacement or other medicines if cravings are strong. Do not start smoking cigarettes to replace vaping.

How to track it. Log vape-free days. If you vape, log how often and what triggered it.

Safety. DRAFT, needs review. Nicotine withdrawal can include irritability, trouble sleeping, and strong cravings. Ask a clinician before quitting abruptly if you use nicotine heavily or have heart disease. Call 1-800-QUIT-NOW (1-800-784-8669) in the U.S. for free quitline help. Keep taking prescribed medicines. Do not stop or change them.

Not medical advice. Keep taking prescribed medicines. Do not stop or change them.

Sources. AHA e-cigarettes and vaping resources. https://www.heart.org/en/healthy-living/healthy-lifestyle/quit-smoking-tobacco/e-cigarettes-and-vaping

AHA/ACC blood pressure guideline, 2025. https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0$vape_copy$,
      'Hard',
      'Free to low',
      $vape_warn$DRAFT, needs review. Nicotine withdrawal can include irritability, trouble sleeping, and strong cravings. Ask a clinician before quitting abruptly if you use nicotine heavily or have heart disease. Call 1-800-QUIT-NOW (1-800-784-8669) in the U.S. for free quitline help. Keep taking prescribed medicines. Do not stop or change them.$vape_warn$,
      jsonb_build_array(
        jsonb_build_object(
          'label', 'AHA e-cigarettes and vaping resources',
          'url', 'https://www.heart.org/en/healthy-living/healthy-lifestyle/quit-smoking-tobacco/e-cigarettes-and-vaping'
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
  instructions,
  difficulty,
  estimated_cost,
  doctor_warning,
  sources
)
where not exists (
  select 1 from public.missions existing where existing.slug = v.slug
);

-- Refresh Quit Smoking draft copy if the row already exists from an earlier paste of this file.
do $smoke_refresh_block$
declare
  smoke_text text := $smoke_refresh$Quit smoking cigarettes and other smoked tobacco. Quitting is one of the strongest steps you can take for heart and blood vessel health.

The evidence. Stopping smoking is strongly recommended to lower cardiovascular risk. Counseling plus FDA-approved medicine gives the best chance of quitting for good. Benefits begin after quitting and grow over time. This challenge supports quitting. It does not promise a specific blood pressure or cholesterol change, and it is not a substitute for medical quit support.

Daily instructions. Do not smoke cigarettes, cigars, or other smoked tobacco today. If you slip, note it, reset, and continue. Use a quit plan that includes coaching, a free quit app or text program, and medicine when they fit you.

Tips for success. Pick a quit day. Remove cigarettes, ashtrays, and lighters from home and car. Tell one supportive person. Plan what you will do in the moments you usually smoke, such as a short walk or a glass of water.

Free digital tools (not ads or affiliates): Smokefree.gov has a quit-plan builder, SmokefreeTXT daily texts, and the quitSTART app for check-ins, trigger alerts, craving tips, and getting back on track after a slip (https://smokefree.gov/ and https://smokefree.gov/tools-tips/quitstart). QuitGuide is another free federal-linked app for tracking cravings, stress, and progress (https://everytrycounts.betobaccofree.hhs.gov/). Use whichever you will actually open.

Nicotine replacement therapy (NRT) is sold over the counter as a patch, gum, or lozenge. The patch gives a steady level of nicotine; gum or lozenge can cover breakthrough cravings. Many people do better with a patch plus gum or lozenge—follow the package and ask a pharmacist how to start. Prescription NRT (inhaler or nasal spray) needs a clinician. Practical guides: CDC how to quit and how to combine medicines, and FDA consumer pages on approved products.

Prescription stop-smoking pills such as varenicline and bupropion can raise quit rates for some adults. This app does not prescribe them. Ask your clinician whether one fits you, what side effects to watch for, and how to combine a pill with counseling or NRT.

Coaching: call 1-800-QUIT-NOW (1-800-784-8669) for free quitline counseling in the U.S. Ask about group classes at a clinic, hospital, or community program, and whether your employer or health plan covers counseling or medicine. Combining counseling with medicine usually works better than either alone.

How to track it. Log smoke-free days. If you smoke, log how many and what triggered it.

Safety. DRAFT, needs review. Nicotine withdrawal can include irritability, trouble sleeping, and strong cravings. People who smoke heavily or have had withdrawal before should ask a clinician about medicines and counseling before quitting abruptly. Do not use this app as your only quit plan if you have unstable heart disease or other serious illness—get in-person advice. Call 1-800-QUIT-NOW (1-800-784-8669) in the U.S. for free quitline help. Keep taking prescribed medicines. Do not stop or change them.

Not medical advice. Keep taking prescribed medicines. Do not stop or change them.

Sources. CDC: How to quit smoking. https://www.cdc.gov/tobacco/about/how-to-quit.html

Smokefree.gov (NCI). https://smokefree.gov/

quitSTART app. https://smokefree.gov/tools-tips/quitstart

CDC: combining quit-smoking medicines. https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/quit-smoking-medications/how-to-use-quit-smoking-medicines/how-to-combine-medicines.html

FDA: Want to quit smoking? FDA-approved products can help. https://www.fda.gov/consumers/consumer-updates/want-quit-smoking-fda-approved-products-can-help

American Cancer Society: how to quit smoking. https://www.cancer.org/cancer/risk-prevention/tobacco/guide-to-quitting-smoking.html$smoke_refresh$;
begin
  update public.missions
  set
    instructions = smoke_text,
    how_it_works = to_jsonb(string_to_array(smoke_text, E'\n\n')),
    doctor_warning = $smoke_warn_refresh$DRAFT, needs review. Nicotine withdrawal can include irritability, trouble sleeping, and strong cravings. Ask a clinician about medicines and counseling before quitting abruptly if you smoke heavily. Call 1-800-QUIT-NOW (1-800-784-8669) in the U.S. for free quitline help. Keep taking prescribed medicines. Do not stop or change them.$smoke_warn_refresh$,
    sources = jsonb_build_array(
      jsonb_build_object('label', 'CDC: How to quit smoking', 'url', 'https://www.cdc.gov/tobacco/about/how-to-quit.html'),
      jsonb_build_object('label', 'Smokefree.gov (NCI)', 'url', 'https://smokefree.gov/'),
      jsonb_build_object('label', 'quitSTART app', 'url', 'https://smokefree.gov/tools-tips/quitstart'),
      jsonb_build_object('label', 'CDC: combining quit-smoking medicines', 'url', 'https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/quit-smoking-medications/how-to-use-quit-smoking-medicines/how-to-combine-medicines.html'),
      jsonb_build_object('label', 'FDA: Want to quit smoking? FDA-approved products can help', 'url', 'https://www.fda.gov/consumers/consumer-updates/want-quit-smoking-fda-approved-products-can-help'),
      jsonb_build_object('label', 'American Cancer Society: how to quit smoking', 'url', 'https://www.cancer.org/cancer/risk-prevention/tobacco/guide-to-quitting-smoking.html')
    )
  where slug = 'quit-smoking'
    and content_review_status = 'draft';
end
$smoke_refresh_block$;

insert into public.mission_conditions (mission_id, condition_id)
select missions.id, conditions.id
from (
  values
    ('sleep-7-9-hours', 'blood_pressure'),
    ('sleep-7-9-hours', 'cholesterol'),
    ('avoid-sugar-sweetened-drinks', 'blood_pressure'),
    ('avoid-sugar-sweetened-drinks', 'cholesterol'),
    ('quit-smoking', 'blood_pressure'),
    ('quit-smoking', 'cholesterol'),
    ('quit-vaping', 'blood_pressure'),
    ('quit-vaping', 'cholesterol')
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
  (instructions like '%Daily instructions.%') as has_daily_instructions,
  (instructions like '%The evidence.%') as has_evidence,
  (instructions like '%Not medical advice.%') as has_disclaimer
from public.missions
where slug in (
  'sleep-7-9-hours',
  'avoid-sugar-sweetened-drinks',
  'quit-smoking',
  'quit-vaping'
)
order by slug;
