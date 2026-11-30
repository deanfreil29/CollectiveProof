-- Testing project id starts with mwxc and ends with kiyv.
-- Run after 20261126020000_learn_content.sql.
-- Adds 15 sourced drafts, bringing the library to 10 blood-pressure guides
-- and 10 cholesterol guides. It never overwrites an existing article.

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
  seed.key_number,
  seed.bottom_line,
  seed.minutes,
  seed.sources,
  seed.action_type,
  seed.action_target,
  false,
  'draft',
  'DRAFT, needs review'
from (
  values
    (
      'understanding-systolic-and-diastolic',
      'Systolic and diastolic pressure, explained',
      'start_here',
      'blood_pressure',
      $article$
Blood pressure is written as two numbers. Systolic blood pressure, or SBP, is the pressure in the arteries while the heart contracts. Diastolic blood pressure, or DBP, is the pressure while the heart relaxes between beats.

Both numbers matter. A clinician looks at repeated measurements rather than one isolated result, because activity, stress, caffeine, pain, sleep, and measurement technique can temporarily change a reading.

Use the same arm and a properly fitted upper-arm cuff when tracking a trend. Record SBP and DBP together as one reading, such as 128/78 mmHg.

Keep taking prescribed medicines. Do not stop or change them based on this guide or one home reading.
$article$,
      'A blood-pressure reading always pairs systolic pressure over diastolic pressure.',
      'Record SBP and DBP together and focus on a pattern of correctly measured readings.',
      3,
      jsonb_build_array(
        jsonb_build_object('label', 'American Heart Association: Understanding readings', 'url', 'https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings'),
        jsonb_build_object('label', 'CDC: About high blood pressure', 'url', 'https://www.cdc.gov/high-blood-pressure/about/index.html')
      ),
      'start_mission',
      '7-day-bp-baseline'
    ),
    (
      'what-blood-pressure-numbers-mean',
      'What your blood-pressure numbers mean',
      'start_here',
      'blood_pressure',
      $article$
Blood-pressure categories help clinicians describe risk, but a diagnosis is not based on one home result. The American Heart Association lists normal blood pressure as below 120/80 mmHg and hypertension beginning at 130 systolic or 80 diastolic. Clinical decisions also depend on repeated readings, health history, and overall cardiovascular risk.

Home readings can differ from office readings. Some people have higher values in a clinic, while others have normal clinic values but higher readings elsewhere. A home log can help a clinician see that pattern.

A reading of 180/120 mmHg or higher should be repeated after at least one minute. A very high reading with chest pain, shortness of breath, weakness, vision change, or difficulty speaking needs emergency care.

Keep taking prescribed medicines. Do not stop or change them without speaking with a clinician.
$article$,
      'A diagnosis depends on repeated readings, not one isolated number.',
      'Use categories as context, then discuss a consistent home pattern with a clinician.',
      4,
      jsonb_build_array(
        jsonb_build_object('label', 'American Heart Association: Blood-pressure categories', 'url', 'https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings'),
        jsonb_build_object('label', 'CDC: Measuring your blood pressure', 'url', 'https://www.cdc.gov/high-blood-pressure/measure/index.html')
      ),
      'start_mission',
      '7-day-bp-baseline'
    ),
    (
      'sodium-and-blood-pressure',
      'How sodium affects blood pressure',
      'mission_guide',
      'blood_pressure',
      $article$
Sodium helps regulate fluid balance and nerve function. When sodium intake is high, the body may retain more fluid, which can increase pressure in blood vessels. People vary in how strongly their blood pressure responds.

Most dietary sodium comes from packaged, prepared, and restaurant foods rather than the salt shaker alone. Comparing labels, choosing lower-sodium versions, rinsing canned foods, and flavoring with herbs or acids can reduce intake without requiring a completely salt-free diet.

The American Heart Association recommends no more than 2,300 mg of sodium per day for most adults and an ideal limit of 1,500 mg for many people with high blood pressure. Individual advice may differ.

Keep taking prescribed medicines. Do not stop or change them when changing sodium intake.
$article$,
      'Most sodium in the typical diet comes from prepared and packaged foods.',
      'Small, repeatable food swaps can reduce sodium while preserving flavor and adequate nutrition.',
      4,
      jsonb_build_array(
        jsonb_build_object('label', 'American Heart Association: Sodium and salt', 'url', 'https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/sodium'),
        jsonb_build_object('label', 'FDA: Sodium in your diet', 'url', 'https://www.fda.gov/food/nutrition-education-resources-materials/sodium-your-diet')
      ),
      'start_mission',
      'cut-sodium'
    ),
    (
      'walking-for-blood-pressure',
      'Why regular walking supports blood pressure',
      'mission_guide',
      'blood_pressure',
      $article$
Regular aerobic activity helps the heart and blood vessels work more efficiently. Brisk walking is one accessible form, and activity can be accumulated in shorter sessions when a continuous session is not practical.

Federal physical-activity guidance recommends at least 150 minutes of moderate-intensity aerobic activity each week for most adults, plus muscle-strengthening activity on two days. People who are inactive can start with smaller amounts and build gradually.

Moderate intensity usually means breathing faster while still being able to speak in short sentences. Stop and seek medical advice for chest pain, fainting, or severe shortness of breath.

Keep taking prescribed medicines. Physical activity complements, rather than replaces, prescribed treatment.
$article$,
      'The weekly target for most adults is at least 150 minutes of moderate aerobic activity.',
      'A repeatable walking routine can support cardiovascular health even when activity is split into shorter sessions.',
      4,
      jsonb_build_array(
        jsonb_build_object('label', 'HHS: Physical Activity Guidelines', 'url', 'https://health.gov/our-work/nutrition-physical-activity/physical-activity-guidelines'),
        jsonb_build_object('label', 'CDC: Physical activity basics', 'url', 'https://www.cdc.gov/physical-activity/php/about/index.html')
      ),
      'start_mission',
      '30-minute-daily-walk'
    ),
    (
      'dash-style-eating',
      'A practical guide to DASH-style eating',
      'mission_guide',
      'blood_pressure',
      $article$
DASH stands for Dietary Approaches to Stop Hypertension. The eating pattern emphasizes vegetables, fruit, whole grains, beans, nuts, fish, poultry, and low-fat dairy while limiting sodium, sweets, and foods high in saturated fat.

DASH is a pattern rather than a list of special products. A practical plate might pair vegetables with beans, fish, or poultry and a whole grain. Gradual substitutions are often easier to maintain than replacing an entire diet at once.

People with kidney disease, potassium restrictions, food allergies, or other medical needs should ask a clinician or dietitian how to adapt the pattern.

Keep taking prescribed medicines. Do not stop or change them when changing your eating pattern.
$article$,
      'DASH is a flexible eating pattern built around minimally processed foods.',
      'Start with one repeatable meal or food swap, then build a broader pattern over time.',
      5,
      jsonb_build_array(
        jsonb_build_object('label', 'NHLBI: DASH eating plan', 'url', 'https://www.nhlbi.nih.gov/education/dash-eating-plan'),
        jsonb_build_object('label', 'MedlinePlus: DASH diet', 'url', 'https://medlineplus.gov/ency/patientinstructions/000784.htm')
      ),
      'start_mission',
      'mediterranean-diet'
    ),
    (
      'ace-inhibitors-explained',
      'ACE inhibitors: what to know',
      'meds_procedures',
      'blood_pressure',
      $article$
ACE inhibitors lower blood pressure by reducing production of angiotensin II, a hormone that narrows blood vessels. Examples include lisinopril, enalapril, and benazepril.

Possible effects include dizziness, higher potassium, changes in kidney function, and a persistent dry cough. Swelling of the lips, tongue, face, or throat can be a medical emergency. Clinicians may check kidney function and potassium after starting or changing a dose.

ACE inhibitors are not used during pregnancy. They can also interact with potassium supplements, salt substitutes containing potassium, and some other medicines.

Keep taking prescribed medicines. Do not stop or change an ACE inhibitor without speaking with the prescriber.
$article$,
      'Kidney function and potassium are commonly monitored with ACE inhibitors.',
      'Know the common cough and dizziness effects, and seek emergency help for facial or throat swelling.',
      5,
      jsonb_build_array(
        jsonb_build_object('label', 'MedlinePlus: ACE inhibitors', 'url', 'https://medlineplus.gov/ency/article/007472.htm'),
        jsonb_build_object('label', 'American Heart Association: Blood-pressure medicines', 'url', 'https://www.heart.org/en/health-topics/high-blood-pressure/changes-you-can-make-to-manage-high-blood-pressure/types-of-blood-pressure-medications')
      ),
      'see_reviews',
      'item/ace-inhibitor'
    ),
    (
      'arbs-explained',
      'ARBs: what to know',
      'meds_procedures',
      'blood_pressure',
      $article$
Angiotensin II receptor blockers, or ARBs, relax blood vessels by blocking the effects of angiotensin II. Examples include losartan, valsartan, and candesartan.

Possible effects include dizziness, higher potassium, and changes in kidney function. Clinicians may order blood tests after treatment begins or a dose changes. ARBs are less likely than ACE inhibitors to cause a dry cough, although every medicine has individual risks.

ARBs are not used during pregnancy. Potassium supplements, potassium-containing salt substitutes, and other medicines can interact with them.

Keep taking prescribed medicines. Do not stop or change an ARB without speaking with the prescriber.
$article$,
      'ARBs affect the same hormone system as ACE inhibitors but block its receptor.',
      'Monitoring kidney function, potassium, symptoms, and blood pressure helps a prescriber assess an ARB.',
      5,
      jsonb_build_array(
        jsonb_build_object('label', 'MedlinePlus: ARBs', 'url', 'https://medlineplus.gov/ency/patientinstructions/000968.htm'),
        jsonb_build_object('label', 'American Heart Association: Blood-pressure medicines', 'url', 'https://www.heart.org/en/health-topics/high-blood-pressure/changes-you-can-make-to-manage-high-blood-pressure/types-of-blood-pressure-medications')
      ),
      'see_reviews',
      'item/angiotensin-receptor-blocker'
    ),
    (
      'calcium-channel-blockers-explained',
      'Calcium channel blockers: what to know',
      'meds_procedures',
      'blood_pressure',
      $article$
Calcium channel blockers reduce calcium movement into heart and blood-vessel muscle cells. Some mainly relax blood vessels, while others also slow heart rate. Examples include amlodipine, diltiazem, and verapamil.

Possible effects depend on the specific medicine. They may include ankle swelling, flushing, dizziness, constipation, or a slower heart rate. Grapefruit can interact with some calcium channel blockers.

Because medicines in this group act differently, another person’s experience may not predict your own. A pharmacist can check food and medicine interactions.

Keep taking prescribed medicines. Do not stop or change a calcium channel blocker without speaking with the prescriber.
$article$,
      'Calcium channel blockers differ in how strongly they affect blood vessels and heart rate.',
      'Use the exact medicine name when checking expected effects and interactions.',
      5,
      jsonb_build_array(
        jsonb_build_object('label', 'MedlinePlus: Calcium channel blockers', 'url', 'https://medlineplus.gov/ency/article/007484.htm'),
        jsonb_build_object('label', 'American Heart Association: Blood-pressure medicines', 'url', 'https://www.heart.org/en/health-topics/high-blood-pressure/changes-you-can-make-to-manage-high-blood-pressure/types-of-blood-pressure-medications')
      ),
      'see_reviews',
      'item/calcium-channel-blocker'
    ),
    (
      'myth-high-blood-pressure-has-symptoms',
      'Myth: You can feel when blood pressure is high',
      'myth_vs_fact',
      'blood_pressure',
      $article$
High blood pressure usually has no warning signs or symptoms. Feeling calm or physically well does not show that a reading is normal, and headaches are not a reliable way to screen for hypertension.

The only way to know blood pressure is to measure it correctly. Home measurements can complement clinic readings when the cuff is validated, fits correctly, and is used with consistent technique.

Very high pressure with symptoms such as chest pain, shortness of breath, weakness, vision change, or difficulty speaking is different and can require emergency care.

Keep taking prescribed medicines. Do not stop or change them because you feel well.
$article$,
      'High blood pressure is usually symptomless.',
      'Measure rather than guess: feeling well does not rule out high blood pressure.',
      3,
      jsonb_build_array(
        jsonb_build_object('label', 'CDC: About high blood pressure', 'url', 'https://www.cdc.gov/high-blood-pressure/about/index.html'),
        jsonb_build_object('label', 'MedlinePlus: High blood pressure', 'url', 'https://medlineplus.gov/highbloodpressure.html')
      ),
      'start_mission',
      '7-day-bp-baseline'
    ),
    (
      'non-hdl-and-apob',
      'Beyond LDL: non-HDL cholesterol and ApoB',
      'start_here',
      'cholesterol',
      $article$
LDL cholesterol is the most familiar cholesterol measure, but it is not the only way to estimate atherogenic particles. Non-HDL cholesterol is total cholesterol minus HDL cholesterol. It includes cholesterol carried by LDL and other particles that can contribute to plaque.

Apolipoprotein B, or ApoB, measures a protein found once on each atherogenic particle. It can add information when triglycerides are high, diabetes is present, or LDL and other risk markers do not agree.

Not every person needs an ApoB test. A clinician chooses tests based on medical history, family history, and how the result would change a decision.

Keep taking prescribed medicines. Do not stop or change them based on one laboratory value.
$article$,
      'Non-HDL cholesterol equals total cholesterol minus HDL cholesterol.',
      'LDL, non-HDL cholesterol, and ApoB describe related but not identical aspects of cardiovascular risk.',
      5,
      jsonb_build_array(
        jsonb_build_object('label', 'MedlinePlus: Cholesterol levels', 'url', 'https://medlineplus.gov/lab-tests/cholesterol-levels-what-you-need-to-know/'),
        jsonb_build_object('label', 'American Heart Association: Cholesterol tools and resources', 'url', 'https://www.heart.org/en/health-topics/cholesterol')
      ),
      'see_reviews',
      'mission/mediterranean-diet'
    ),
    (
      'understanding-triglycerides',
      'Triglycerides, explained',
      'start_here',
      'cholesterol',
      $article$
Triglycerides are the main form in which the body stores fat. A lipid panel reports the amount circulating in blood. Values can be affected by a recent meal, alcohol, diabetes, thyroid conditions, body weight, genetics, and some medicines.

Persistently high triglycerides can be part of cardiovascular risk. Very high levels also increase the risk of pancreatitis. Whether a fasting repeat test is needed depends on the result and the reason for testing.

Treatment depends on the level and the cause. It may include changes in alcohol intake, food pattern, activity, diabetes management, or prescribed medicine.

Keep taking prescribed medicines. Do not stop or change them based on this guide.
$article$,
      'Triglycerides can change substantially with meals, alcohol, and metabolic health.',
      'Interpret triglycerides with the rest of the lipid panel and the conditions that can raise them.',
      4,
      jsonb_build_array(
        jsonb_build_object('label', 'MedlinePlus: Triglycerides', 'url', 'https://medlineplus.gov/triglycerides.html'),
        jsonb_build_object('label', 'CDC: About cholesterol', 'url', 'https://www.cdc.gov/cholesterol/about/index.html')
      ),
      'see_reviews',
      'mission/mediterranean-diet'
    ),
    (
      'soluble-fiber-and-ldl',
      'How soluble fiber can support lower LDL',
      'mission_guide',
      'cholesterol',
      $article$
Soluble fiber forms a gel in the digestive tract. It can reduce absorption of bile acids, prompting the liver to use more cholesterol to make replacement bile. Oats, barley, beans, lentils, apples, citrus, and psyllium contain soluble fiber.

Increase fiber gradually and drink enough fluid to reduce bloating or constipation. Psyllium can affect absorption of some medicines, so the timing may need to be separated; a pharmacist can give medicine-specific advice.

Fiber-rich foods also provide nutrients and can replace foods higher in saturated fat. Supplements do not reproduce every benefit of a varied eating pattern.

Keep taking prescribed medicines. Do not stop or change them when adding fiber.
$article$,
      'Soluble fiber can reduce bile-acid absorption in the digestive tract.',
      'Build soluble fiber gradually through foods or a carefully used supplement.',
      4,
      jsonb_build_array(
        jsonb_build_object('label', 'MedlinePlus: Dietary fiber', 'url', 'https://medlineplus.gov/dietaryfiber.html'),
        jsonb_build_object('label', 'NHLBI: Therapeutic Lifestyle Changes', 'url', 'https://www.nhlbi.nih.gov/education/TLC-Therapeutic-Lifestyle-Changes-Lowering-Cholesterol')
      ),
      'start_mission',
      'psyllium-10g-a-day'
    ),
    (
      'plant-sterols-and-ldl',
      'Plant sterols and LDL: what to know',
      'mission_guide',
      'cholesterol',
      $article$
Plant sterols and stanols have a structure similar to cholesterol. In the intestine, they compete with cholesterol for absorption, so less cholesterol enters the bloodstream.

Small amounts occur naturally in plant foods. Larger amounts are added to some fortified spreads, drinks, and supplements. Product serving sizes matter, and more is not necessarily better.

Sterol products may not be appropriate for everyone, including people with the rare condition sitosterolemia. A clinician or dietitian can help fit them into an overall plan.

Keep taking prescribed medicines. Do not stop or change them when adding a sterol product.
$article$,
      'Plant sterols work mainly by reducing cholesterol absorption in the intestine.',
      'Check the serving and use sterols as one part of an overall LDL-lowering plan.',
      4,
      jsonb_build_array(
        jsonb_build_object('label', 'NCCIH: High cholesterol and natural products', 'url', 'https://www.nccih.nih.gov/health/high-cholesterol-and-natural-products-what-the-science-says'),
        jsonb_build_object('label', 'NHLBI: Therapeutic Lifestyle Changes', 'url', 'https://www.nhlbi.nih.gov/education/TLC-Therapeutic-Lifestyle-Changes-Lowering-Cholesterol')
      ),
      'start_mission',
      'plant-sterols-2g-a-day'
    ),
    (
      'ezetimibe-explained',
      'Ezetimibe: what to know',
      'meds_procedures',
      'cholesterol',
      $article$
Ezetimibe lowers cholesterol by reducing absorption in the small intestine. It may be used alone or with a statin when additional LDL lowering is needed or when a treatment plan needs another approach.

Possible effects include diarrhea, joint discomfort, fatigue, or muscle symptoms. When combined with some other cholesterol medicines, a clinician may monitor liver tests or evaluate new muscle symptoms.

Take it as prescribed and tell the prescriber or pharmacist about other medicines and supplements. The expected LDL response is assessed with follow-up testing.

Keep taking prescribed medicines. Do not stop or change ezetimibe without speaking with the prescriber.
$article$,
      'Ezetimibe lowers cholesterol absorption in the small intestine.',
      'Follow-up lipid testing helps show how ezetimibe is working in an individual treatment plan.',
      4,
      jsonb_build_array(
        jsonb_build_object('label', 'MedlinePlus: Ezetimibe', 'url', 'https://medlineplus.gov/druginfo/meds/a603015.html'),
        jsonb_build_object('label', 'American Heart Association: Cholesterol medicines', 'url', 'https://www.heart.org/en/health-topics/cholesterol/prevention-and-treatment-of-high-cholesterol-hyperlipidemia/statins-and-other-cholesterol-lowering-medications')
      ),
      'see_reviews',
      'item/ezetimibe'
    ),
    (
      'myth-healthy-weight-means-healthy-cholesterol',
      'Myth: A healthy weight guarantees healthy cholesterol',
      'myth_vs_fact',
      'cholesterol',
      $article$
Body weight is only one factor related to cholesterol. Genetics, age, diabetes, thyroid conditions, liver or kidney disease, food pattern, activity, smoking, and medicines can all affect a lipid panel.

Familial hypercholesterolemia is an inherited condition that can cause very high LDL from birth, including in people who are active and have a weight in the usual range. Family history of early heart disease or very high cholesterol is important context.

Because high cholesterol usually has no symptoms, a blood test is the way to know the level.

Keep taking prescribed medicines. Do not stop or change them because of weight, fitness, or how you feel.
$article$,
      'Cholesterol can be high at any body size.',
      'Use a lipid test and family history—not appearance or fitness alone—to understand cholesterol risk.',
      3,
      jsonb_build_array(
        jsonb_build_object('label', 'CDC: Familial hypercholesterolemia', 'url', 'https://www.cdc.gov/heart-disease-family-history/about/about-familial-hypercholesterolemia.html'),
        jsonb_build_object('label', 'MedlinePlus: High blood cholesterol', 'url', 'https://medlineplus.gov/highbloodcholesterol.html')
      ),
      'see_reviews',
      'mission/mediterranean-diet'
    )
) as seed (
  slug,
  title,
  section,
  condition_slug,
  body,
  key_number,
  bottom_line,
  minutes,
  sources,
  action_type,
  action_target
)
join public.conditions on conditions.slug = seed.condition_slug
on conflict (slug) do nothing;

notify pgrst, 'reload schema';

select
  conditions.slug as condition,
  count(*)::integer as draft_guides
from public.articles
join public.conditions on conditions.id = articles.condition_id
where articles.published is false
  and articles.content_review_status = 'draft'
group by conditions.slug
order by conditions.slug;
