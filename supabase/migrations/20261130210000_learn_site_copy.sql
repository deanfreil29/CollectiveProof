-- Learn site copy from collective-proof-learn-site.
-- Testing project id starts with mwxc and ends with kiyv.
-- Paste this whole file into the SQL editor and click Run with nothing highlighted.
-- Safe to re-run.
--
-- Articles stay unpublished. This file only fills a draft whose body is still
-- the placeholder or the untouched text from the earlier Learn migrations.
-- Challenge instructions stay unapproved. This file only replaces an existing
-- challenge when its instructions are still the original draft sentence.
-- New challenges are inserted as drafts and are not listed.
-- Re-running this file does not publish an article or approve challenge copy.


-- 01. How LDL leads to plaque in your arteries
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  'how-ldl-leads-to-plaque-in-your-arteries',
  $n01title$How LDL leads to plaque in your arteries$n01title$,
  'start_here'::public.article_section,
  (select id from public.conditions where slug = 'cholesterol'),
  $n01body$LDL particles carry cholesterol and can become trapped in an artery wall.

Plaque builds over time, often without symptoms.

Ask for your personal LDL goal and a date to check it again.

What travels through your blood

Cholesterol is a building block your body uses to make cells and hormones. It has a travel problem. Like oil, it does not mix well with the watery part of blood. Your body packs it into tiny particles that can make the trip. One kind is called low-density lipoprotein, or LDL. When a lab reports “LDL cholesterol,” it estimates or measures the amount of cholesterol being carried inside those particles.

Most people with high LDL feel fine. You can walk up hills, sleep well, and have no clue what your level is. A blood test lets you see something that symptoms usually cannot tell you. If you have been told your cholesterol is high, ask which number on the report led to that conclusion. It also gives you a starting point for a conversation about prevention.

What happens in the artery wall

Arteries carry blood from your heart to the rest of your body. Some LDL particles slip into the inner layer of an artery and get caught there. The immune system responds. Over years, trapped cholesterol, immune cells, and other material can form a patch called plaque. This process is called atherosclerosis. It takes place within the wall, so thinking of fat from a meal sticking to the inside of a pipe gives the wrong picture.

Plaque can grow slowly. Sometimes its surface breaks and a blood clot forms on top. If the clot cuts off blood to part of the heart, it can cause a heart attack. A similar blockage in an artery supplying the brain can cause a stroke. A single LDL reading cannot tell you where plaque is or whether any is present.

![From LDL to plaque. LDL travels in blood. Some particles enter the wall. Trapped particles help plaque grow. A clot can form if plaque breaks.](/learn/01-how-ldl-leads-to-plaque-in-your-arteries.svg)

Why the years matter

Picture two people who have the same LDL today. One has been at that level since age 20. The other reached it last year. Their current reports look alike, but their arteries have had different amounts of exposure. Studies of inherited differences in LDL, long-term studies of people, and trials of treatments that lower LDL all point in the same direction. Lower exposure over time reduces the chance of disease caused by plaque.

That is also why a family story matters. If a parent or sibling had a heart attack unusually young, share their age at the time with your clinician. Bring any older cholesterol results you can find. Your clinician can use that history alongside your blood pressure, smoking history, diabetes status, and any heart or artery disease you already have to set a goal that fits you.

What one food change can do

Suppose you cook eggs in butter most mornings. Using olive oil in the pan is a specific change you can repeat. It replaces some saturated fat with unsaturated fat, a change shown to lower LDL on average. Or, if breakfast is already working well for you, you could add a source of gel-forming fiber such as oats at another meal. Choose something that fits the way you eat.

Your lab result reflects many things besides breakfast. Your genes affect how quickly your liver clears LDL. Medicines may do much of the work needed to reach your personal goal. Keep taking them as prescribed. If your LDL is far above your goal, contact your care team about the plan while you work on food choices.

A question worth taking to your visit

Try writing down three items on the same line: your latest LDL, the date, and the goal your clinician recommends. If you have never discussed a goal, leave a space for it. Then ask, “Given my history, how much lower would you like this number to be, and when should we check again?” That question turns a lab result into a decision. You can use your challenge log to remember what actually changed between the two tests.

Related challenges: 9. Swap Butter for Olive Oil, 6. Oats for Lower LDL, and 12. Try the Portfolio Diet.

Keep taking prescribed medicines. Do not stop or change them.$n01body$,
  $n01key$LDL particles carry cholesterol and can become trapped in an artery wall.$n01key$,
  $n01bottom$A cholesterol result makes more sense when you know where LDL goes and why the years of exposure matter.$n01bottom$,
  4,
  jsonb_build_array(
    jsonb_build_object('label', $n01sl0$Ference and colleagues. Evidence that LDL causes artery disease (2017). PMID 28444290$n01sl0$, 'url', $n01su0$https://pubmed.ncbi.nlm.nih.gov/28444290/$n01su0$),
    jsonb_build_object('label', $n01sl1$ACC/AHA and partners. U.S. guideline on managing blood lipids (2026). DOI 10.1161/CIR.0000000000001423$n01sl1$, 'url', $n01su1$https://doi.org/10.1161/CIR.0000000000001423$n01su1$),
    jsonb_build_object('label', $n01sl2$Sacks and colleagues. American Heart Association advisory on dietary fats (2017). PMID 28620111$n01sl2$, 'url', $n01su2$https://pubmed.ncbi.nlm.nih.gov/28620111/$n01su2$)
  ),
  'start_mission',
  'olive-oil-for-butter',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = 'how-ldl-leads-to-plaque-in-your-arteries'
);

update public.articles
set
  title = $n01titleb$How LDL leads to plaque in your arteries$n01titleb$,
  section = 'start_here'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'cholesterol'),
  body = $n01bodyb$LDL particles carry cholesterol and can become trapped in an artery wall.

Plaque builds over time, often without symptoms.

Ask for your personal LDL goal and a date to check it again.

What travels through your blood

Cholesterol is a building block your body uses to make cells and hormones. It has a travel problem. Like oil, it does not mix well with the watery part of blood. Your body packs it into tiny particles that can make the trip. One kind is called low-density lipoprotein, or LDL. When a lab reports “LDL cholesterol,” it estimates or measures the amount of cholesterol being carried inside those particles.

Most people with high LDL feel fine. You can walk up hills, sleep well, and have no clue what your level is. A blood test lets you see something that symptoms usually cannot tell you. If you have been told your cholesterol is high, ask which number on the report led to that conclusion. It also gives you a starting point for a conversation about prevention.

What happens in the artery wall

Arteries carry blood from your heart to the rest of your body. Some LDL particles slip into the inner layer of an artery and get caught there. The immune system responds. Over years, trapped cholesterol, immune cells, and other material can form a patch called plaque. This process is called atherosclerosis. It takes place within the wall, so thinking of fat from a meal sticking to the inside of a pipe gives the wrong picture.

Plaque can grow slowly. Sometimes its surface breaks and a blood clot forms on top. If the clot cuts off blood to part of the heart, it can cause a heart attack. A similar blockage in an artery supplying the brain can cause a stroke. A single LDL reading cannot tell you where plaque is or whether any is present.

![From LDL to plaque. LDL travels in blood. Some particles enter the wall. Trapped particles help plaque grow. A clot can form if plaque breaks.](/learn/01-how-ldl-leads-to-plaque-in-your-arteries.svg)

Why the years matter

Picture two people who have the same LDL today. One has been at that level since age 20. The other reached it last year. Their current reports look alike, but their arteries have had different amounts of exposure. Studies of inherited differences in LDL, long-term studies of people, and trials of treatments that lower LDL all point in the same direction. Lower exposure over time reduces the chance of disease caused by plaque.

That is also why a family story matters. If a parent or sibling had a heart attack unusually young, share their age at the time with your clinician. Bring any older cholesterol results you can find. Your clinician can use that history alongside your blood pressure, smoking history, diabetes status, and any heart or artery disease you already have to set a goal that fits you.

What one food change can do

Suppose you cook eggs in butter most mornings. Using olive oil in the pan is a specific change you can repeat. It replaces some saturated fat with unsaturated fat, a change shown to lower LDL on average. Or, if breakfast is already working well for you, you could add a source of gel-forming fiber such as oats at another meal. Choose something that fits the way you eat.

Your lab result reflects many things besides breakfast. Your genes affect how quickly your liver clears LDL. Medicines may do much of the work needed to reach your personal goal. Keep taking them as prescribed. If your LDL is far above your goal, contact your care team about the plan while you work on food choices.

A question worth taking to your visit

Try writing down three items on the same line: your latest LDL, the date, and the goal your clinician recommends. If you have never discussed a goal, leave a space for it. Then ask, “Given my history, how much lower would you like this number to be, and when should we check again?” That question turns a lab result into a decision. You can use your challenge log to remember what actually changed between the two tests.

Related challenges: 9. Swap Butter for Olive Oil, 6. Oats for Lower LDL, and 12. Try the Portfolio Diet.

Keep taking prescribed medicines. Do not stop or change them.$n01bodyb$,
  key_number = $n01keyb$LDL particles carry cholesterol and can become trapped in an artery wall.$n01keyb$,
  bottom_line = $n01bottomb$A cholesterol result makes more sense when you know where LDL goes and why the years of exposure matter.$n01bottomb$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $n01sbl0$Ference and colleagues. Evidence that LDL causes artery disease (2017). PMID 28444290$n01sbl0$, 'url', $n01sbu0$https://pubmed.ncbi.nlm.nih.gov/28444290/$n01sbu0$),
    jsonb_build_object('label', $n01sbl1$ACC/AHA and partners. U.S. guideline on managing blood lipids (2026). DOI 10.1161/CIR.0000000000001423$n01sbl1$, 'url', $n01sbu1$https://doi.org/10.1161/CIR.0000000000001423$n01sbu1$),
    jsonb_build_object('label', $n01sbl2$Sacks and colleagues. American Heart Association advisory on dietary fats (2017). PMID 28620111$n01sbl2$, 'url', $n01sbu2$https://pubmed.ncbi.nlm.nih.gov/28620111/$n01sbu2$)
  ),
  action_type = 'start_mission',
  action_target = 'olive-oil-for-butter',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'how-ldl-leads-to-plaque-in-your-arteries'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');

-- 02. How to read your cholesterol panel
-- Fills your-lipid-panel-decoded only while it is still an untouched draft.
update public.articles
set
  title = $a02title$How to read your cholesterol panel$a02title$,
  section = 'start_here'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'cholesterol'),
  body = $a02body$LDL, HDL, and triglycerides describe different things.

Non-HDL cholesterol equals total cholesterol minus HDL.

Compare the same measure and units on both reports.

Find the result you actually want to compare

A lipid panel is a blood test that measures several fats carried in your blood. Open your latest panel and find the collection date, the units, and the line marked LDL cholesterol or LDL-C. LDL stands for low-density lipoprotein, a particle that carries cholesterol in the blood. In the United States, the units are usually milligrams per deciliter, written mg/dL. A result from a lab that uses a different unit can look much smaller. Check the units before putting two values side by side.

Total cholesterol is the cholesterol carried in several types of particles added together. If your question is whether a cholesterol challenge changed your LDL, compare the LDL line on both reports. It is easy to copy last year's total cholesterol into a note and compare it with this year's LDL by accident. Both numbers can appear near the top of the same report.

What the other lines tell you

HDL cholesterol is cholesterol carried by another group of particles called high-density lipoproteins. The nickname “good cholesterol” can make it sound like a high HDL cancels out a high LDL. Your clinician still looks at your LDL and your overall risk even when your HDL looks favorable. Triglycerides are a different type of fat used to store and move energy. Eating shortly before the test can affect them.

Non-HDL cholesterol counts the cholesterol carried by particles other than HDL. You can work it out from two numbers on the report. For example, total cholesterol of 210 minus HDL of 60 gives a non-HDL level of 150 mg/dL. This measure can be especially helpful when triglycerides are high. LDL is often calculated from the other results, and high triglycerides can make some calculations less reliable.

![One lab report, four clues. Total cholesterol: 210 mg/dL HDL: 60 mg/dL Non-HDL: 210 − 60 = 150 mg/dL Find LDL on its own line.](/learn/02-how-to-read-your-cholesterol-panel.svg)

Read the flag in context

A lab may add an H, print the result in red, or compare it with a general reference range. That flag does not know your health history. Someone who has already had a heart attack may have a much lower LDL goal than someone with a different history. Ask what number your own care team is aiming for and which line of the panel they want you to follow.

A routine lipid panel can often be done without fasting. There are times when a fasting sample is helpful, including follow-up of certain high triglyceride results. Follow the instructions for your order. If you ate breakfast before a test meant to be fasting, tell the lab or your clinician. The detail helps them decide what they can learn from the sample.

Put two tests on one line

Imagine an LDL of 150 in April and 135 in June. The absolute drop is 15 mg/dL. Divide 15 by the starting value of 150 and you get a 10% drop. Both descriptions are correct. Writing “down 15%” would mean a different change. Use the actual numbers and dates when you share a result in the community.

Add one sentence about what happened in between. For example, “I started oats most mornings in May, and my clinician also started a medicine.” That second detail matters. A pair of lab tests shows what happened over the whole interval. It cannot split the change into a food effect and a medicine effect.

Make the next test answer a question

Ask when another panel would help guide care. After starting or increasing cholesterol medicine, U.S. guidance commonly calls for a check in 4–12 weeks. Food challenges and stable treatment plans can follow a different schedule. A challenge can end before your next blood draw. You can still finish the activity log and add the lab result later.

Bring the reports themselves if they came from different offices. A useful question is, “Does the change in LDL or non-HDL get me to my goal, and what should I keep tracking?” That gives the conversation a clearer purpose than asking whether every number on the screen is green.

Related challenges: 1. Stir In Psyllium, 6. Oats for Lower LDL, and 12. Try the Portfolio Diet.

Keep taking prescribed medicines. Do not stop or change them.$a02body$,
  key_number = $a02key$LDL, HDL, and triglycerides describe different things.$a02key$,
  bottom_line = $a02bottom$Find the lines that matter for your goal and compare two results without mixing up points and percent.$a02bottom$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $a02sl0$ACC/AHA and partners. U.S. guideline on managing blood lipids (2026). DOI 10.1161/CIR.0000000000001423$a02sl0$, 'url', $a02su0$https://doi.org/10.1161/CIR.0000000000001423$a02su0$),
    jsonb_build_object('label', $a02sl1$Nordestgaard and colleagues. Consensus statement on fasting and nonfasting lipid panels (2016). PMID 27122601$a02sl1$, 'url', $a02su1$https://pubmed.ncbi.nlm.nih.gov/27122601/$a02su1$)
  ),
  action_type = 'start_mission',
  action_target = 'psyllium-10g-a-day'
where slug = 'your-lipid-panel-decoded'
  and published is false
  and content_review_status = 'draft'
  and (
    body ilike '%placeholder%'
    or body ilike '%DRAFT, needs review%'
    or btrim(body) in (
    btrim($a02old0$
A lipid panel usually reports total cholesterol, LDL cholesterol, HDL cholesterol, and triglycerides. LDL carries cholesterol to tissues. Higher LDL is associated with a higher risk of plaque building up in arteries, although a clinician considers it alongside age, blood pressure, smoking, diabetes, family history, and other factors.

HDL helps transport cholesterol back toward the liver. A higher HDL value is often associated with lower cardiovascular risk, but HDL is not a treatment target by itself. Triglycerides are another type of blood fat. They can rise after eating and may also be affected by alcohol, diabetes, body weight, medicines, and genetics.

Results may be reported in mg/dL or mmol/L. Whether fasting is needed depends on the test and the clinical question. Compare results taken in the same units, and ask the ordering clinician how the numbers fit your overall risk.

Keep taking prescribed medicines. Do not stop or change them based on one result or this guide.
$a02old0$)
    )
  );

-- 03. What your two blood pressure numbers mean
-- Fills what-blood-pressure-numbers-mean only while it is still an untouched draft.
update public.articles
set
  title = $a03title$What your two blood pressure numbers mean$a03title$,
  section = 'start_here'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'blood_pressure'),
  body = $a03body$The top number measures pressure during a heartbeat. The bottom measures pressure between beats.

Either number can put a reading in a higher range.

Use a personal action plan for high readings and symptoms.

Two numbers from one heartbeat

Think about what happens when a clinician says “one thirty-two over seventy-six.” The first number measures pressure in your arteries when your heart squeezes. It is called systolic pressure. The second measures pressure between beats, while the heart relaxes and fills again. It is called diastolic pressure. Blood pressure is written in millimeters of mercury, or mm Hg. The pulse number on the screen is different. It tells you how many times your heart beats in a minute.

Blood pressure changes from moment to moment. Carrying groceries upstairs can raise it while your muscles need extra blood. That reading answers a different question from one taken after sitting quietly. When your care team asks about your usual pressure, they generally want resting readings collected with the same technique over several days.

How U.S. categories work

For adults, the U.S. categories use both numbers. Normal office pressure is below 120 on top and below 80 on the bottom. Elevated pressure is 120–129 on top with a bottom number below 80. Stage 1 high blood pressure is 130–139 on top or 80–89 on the bottom. Stage 2 starts at 140 on top or 90 on the bottom. When the two numbers fall in different categories, the higher category applies.

For example, 132/76 falls in the stage 1 range because of the top number. So does 118/84 because of the bottom number. A reading of 126/78 falls in the elevated range. These examples name the range of each reading. A clinician usually uses averages and may ask for home measurements to confirm whether you have high blood pressure, also called hypertension.

![One reading, two pressures. Example: 132/76 mm Hg 132: pressure as the heart squeezes. 76: pressure between beats. 132 puts this reading in the stage 1 range.](/learn/03-what-your-two-blood-pressure-numbers-mean.svg)

Why it matters if you feel fine

A high reading rarely tells you how you ought to feel that day. Many people with sustained high pressure have no symptoms. Over time, higher pressure can damage small blood vessels and put extra strain on the heart. Bringing it down reduces the risk of problems such as stroke. That longer view helps explain why your care team cares about a home log even on days when you feel well.

A category and a treatment goal answer different questions. A category describes a measurement. Your goal takes into account your health, how you tolerate treatment, and what your clinician recommends. If treatment makes you feel faint when you stand, report that too. Bring your readings and symptoms together so your clinician can interpret them.

What to do with a surprising result

If an ordinary reading is higher than you expected, check your setup. Were your feet on the floor? Was the cuff on bare skin and the right size for your arm? Sit quietly, take the scheduled repeat, and save both values. If your average is above your agreed goal, share the log with your care team. Take prescribed medicines as directed.

A very high reading calls for a different response. For a nonpregnant adult, if the top number is above 180 or the bottom is above 120 and you have chest pain, shortness of breath, new weakness, trouble speaking, or vision changes, call 911 in the U.S. right away. If you feel well, repeat after at least one minute. If it is still that high, contact your clinician immediately. Stroke symptoms or possible heart attack symptoms warrant emergency help at any reading.

Ask for your own action thresholds

Before your next home monitoring week, ask your clinician to write down your goal, what average should trigger a message, and what symptoms require urgent care. Pregnancy and the weeks after delivery have lower urgent thresholds. If you are pregnant or recently gave birth, contact your maternity team immediately for a top number of 160 or higher or a bottom number of 110 or higher. Keep the plan near the monitor. On a day when a number catches you off guard, you will already know what to do with it.

Related challenges: 2. Build a DASH Plate, 3. Take a Brisk Walk, and 5. Make Two Sodium Swaps.

Keep taking prescribed medicines. Do not stop or change them.$a03body$,
  key_number = $a03key$The top number measures pressure during a heartbeat. The bottom measures pressure between beats.$a03key$,
  bottom_line = $a03bottom$Learn how to read 132/76, why either number can matter, and when one reading needs a quick response.$a03bottom$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $a03sl0$AHA/ACC and partners. U.S. guideline on high blood pressure in adults (2025). DOI 10.1161/CIR.0000000000001356$a03sl0$, 'url', $a03su0$https://doi.org/10.1161/CIR.0000000000001356$a03su0$),
    jsonb_build_object('label', $a03sl1$Muntner and colleagues. American Heart Association statement on measuring blood pressure (2019). PMID 30827125$a03sl1$, 'url', $a03su1$https://pubmed.ncbi.nlm.nih.gov/30827125/$a03su1$),
    jsonb_build_object('label', $a03sl2$American Heart Association. When to call 911 about high blood pressure$a03sl2$, 'url', $a03su2$https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/when-to-call-911-for-high-blood-pressure$a03su2$),
    jsonb_build_object('label', $a03sl3$American College of Obstetricians and Gynecologists. 2019. PMID 30575639$a03sl3$, 'url', $a03su3$https://pubmed.ncbi.nlm.nih.gov/30575639/$a03su3$)
  ),
  action_type = 'start_mission',
  action_target = 'build-a-dash-plate'
where slug = 'what-blood-pressure-numbers-mean'
  and published is false
  and content_review_status = 'draft'
  and (
    body ilike '%placeholder%'
    or body ilike '%DRAFT, needs review%'
    or btrim(body) in (
    btrim($a03old0$
Blood-pressure categories help clinicians describe risk, but a diagnosis is not based on one home result. The American Heart Association lists normal blood pressure as below 120/80 mmHg and hypertension beginning at 130 systolic or 80 diastolic. Clinical decisions also depend on repeated readings, health history, and overall cardiovascular risk.

Home readings can differ from office readings. Some people have higher values in a clinic, while others have normal clinic values but higher readings elsewhere. A home log can help a clinician see that pattern.

A reading of 180/120 mmHg or higher should be repeated after at least one minute. A very high reading with chest pain, shortness of breath, weakness, vision change, or difficulty speaking needs emergency care.

Keep taking prescribed medicines. Do not stop or change them without speaking with a clinician.
$a03old0$)
    )
  );

-- 04. Get a home blood pressure reading you can trust
-- Fills measuring-bp-at-home only while it is still an untouched draft.
update public.articles
set
  title = $a04title$Get a home blood pressure reading you can trust$a04title$,
  section = 'start_here'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'blood_pressure'),
  body = $a04body$Use a validated upper-arm device with a cuff that fits.

Sit quietly for five minutes with feet flat and your arm supported.

Take two readings at least one minute apart and save both.

Start with an arm and a cuff that match

A home blood pressure monitor is most helpful when the cuff fits your arm. Choose an automatic upper-arm device that has passed independent accuracy testing. A pharmacist or your care team can help you find a validated model. Use a tape measure around the middle of your bare upper arm. Compare that measurement with the range printed on the cuff. Two cuffs that both say “large” can cover different ranges. If you buy a replacement cuff, make sure it also fits your specific monitor model.

Fit makes a real difference. In a randomized study, a regular cuff gave readings that were too high in people who needed a larger cuff. For people who needed an extra-large cuff, the top number was about 20 points too high on average with the regular cuff. That was a group result. If you have been using the wrong size, get a cuff that fits and measure again. Trying to correct an old number by subtracting 20 can introduce another error.

Give your body time to settle

Choose a chair with back support near a table. For the 30 minutes before measuring, avoid exercise, smoking, and caffeine. Use the bathroom if you need to. Sit for at least five quiet minutes. Rest your feet flat on the floor and leave your legs uncrossed. This is a good time to set your phone aside. Talking through a work problem can carry the stress of that conversation into the reading.

Set the cuff on your bare upper arm, following its placement diagram. A thick sweater under it interferes with the fit. If rolling up a sleeve squeezes your arm, slip the arm out of the sleeve instead. Rest your arm on the table so the middle of the cuff is about level with your heart. Use a folded towel under your forearm if the table is a little low.

Take a pair and keep the pair

Use the arm your care team recommended. Press start, relax your hand, breathe normally, and stay quiet and still. Wait at least one minute, then take a second reading. Write down both numbers from each reading and the time. If the device saves readings, make sure you are using your own profile on a shared monitor.

A pair might be 138/82 and 132/80. Save both. Picking the lower value makes your pressure look lower than the full record shows. Picking the higher one has the opposite effect. If the device gives an error instead of a result, check the cuff and tubing, settle again, and follow its instructions. Frequent errors or irregular heartbeat alerts are worth discussing with your clinician.

![Set up for a home reading. Choose a cuff that fits. Avoid caffeine, exercise, and smoking for 30 minutes. Sit quietly for 5 minutes. Support your arm at heart level. Take 2 readings, at least 1 minute apart.](/learn/04-get-a-home-blood-pressure-reading-you-can-trust.svg)

Choose a schedule you can repeat

When collecting a baseline, a commonly used schedule is two morning readings and two evening readings for seven days. Ask your clinician which schedule and medicine timing they want. Morning measurements are often taken before breakfast and before the usual morning medicine. Plan the measurements around your prescribed schedule so you can take every dose on time.

If mornings are hectic, set the cuff and chair out the night before. At work, a quiet private room might be more practical than a busy break room. If you miss a session, record the next scheduled one. Leave the missed slot empty so anyone reviewing the log can see what was actually measured.

Bring the monitor to a visit

Bring the cuff, device, and log or phone export. Ask a team member to watch you take a reading and check how your device compares with their equipment. A small change in arm support or cuff position is easier to spot in person. Once the setup works, use the same chair and arm for your next challenge. That way the change you are tracking has a fairer comparison.

Related challenges: 3. Take a Brisk Walk, 5. Make Two Sodium Swaps, and 11. Switch Your Cooking Salt.

Keep taking prescribed medicines. Do not stop or change them.$a04body$,
  key_number = $a04key$Use a validated upper-arm device with a cuff that fits.$a04key$,
  bottom_line = $a04bottom$The right cuff, a quiet chair, and a one-minute pause can make your log much more useful.$a04bottom$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $a04sl0$Muntner and colleagues. American Heart Association statement on measuring blood pressure (2019). PMID 30827125$a04sl0$, 'url', $a04su0$https://pubmed.ncbi.nlm.nih.gov/30827125/$a04su0$),
    jsonb_build_object('label', $a04sl1$Ishigami and colleagues. Randomized trial of blood pressure cuff sizing (2023). PMID 37548984$a04sl1$, 'url', $a04su1$https://pubmed.ncbi.nlm.nih.gov/37548984/$a04su1$),
    jsonb_build_object('label', $a04sl2$American Heart Association. Home blood pressure monitoring instructions$a04sl2$, 'url', $a04su2$https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home$a04su2$)
  ),
  action_type = 'start_mission',
  action_target = '30-minute-daily-walk'
where slug = 'measuring-bp-at-home'
  and published is false
  and content_review_status = 'draft'
  and (
    body ilike '%placeholder%'
    or body ilike '%DRAFT, needs review%'
    or btrim(body) in (
    btrim($a04old0$
Use a validated automatic monitor with an upper-arm cuff that fits your arm. Wrist and finger devices are more sensitive to position and are generally less reliable for routine home tracking.

For 30 minutes before measuring, avoid smoking, caffeine, and exercise. Empty your bladder, then sit quietly for at least five minutes. Keep your back supported, feet flat, legs uncrossed, and the cuffed arm supported at heart level. Put the cuff on bare skin.

Take two readings about one minute apart and record both. Measuring at roughly the same times each day makes trends easier to compare. A single reading is a snapshot; repeated readings are more useful for understanding your usual pressure.

If a reading is 180/120 mmHg or higher, wait at least one minute and check again. Seek urgent medical help for a very high reading with symptoms such as chest pain, shortness of breath, weakness, vision change, or difficulty speaking.

Keep taking prescribed medicines. Do not stop or change them based on home readings without speaking with a clinician.
$a04old0$)
    )
  );

-- 05. How to average a week of blood pressure readings
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  'how-to-average-a-week-of-blood-pressure-readings',
  $n05title$How to average a week of blood pressure readings$n05title$,
  'start_here'::public.article_section,
  (select id from public.conditions where slug = 'blood_pressure'),
  $n05body$Average the top and bottom numbers separately.

Compare weeks measured on a similar schedule.

Keep the number of readings and explain any gaps.

Decide what question your log should answer

“My pressure jumps around” is a reasonable thing to notice. The next question is whether your usual resting blood pressure is changing. A single check catches one moment. An average uses several checks to give that moment some context. This is especially helpful when you begin a challenge because you are less likely to compare a stressful Monday with a quiet Sunday and call the difference a treatment effect.

Agree on a schedule with your care team. A common approach is to take two readings at least one minute apart in the morning and again in the evening for seven days. Repeat the same schedule near the end of the challenge. Using the same arm, cuff, and resting position makes the two weeks easier to compare. A week with readings only after work may tell a different story from one with mornings and evenings covered equally.

Do the math once

Blood pressure has a top number, called systolic pressure, and a bottom number, called diastolic pressure. Average them separately. For practice, imagine you have only four readings: 140/84, 136/82, 132/80, and 136/82. Add the top numbers to get 544. Divide by four to get 136. The bottom numbers add to 328. Divide by four to get 82. Your average for this small example is 136/82 mm Hg.

Use all the readings your care team's plan calls for. Some protocols leave out the first day. If that is your plan, follow it for both weeks. You can give your clinician the full log as well as the average. Check the dates on your monitor's built-in average. A result labeled “last seven days” may include readings from a different stretch than the seven days you meant to compare.

![Turn four readings into an average. Top: 140, 136, 132, 136 544 ÷ 4 = 136 Bottom: 84, 82, 80, 82 328 ÷ 4 = 82 Example average: 136/82 mm Hg](/learn/05-how-to-average-a-week-of-blood-pressure-readings.svg)

Compare changes that mean the same thing

Suppose your first week's average was 136/82 and the later week's was 130/80. Your top number fell by 6 mm Hg and the bottom by 2 mm Hg. If an app shows percent change, the top number fell by about 4.4%, because six divided by 136 is about 0.044. The bottom number has its own percent change. Keeping the actual averages visible makes the change easier to discuss.

How many readings went into each average? A later week with only two checks is a thinner sample than one with four checks on most days. Report that detail. Avoid entering zero for a missed check. Zero is a number and can pull the average sharply down. A blank tells the truth about what happened. If you share a monitor with a partner, remove their readings from your calculation before you divide.

Give unusual days a short note

Pain, a poor night's sleep, or an illness can change the setting in which you measure. Keep the actual reading and add a few words. If you know a reading was taken with the cuff over a coat or immediately after exercise, flag the technique problem. Your care team can decide how to use it. Removing readings simply because they look high makes the log less trustworthy.

An average is for routine follow-up. New chest pain or stroke symptoms need urgent attention even on a week when your average looks good. Follow your clinician's action plan for very high individual readings. You do not need to finish the week to report a concerning symptom.

Share both the numbers and the habit

A short message can be enough: “My average was 136/82 across 24 readings before I started walking. It was 130/80 across 26 readings this week. I walked four days a week, and my prescription changed halfway through.” That gives your care team the change, the amount of data, and two possible reasons for it. It also gives you credit for the walks, even if the next average moves less than you hoped.

Related challenges: 3. Take a Brisk Walk, 5. Make Two Sodium Swaps, and 10. Take an Alcohol Break.

Keep taking prescribed medicines. Do not stop or change them.$n05body$,
  $n05key$Average the top and bottom numbers separately.$n05key$,
  $n05bottom$Two weekly averages can show a trend that gets lost when you compare just your best or worst days.$n05bottom$,
  4,
  jsonb_build_array(
    jsonb_build_object('label', $n05sl0$Muntner and colleagues. American Heart Association statement on measuring blood pressure (2019). PMID 30827125$n05sl0$, 'url', $n05su0$https://pubmed.ncbi.nlm.nih.gov/30827125/$n05su0$),
    jsonb_build_object('label', $n05sl1$Study of home measurement schedules using data from 2,122 participants (2022). PMID 35762478$n05sl1$, 'url', $n05su1$https://pubmed.ncbi.nlm.nih.gov/35762478/$n05su1$),
    jsonb_build_object('label', $n05sl2$American Heart Association. Home blood pressure monitoring instructions$n05sl2$, 'url', $n05su2$https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home$n05su2$)
  ),
  'start_mission',
  '30-minute-daily-walk',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = 'how-to-average-a-week-of-blood-pressure-readings'
);

update public.articles
set
  title = $n05titleb$How to average a week of blood pressure readings$n05titleb$,
  section = 'start_here'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'blood_pressure'),
  body = $n05bodyb$Average the top and bottom numbers separately.

Compare weeks measured on a similar schedule.

Keep the number of readings and explain any gaps.

Decide what question your log should answer

“My pressure jumps around” is a reasonable thing to notice. The next question is whether your usual resting blood pressure is changing. A single check catches one moment. An average uses several checks to give that moment some context. This is especially helpful when you begin a challenge because you are less likely to compare a stressful Monday with a quiet Sunday and call the difference a treatment effect.

Agree on a schedule with your care team. A common approach is to take two readings at least one minute apart in the morning and again in the evening for seven days. Repeat the same schedule near the end of the challenge. Using the same arm, cuff, and resting position makes the two weeks easier to compare. A week with readings only after work may tell a different story from one with mornings and evenings covered equally.

Do the math once

Blood pressure has a top number, called systolic pressure, and a bottom number, called diastolic pressure. Average them separately. For practice, imagine you have only four readings: 140/84, 136/82, 132/80, and 136/82. Add the top numbers to get 544. Divide by four to get 136. The bottom numbers add to 328. Divide by four to get 82. Your average for this small example is 136/82 mm Hg.

Use all the readings your care team's plan calls for. Some protocols leave out the first day. If that is your plan, follow it for both weeks. You can give your clinician the full log as well as the average. Check the dates on your monitor's built-in average. A result labeled “last seven days” may include readings from a different stretch than the seven days you meant to compare.

![Turn four readings into an average. Top: 140, 136, 132, 136 544 ÷ 4 = 136 Bottom: 84, 82, 80, 82 328 ÷ 4 = 82 Example average: 136/82 mm Hg](/learn/05-how-to-average-a-week-of-blood-pressure-readings.svg)

Compare changes that mean the same thing

Suppose your first week's average was 136/82 and the later week's was 130/80. Your top number fell by 6 mm Hg and the bottom by 2 mm Hg. If an app shows percent change, the top number fell by about 4.4%, because six divided by 136 is about 0.044. The bottom number has its own percent change. Keeping the actual averages visible makes the change easier to discuss.

How many readings went into each average? A later week with only two checks is a thinner sample than one with four checks on most days. Report that detail. Avoid entering zero for a missed check. Zero is a number and can pull the average sharply down. A blank tells the truth about what happened. If you share a monitor with a partner, remove their readings from your calculation before you divide.

Give unusual days a short note

Pain, a poor night's sleep, or an illness can change the setting in which you measure. Keep the actual reading and add a few words. If you know a reading was taken with the cuff over a coat or immediately after exercise, flag the technique problem. Your care team can decide how to use it. Removing readings simply because they look high makes the log less trustworthy.

An average is for routine follow-up. New chest pain or stroke symptoms need urgent attention even on a week when your average looks good. Follow your clinician's action plan for very high individual readings. You do not need to finish the week to report a concerning symptom.

Share both the numbers and the habit

A short message can be enough: “My average was 136/82 across 24 readings before I started walking. It was 130/80 across 26 readings this week. I walked four days a week, and my prescription changed halfway through.” That gives your care team the change, the amount of data, and two possible reasons for it. It also gives you credit for the walks, even if the next average moves less than you hoped.

Related challenges: 3. Take a Brisk Walk, 5. Make Two Sodium Swaps, and 10. Take an Alcohol Break.

Keep taking prescribed medicines. Do not stop or change them.$n05bodyb$,
  key_number = $n05keyb$Average the top and bottom numbers separately.$n05keyb$,
  bottom_line = $n05bottomb$Two weekly averages can show a trend that gets lost when you compare just your best or worst days.$n05bottomb$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $n05sbl0$Muntner and colleagues. American Heart Association statement on measuring blood pressure (2019). PMID 30827125$n05sbl0$, 'url', $n05sbu0$https://pubmed.ncbi.nlm.nih.gov/30827125/$n05sbu0$),
    jsonb_build_object('label', $n05sbl1$Study of home measurement schedules using data from 2,122 participants (2022). PMID 35762478$n05sbl1$, 'url', $n05sbu1$https://pubmed.ncbi.nlm.nih.gov/35762478/$n05sbu1$),
    jsonb_build_object('label', $n05sbl2$American Heart Association. Home blood pressure monitoring instructions$n05sbl2$, 'url', $n05sbu2$https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home$n05sbu2$)
  ),
  action_type = 'start_mission',
  action_target = '30-minute-daily-walk',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'how-to-average-a-week-of-blood-pressure-readings'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');

-- 06. Sodium, potassium, and your blood pressure
-- Fills sodium-and-blood-pressure only while it is still an untouched draft.
update public.articles
set
  title = $a06title$Sodium, potassium, and your blood pressure$a06title$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'blood_pressure'),
  body = $a06body$Both minerals matter, and many packaged foods supply sodium.

Beans, vegetables, fruit, and yogurt are food sources of potassium.

Ask before increasing potassium if kidney disease or medicines may affect your level.

The salt shaker contains only half the story

Table salt contains sodium and chloride. Sodium helps nerves and muscles work, and your body needs some of it. Your kidneys help control how much sodium and water stay in circulation. When you regularly eat more sodium than your body handles easily, pressure in your arteries can rise. People differ in how strongly their blood pressure responds. You cannot reliably tell whether you are sensitive to salt by how thirsty you feel after one dinner.

Potassium is another mineral found in food. It helps muscles, including the heart, work normally. It also helps the body handle sodium and supports healthy blood vessel function. Sodium and potassium appear together in blood pressure advice because changing which foods are on a plate often changes both at once.

Follow a familiar lunch

Picture a lunch of instant noodles, a packet of seasoning, and a handful of chips. Much of the sodium was added before the food reached your kitchen. Put away the salt shaker and most of it is still there. Now picture using half the packet, adding frozen vegetables, and having a piece of fruit instead of the chips. The meal still looks like lunch you know. You changed the sodium in it and added foods that supply potassium.

Beans, potatoes, lentils, yogurt, and many fruits and vegetables contain potassium. Bananas are one option among many. If a banana is not your favorite, beans in a burrito or a baked potato beside your fish can also contribute. Preparation matters. A plain potato and a large order of salted fries share an ingredient, while the sodium in the finished dishes can be quite different.

![Change the mix in one lunch. Start with familiar noodles. Use less of the seasoning packet. Add vegetables you enjoy. Check first if you have a potassium limit.](/learn/06-sodium-potassium-and-your-blood-pressure.svg)

What a feeding study showed

In the DASH-Sodium trial, researchers provided people's food and tested three levels of sodium. They did this within two eating patterns, including DASH, a pattern rich in fruit, vegetables, and low-fat dairy. Lowering sodium brought blood pressure down on average in both patterns. Combining lower sodium with DASH produced the lowest average readings. Because the team supplied the meals, it could measure the difference more closely than most of us can at home.

A trial meal plan is more controlled than a family kitchen. It cannot predict the exact change from replacing your noodles twice a week. It does support a practical choice: look for a source of sodium that you eat often, then try a lower-sodium version you actually like. That gives you something specific to repeat and track.

When increasing potassium needs a conversation

Kidneys normally remove extra potassium. Some people with kidney disease or a history of high blood potassium need a personal limit. Certain blood pressure and heart medicines can also raise potassium. If any of that applies to you, ask your care team which foods and amounts fit your plan before deliberately increasing potassium. A salt substitute made with potassium chloride delivers potassium in a concentrated form and needs its own safety check.

Someone who has been told to limit potassium can still work on sodium. Buying unsalted rice instead of a seasoned packet, leaving a salty condiment on the side, or choosing a lower-sodium bread may fit their plan. If you are unsure which of two products is suitable, take photos of both labels to your dietitian or pharmacist.

Pick a comparison you can see

At your next grocery visit, compare two versions of one food you buy often. Look at the serving size and sodium in milligrams. If you are also choosing a food for its potassium, check that line separately when it is listed. At home, write down the meal you made and how it tasted. Your home blood pressure average over time is a better check on progress than guessing from how salty that meal tasted.

Related challenges: 2. Build a DASH Plate, 5. Make Two Sodium Swaps, and 11. Switch Your Cooking Salt.

Keep taking prescribed medicines. Do not stop or change them.$a06body$,
  key_number = $a06key$Both minerals matter, and many packaged foods supply sodium.$a06key$,
  bottom_line = $a06bottom$An everyday lunch shows how two minerals can affect the same blood pressure goal.$a06bottom$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $a06sl0$Sacks and colleagues. DASH-Sodium controlled feeding trial (2001). PMID 11136953$a06sl0$, 'url', $a06su0$https://pubmed.ncbi.nlm.nih.gov/11136953/$a06su0$),
    jsonb_build_object('label', $a06sl1$Aburto and colleagues. Systematic review of potassium intake and blood pressure (2013). PMID 23558164$a06sl1$, 'url', $a06su1$https://pubmed.ncbi.nlm.nih.gov/23558164/$a06su1$),
    jsonb_build_object('label', $a06sl2$World Health Organization. Guideline on lower-sodium salt substitutes (2025)$a06sl2$, 'url', $a06su2$https://www.who.int/publications/i/item/9789240105591$a06su2$)
  ),
  action_type = 'start_mission',
  action_target = 'build-a-dash-plate'
where slug = 'sodium-and-blood-pressure'
  and published is false
  and content_review_status = 'draft'
  and (
    body ilike '%placeholder%'
    or body ilike '%DRAFT, needs review%'
    or btrim(body) in (
    btrim($a06old0$
Sodium helps regulate fluid balance and nerve function. When sodium intake is high, the body may retain more fluid, which can increase pressure in blood vessels. People vary in how strongly their blood pressure responds.

Most dietary sodium comes from packaged, prepared, and restaurant foods rather than the salt shaker alone. Comparing labels, choosing lower-sodium versions, rinsing canned foods, and flavoring with herbs or acids can reduce intake without requiring a completely salt-free diet.

The American Heart Association recommends no more than 2,300 mg of sodium per day for most adults and an ideal limit of 1,500 mg for many people with high blood pressure. Individual advice may differ.

Keep taking prescribed medicines. Do not stop or change them when changing sodium intake.
$a06old0$)
    )
  );

-- 07. How to spot the lower-sodium choice on a label
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  'how-to-spot-the-lower-sodium-choice-on-a-label',
  $n07title$How to spot the lower-sodium choice on a label$n07title$,
  'mission_guide'::public.article_section,
  (select id from public.conditions where slug = 'blood_pressure'),
  $n07body$Start with serving size and sodium in milligrams.

Compare products using equal amounts.

A reduced-sodium product can still supply plenty of sodium.

Turn the box around

You are deciding between two soups for lunch. One says “reduced sodium” in large letters. The other has no health claim on the front. Which one has less sodium in the bowl you will actually eat? The front of the package cannot answer that question. The Nutrition Facts panel can, as long as you read two lines together: serving size and sodium per serving.

Sodium is the part of salt that the label tracks. On U.S. labels it is listed in milligrams, written mg. A serving is the amount the label uses for its math. It may be smaller than your bowl, sandwich, or entire container. Look for the number of servings in the package. Some labels also provide a column for the whole package, which saves a step if you plan to eat all of it.

Try the soup calculation

Imagine soup A has 480 mg of sodium per cup, and soup B has 290 mg per cup. If your bowl holds two cups, the totals are 960 mg and 580 mg. Choosing B saves 380 mg at that meal. These are sample labels for practicing the math. You can use exactly the same calculation on the cans in your cupboard.

Now suppose the first soup lists its sodium for half a cup while the second lists it for a full cup. Make the serving sizes match before comparing. Double the half-cup number to see what one cup would supply. Check whether the directions refer to soup as packaged or prepared with water or milk. A comparison works best when both numbers describe the food as you will eat it.

![Two cups change the math. Soup A: 480 mg per cup. Soup B: 290 mg per cup. Two cups: 960 mg or 580 mg. Same size bowl. Difference: 380 mg.](/learn/07-how-to-spot-the-lower-sodium-choice-on-a-label.svg)

Decode the words on the front

Under U.S. labeling rules, “reduced sodium” generally means at least 25% less than the reference product. The original can be quite salty, so the reduced version may still contain a lot. “Low sodium” generally means no more than 140 mg per serving. “No salt added” describes how a food was made. It can still contain sodium that was present in its ingredients.

The percent Daily Value offers a shortcut. The FDA uses 2,300 mg as the daily reference for sodium. About 5% or less per serving is low, and 20% or more is high. Your own daily target may differ. If you are deciding between two breads, you can often make a useful choice by comparing milligrams per slice without calculating a whole day's intake.

Find the change that repeats

A salty side dish you eat once a year may matter less to your usual intake than the bread, deli meat, broth, or sauce you eat most days. Pick a product you buy regularly. If a lower-sodium sauce tastes different, try it in the finished dish before deciding. Garlic, lemon, vinegar, or herbs can supply flavor that used to come mainly from salt.

A sandwich is good practice because sodium can come from several places. Compare the bread first, then look at the filling and condiment. There is no need to replace every ingredient at once. If you prefer the original mustard, you might keep it and choose a different bread or filling. The point is to find an everyday meal you would order or make again.

Save a decision for next time

Take a photo of the label that worked, or add the full product name to your shopping list. Similar-looking versions from one brand can have different amounts. When a favorite brand is out of stock, you can use the photo for a quick comparison. If you are following a potassium limit, check ingredient lists for potassium chloride in lower-sodium products and ask your care team about the options. At the end of the week, count how often the new product replaced the old one. That count tells you whether your shopping decision reached your plate.

Related challenges: 5. Make Two Sodium Swaps and 2. Build a DASH Plate.

Keep taking prescribed medicines. Do not stop or change them.$n07body$,
  $n07key$Start with serving size and sodium in milligrams.$n07key$,
  $n07bottom$Two soup labels can look similar until you do the math for the bowl you actually eat.$n07bottom$,
  4,
  jsonb_build_array(
    jsonb_build_object('label', $n07sl0$U.S. Food and Drug Administration. How to read sodium on U.S. food labels$n07sl0$, 'url', $n07su0$https://www.fda.gov/food/nutrition-education-resources-materials/sodium-your-diet$n07su0$),
    jsonb_build_object('label', $n07sl1$Sacks and colleagues. DASH-Sodium controlled feeding trial (2001). PMID 11136953$n07sl1$, 'url', $n07su1$https://pubmed.ncbi.nlm.nih.gov/11136953/$n07su1$)
  ),
  'start_mission',
  'cut-sodium',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = 'how-to-spot-the-lower-sodium-choice-on-a-label'
);

update public.articles
set
  title = $n07titleb$How to spot the lower-sodium choice on a label$n07titleb$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'blood_pressure'),
  body = $n07bodyb$Start with serving size and sodium in milligrams.

Compare products using equal amounts.

A reduced-sodium product can still supply plenty of sodium.

Turn the box around

You are deciding between two soups for lunch. One says “reduced sodium” in large letters. The other has no health claim on the front. Which one has less sodium in the bowl you will actually eat? The front of the package cannot answer that question. The Nutrition Facts panel can, as long as you read two lines together: serving size and sodium per serving.

Sodium is the part of salt that the label tracks. On U.S. labels it is listed in milligrams, written mg. A serving is the amount the label uses for its math. It may be smaller than your bowl, sandwich, or entire container. Look for the number of servings in the package. Some labels also provide a column for the whole package, which saves a step if you plan to eat all of it.

Try the soup calculation

Imagine soup A has 480 mg of sodium per cup, and soup B has 290 mg per cup. If your bowl holds two cups, the totals are 960 mg and 580 mg. Choosing B saves 380 mg at that meal. These are sample labels for practicing the math. You can use exactly the same calculation on the cans in your cupboard.

Now suppose the first soup lists its sodium for half a cup while the second lists it for a full cup. Make the serving sizes match before comparing. Double the half-cup number to see what one cup would supply. Check whether the directions refer to soup as packaged or prepared with water or milk. A comparison works best when both numbers describe the food as you will eat it.

![Two cups change the math. Soup A: 480 mg per cup. Soup B: 290 mg per cup. Two cups: 960 mg or 580 mg. Same size bowl. Difference: 380 mg.](/learn/07-how-to-spot-the-lower-sodium-choice-on-a-label.svg)

Decode the words on the front

Under U.S. labeling rules, “reduced sodium” generally means at least 25% less than the reference product. The original can be quite salty, so the reduced version may still contain a lot. “Low sodium” generally means no more than 140 mg per serving. “No salt added” describes how a food was made. It can still contain sodium that was present in its ingredients.

The percent Daily Value offers a shortcut. The FDA uses 2,300 mg as the daily reference for sodium. About 5% or less per serving is low, and 20% or more is high. Your own daily target may differ. If you are deciding between two breads, you can often make a useful choice by comparing milligrams per slice without calculating a whole day's intake.

Find the change that repeats

A salty side dish you eat once a year may matter less to your usual intake than the bread, deli meat, broth, or sauce you eat most days. Pick a product you buy regularly. If a lower-sodium sauce tastes different, try it in the finished dish before deciding. Garlic, lemon, vinegar, or herbs can supply flavor that used to come mainly from salt.

A sandwich is good practice because sodium can come from several places. Compare the bread first, then look at the filling and condiment. There is no need to replace every ingredient at once. If you prefer the original mustard, you might keep it and choose a different bread or filling. The point is to find an everyday meal you would order or make again.

Save a decision for next time

Take a photo of the label that worked, or add the full product name to your shopping list. Similar-looking versions from one brand can have different amounts. When a favorite brand is out of stock, you can use the photo for a quick comparison. If you are following a potassium limit, check ingredient lists for potassium chloride in lower-sodium products and ask your care team about the options. At the end of the week, count how often the new product replaced the old one. That count tells you whether your shopping decision reached your plate.

Related challenges: 5. Make Two Sodium Swaps and 2. Build a DASH Plate.

Keep taking prescribed medicines. Do not stop or change them.$n07bodyb$,
  key_number = $n07keyb$Start with serving size and sodium in milligrams.$n07keyb$,
  bottom_line = $n07bottomb$Two soup labels can look similar until you do the math for the bowl you actually eat.$n07bottomb$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $n07sbl0$U.S. Food and Drug Administration. How to read sodium on U.S. food labels$n07sbl0$, 'url', $n07sbu0$https://www.fda.gov/food/nutrition-education-resources-materials/sodium-your-diet$n07sbu0$),
    jsonb_build_object('label', $n07sbl1$Sacks and colleagues. DASH-Sodium controlled feeding trial (2001). PMID 11136953$n07sbl1$, 'url', $n07sbu1$https://pubmed.ncbi.nlm.nih.gov/11136953/$n07sbu1$)
  ),
  action_type = 'start_mission',
  action_target = 'cut-sodium',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'how-to-spot-the-lower-sodium-choice-on-a-label'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');

-- 08. Is potassium salt a good fit for your kitchen?
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  'is-potassium-salt-a-good-fit-for-your-kitchen',
  $n08title$Is potassium salt a good fit for your kitchen?$n08title$,
  'mission_guide'::public.article_section,
  (select id from public.conditions where slug = 'blood_pressure'),
  $n08body$The trial blend replaced a quarter of the usual salt by weight with potassium chloride.

It changes the salt you add yourself.

Kidney disease, prior high potassium, and some medicines call for a safety check.

Read what the shaker contains

Ordinary table salt is sodium chloride. Some lower-sodium salt blends replace part of the sodium chloride with potassium chloride. Both taste salty, though potassium chloride can leave a bitter taste for some people. A blend changes the amount of sodium and potassium in the salt you add while cooking or at the table. It cannot change salt that was already baked into bread or added to a restaurant sauce.

Sea salt, pink salt, and kosher salt are different products. Their crystal sizes can affect how much fits in a teaspoon. Their names and colors do not mean that part of the sodium has been replaced with potassium. To identify the kind used in trials, look for potassium chloride in the ingredients and read the sodium amount for a measured serving.

What happened when households switched

One large trial in rural China tested a blend of 75% sodium chloride and 25% potassium chloride by weight. Participants had a history of stroke or were older adults with high blood pressure. Whole villages were assigned to use the blend or usual salt. Over nearly five years, strokes were less frequent in the group assigned the blend. This is evidence about an actual health outcome, beyond a change on a blood pressure monitor.

The setting matters. Many participants added a substantial share of their salt during home cooking. A person who gets most of their sodium from packaged meals has less to replace with a new shaker. Other trials pooled together also found lower average blood pressure with salt substitutes. The size of any change depends partly on where your sodium comes from and how often you use the blend.

Check who will eat the meal

Extra potassium can be dangerous if your body cannot clear it. Before buying a potassium salt, check with your care team if you have kidney disease, have had high blood potassium, take potassium supplements, or use medicines that can raise potassium. These include some common blood pressure drugs, such as lisinopril or losartan, and medicines such as spironolactone. A pharmacist can review your full list even if you do not know which group a medicine belongs to.

This question applies to everyone sharing the pot. If you cook for a partner with kidney disease, the label matters for them too. The World Health Organization's recommendation for lower-sodium salt substitutes applies to adults and excludes pregnant people, children, and people whose bodies may have trouble clearing potassium. If the household has different needs, a meal seasoned with herbs and separate table seasonings can be simpler.

![Before you change the shaker. Do you add salt while cooking? Does the blend contain potassium chloride? Is it suitable for everyone eating? If suitable, replace usual salt with the same amount or less.](/learn/08-is-potassium-salt-a-good-fit-for-your-kitchen.svg)

Decide whether the switch fits your kitchen

Think through yesterday's meals. Where did someone in your household add salt by hand? There may have been a pinch in eggs, a spoonful in a stew, and another in rice. Those are possible places to make a substitution if your care team says it fits. If the list is empty, compare the sodium in your bread, takeout, or prepared meals first. That may give you more opportunities to lower it.

If a blend is suitable, use it in place of some regular salt you would have used. Measure out your usual amount. Adding extra because the product says “lower sodium” can shrink the intended benefit. Label the container clearly and tell anyone who shares the kitchen what is in it. Products vary, so read the package again if you change brands.

What to track

Pick a dish that appears in your kitchen regularly. Record whether you used usual salt, a suitable blend, or another seasoning. For the blend, keep the ingredient label so you can discuss it at a visit. Compare resting pressure averages taken the same way over time. If a prescription or your kidney health changes, ask whether the blend still fits before making it a permanent household staple.

Related challenges: 11. Switch Your Cooking Salt and 5. Make Two Sodium Swaps.

Keep taking prescribed medicines. Do not stop or change them.$n08body$,
  $n08key$The trial blend replaced a quarter of the usual salt by weight with potassium chloride.$n08key$,
  $n08bottom$A salt blend can change what goes into the pot, but first check who will share the meal.$n08bottom$,
  4,
  jsonb_build_array(
    jsonb_build_object('label', $n08sl0$Neal and colleagues. Salt Substitute and Stroke Study (2021). PMID 34459569$n08sl0$, 'url', $n08su0$https://pubmed.ncbi.nlm.nih.gov/34459569/$n08su0$),
    jsonb_build_object('label', $n08sl1$Yin and colleagues. Review of salt substitute trials and clinical outcomes (2022). PMID 35945000$n08sl1$, 'url', $n08su1$https://pubmed.ncbi.nlm.nih.gov/35945000/$n08su1$),
    jsonb_build_object('label', $n08sl2$World Health Organization. Guideline on lower-sodium salt substitutes (2025)$n08sl2$, 'url', $n08su2$https://www.who.int/publications/i/item/9789240105591$n08su2$),
    jsonb_build_object('label', $n08sl3$Xu and colleagues. Review of clinical guidance on potassium-enriched salt (2024). PMID 38284271$n08sl3$, 'url', $n08su3$https://pubmed.ncbi.nlm.nih.gov/38284271/$n08su3$)
  ),
  'start_mission',
  'switch-your-cooking-salt',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = 'is-potassium-salt-a-good-fit-for-your-kitchen'
);

update public.articles
set
  title = $n08titleb$Is potassium salt a good fit for your kitchen?$n08titleb$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'blood_pressure'),
  body = $n08bodyb$The trial blend replaced a quarter of the usual salt by weight with potassium chloride.

It changes the salt you add yourself.

Kidney disease, prior high potassium, and some medicines call for a safety check.

Read what the shaker contains

Ordinary table salt is sodium chloride. Some lower-sodium salt blends replace part of the sodium chloride with potassium chloride. Both taste salty, though potassium chloride can leave a bitter taste for some people. A blend changes the amount of sodium and potassium in the salt you add while cooking or at the table. It cannot change salt that was already baked into bread or added to a restaurant sauce.

Sea salt, pink salt, and kosher salt are different products. Their crystal sizes can affect how much fits in a teaspoon. Their names and colors do not mean that part of the sodium has been replaced with potassium. To identify the kind used in trials, look for potassium chloride in the ingredients and read the sodium amount for a measured serving.

What happened when households switched

One large trial in rural China tested a blend of 75% sodium chloride and 25% potassium chloride by weight. Participants had a history of stroke or were older adults with high blood pressure. Whole villages were assigned to use the blend or usual salt. Over nearly five years, strokes were less frequent in the group assigned the blend. This is evidence about an actual health outcome, beyond a change on a blood pressure monitor.

The setting matters. Many participants added a substantial share of their salt during home cooking. A person who gets most of their sodium from packaged meals has less to replace with a new shaker. Other trials pooled together also found lower average blood pressure with salt substitutes. The size of any change depends partly on where your sodium comes from and how often you use the blend.

Check who will eat the meal

Extra potassium can be dangerous if your body cannot clear it. Before buying a potassium salt, check with your care team if you have kidney disease, have had high blood potassium, take potassium supplements, or use medicines that can raise potassium. These include some common blood pressure drugs, such as lisinopril or losartan, and medicines such as spironolactone. A pharmacist can review your full list even if you do not know which group a medicine belongs to.

This question applies to everyone sharing the pot. If you cook for a partner with kidney disease, the label matters for them too. The World Health Organization's recommendation for lower-sodium salt substitutes applies to adults and excludes pregnant people, children, and people whose bodies may have trouble clearing potassium. If the household has different needs, a meal seasoned with herbs and separate table seasonings can be simpler.

![Before you change the shaker. Do you add salt while cooking? Does the blend contain potassium chloride? Is it suitable for everyone eating? If suitable, replace usual salt with the same amount or less.](/learn/08-is-potassium-salt-a-good-fit-for-your-kitchen.svg)

Decide whether the switch fits your kitchen

Think through yesterday's meals. Where did someone in your household add salt by hand? There may have been a pinch in eggs, a spoonful in a stew, and another in rice. Those are possible places to make a substitution if your care team says it fits. If the list is empty, compare the sodium in your bread, takeout, or prepared meals first. That may give you more opportunities to lower it.

If a blend is suitable, use it in place of some regular salt you would have used. Measure out your usual amount. Adding extra because the product says “lower sodium” can shrink the intended benefit. Label the container clearly and tell anyone who shares the kitchen what is in it. Products vary, so read the package again if you change brands.

What to track

Pick a dish that appears in your kitchen regularly. Record whether you used usual salt, a suitable blend, or another seasoning. For the blend, keep the ingredient label so you can discuss it at a visit. Compare resting pressure averages taken the same way over time. If a prescription or your kidney health changes, ask whether the blend still fits before making it a permanent household staple.

Related challenges: 11. Switch Your Cooking Salt and 5. Make Two Sodium Swaps.

Keep taking prescribed medicines. Do not stop or change them.$n08bodyb$,
  key_number = $n08keyb$The trial blend replaced a quarter of the usual salt by weight with potassium chloride.$n08keyb$,
  bottom_line = $n08bottomb$A salt blend can change what goes into the pot, but first check who will share the meal.$n08bottomb$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $n08sbl0$Neal and colleagues. Salt Substitute and Stroke Study (2021). PMID 34459569$n08sbl0$, 'url', $n08sbu0$https://pubmed.ncbi.nlm.nih.gov/34459569/$n08sbu0$),
    jsonb_build_object('label', $n08sbl1$Yin and colleagues. Review of salt substitute trials and clinical outcomes (2022). PMID 35945000$n08sbl1$, 'url', $n08sbu1$https://pubmed.ncbi.nlm.nih.gov/35945000/$n08sbu1$),
    jsonb_build_object('label', $n08sbl2$World Health Organization. Guideline on lower-sodium salt substitutes (2025)$n08sbl2$, 'url', $n08sbu2$https://www.who.int/publications/i/item/9789240105591$n08sbu2$),
    jsonb_build_object('label', $n08sbl3$Xu and colleagues. Review of clinical guidance on potassium-enriched salt (2024). PMID 38284271$n08sbl3$, 'url', $n08sbu3$https://pubmed.ncbi.nlm.nih.gov/38284271/$n08sbu3$)
  ),
  action_type = 'start_mission',
  action_target = 'switch-your-cooking-salt',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'is-potassium-salt-a-good-fit-for-your-kitchen'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');

-- 09. Build a DASH meal from foods you already buy
-- Fills dash-style-eating only while it is still an untouched draft.
update public.articles
set
  title = $a09title$Build a DASH meal from foods you already buy$a09title$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'blood_pressure'),
  body = $a09body$DASH combines fruit, vegetables, low-fat dairy, and other familiar foods.

The full pattern lowered blood pressure in a controlled feeding study.

Build one dinner you can repeat on a busy night.

What DASH looked like on the plate

DASH stands for Dietary Approaches to Stop Hypertension. Hypertension means high blood pressure. Researchers wanted to know whether a combination of familiar foods could lower pressure even when people kept roughly the same weight. The eating pattern featured vegetables, fruit, low-fat dairy, and foods such as whole grains, beans, and nuts. It included less saturated fat than the usual American-style comparison diet used in the study.

Think of DASH as a way to put meals together. A breakfast of plain yogurt, oats, and berries can fit. So can a dinner of rice, beans, peppers, and grilled chicken. There is room for different cuisines, groceries, and budgets. The foods you include most often matter more than whether a single plate looks like a photograph in a cookbook.

What the trial actually compared

In the original eight-week DASH feeding trial, the team supplied participants' meals. Body weight and sodium intake were kept roughly steady so the team could study the eating patterns themselves. The full DASH pattern lowered blood pressure by about 5.5 points on top and 3 points on the bottom compared with the control diet, on average. That is a difference between groups. It is not a prediction for a particular dinner or person.

A follow-up trial showed that reducing sodium could lower pressure further. This helps explain why “I already put away my salt shaker” and “I could try a DASH meal” can both be true. Reducing sodium and changing the overall mix on your plate are related actions, and each can give you a place to start.

Build one dinner from food you already have

Open your freezer and pantry. Frozen peppers or broccoli can supply the vegetables. Rice, a tortilla, or another grain you enjoy can be the base. Add beans, fish, chicken, or another protein you eat. Finish with lemon, salsa, herbs, or plain yogurt. Check the sodium in prepared sauces, and use the amount that gives the dish the taste you want.

If your family usually serves pasta with meat sauce, keep that dish on the menu. Try adding mushrooms or lentils to the sauce and a side of vegetables. If breakfast is the easiest meal to change, try oats with fruit and low-fat milk. Lactose-free low-fat dairy can work if lactose bothers you. If you avoid dairy entirely, discuss suitable alternatives if you need help covering calcium and other nutrients.

![A DASH dinner from the pantry. Start with rice or another grain. Add beans, fish, or chicken. Add frozen or fresh vegetables. Finish with herbs, lemon, or plain yogurt.](/learn/09-build-a-dash-meal-from-foods-you-already-buy.svg)

Plan for the day you have little time

Choose a backup dinner that takes less effort than ordering in. An example is microwave brown rice, no-salt-added beans, frozen corn, and a spoonful of salsa. A bag of fruit or plain yogurt can round out the meal. Keep the items in one place, or put the list on the inside of a cupboard. That way your eating plan still makes sense when you are tired.

For a shared meal, serve the parts separately. One person can add more beans, another more rice, and everyone can season to taste. If someone has a food allergy, choose a base and toppings that are safe for them. If you have kidney disease or a prescribed potassium or phosphorus limit, ask a renal dietitian which foods and portions fit before making a large change.

Decide what counts as progress

Pick a meal you usually eat at home and name two changes you can see, such as vegetables at dinner and beans in the main dish. Log the days you made that meal. A home blood pressure log gives you a separate way to see what happened to your readings. If you take blood pressure medicine, keep taking it as directed and bring the averages to your next check-in. You can learn which meals are repeatable even before you know how much your pressure has changed.

Related challenges: 2. Build a DASH Plate, 5. Make Two Sodium Swaps, and 8. Add a Scoop of Beans.

Keep taking prescribed medicines. Do not stop or change them.$a09body$,
  key_number = $a09key$DASH combines fruit, vegetables, low-fat dairy, and other familiar foods.$a09key$,
  bottom_line = $a09bottom$A few familiar ingredients can bring a blood pressure trial into your own kitchen.$a09bottom$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $a09sl0$Appel and colleagues. Original DASH feeding trial (1997). PMID 9099655$a09sl0$, 'url', $a09su0$https://pubmed.ncbi.nlm.nih.gov/9099655/$a09su0$),
    jsonb_build_object('label', $a09sl1$Sacks and colleagues. DASH-Sodium controlled feeding trial (2001). PMID 11136953$a09sl1$, 'url', $a09su1$https://pubmed.ncbi.nlm.nih.gov/11136953/$a09su1$),
    jsonb_build_object('label', $a09sl2$National Heart, Lung, and Blood Institute. DASH eating plan and serving examples$a09sl2$, 'url', $a09su2$https://www.nhlbi.nih.gov/health/dash-eating-plan$a09su2$)
  ),
  action_type = 'start_mission',
  action_target = 'build-a-dash-plate'
where slug = 'dash-style-eating'
  and published is false
  and content_review_status = 'draft'
  and (
    body ilike '%placeholder%'
    or body ilike '%DRAFT, needs review%'
    or btrim(body) in (
    btrim($a09old0$
DASH stands for Dietary Approaches to Stop Hypertension. The eating pattern emphasizes vegetables, fruit, whole grains, beans, nuts, fish, poultry, and low-fat dairy while limiting sodium, sweets, and foods high in saturated fat.

DASH is a pattern rather than a list of special products. A practical plate might pair vegetables with beans, fish, or poultry and a whole grain. Gradual substitutions are often easier to maintain than replacing an entire diet at once.

People with kidney disease, potassium restrictions, food allergies, or other medical needs should ask a clinician or dietitian how to adapt the pattern.

Keep taking prescribed medicines. Do not stop or change them when changing your eating pattern.
$a09old0$)
    )
  );

-- 10. Order a lower-sodium meal you still look forward to
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  'order-a-lower-sodium-meal-you-still-look-forward-to',
  $n10title$Order a lower-sodium meal you still look forward to$n10title$,
  'mission_guide'::public.article_section,
  (select id from public.conditions where slug = 'blood_pressure'),
  $n10body$Check the main dish, sauce, and side together.

Ask for one change the kitchen can make.

Track what you ordered when the exact sodium amount is unknown.

Look at the whole order

If most of your lunches come from a counter or drive-through, a plan built around cooking every meal misses much of your week. You can work on sodium while ordering food you enjoy. Start with one order you get often. List the main dish, bread or tortilla, toppings, sauce, sides, and any broth. Several moderate sources can add up even when no single bite tastes very salty.

At a chain that posts nutrition information, search for the exact item and size. A number for an entrée may leave out a dressing packet or the side included in a combo. If the shop offers a build-your-own meal, look for information by ingredient. At an independent restaurant, you may have no numbers. You can still ask what comes already seasoned and which sauces can be served separately.

Work through a real ordering decision

Suppose the main appeal of your usual sandwich is the toasted bread, tomato, and sharp mustard. Keep those. Consider replacing cured meat with an available lower-sodium filling or skipping an extra layer of bacon. Fresh cooked chicken can also contain added salt, so use the restaurant's numbers if it has them. Another option is to keep the filling you like and choose fruit or an unsalted side in place of chips.

Imagine, for practice, the menu lists a sandwich at 900 mg of sodium and a cup of soup at 650 mg. Together they supply 1,550 mg. If a fruit side is listed at 5 mg, keeping the same sandwich and changing the side brings the meal to 905 mg. These numbers are examples. What matters is the comparison between two orders you would actually enjoy.

![Change one side at lunch. Sandwich: 900 mg sodium. Soup: 650 mg. Fruit: 5 mg. Sandwich + soup: 1,550 mg. Sandwich + fruit: 905 mg.](/learn/10-order-a-lower-sodium-meal-you-still-look-forward-to.svg)

Give flavor a job

A request like “Could I have the sauce on the side?” gives the kitchen something clear to do. Then taste a bite before adding it. A squeeze of lime, fresh herbs, pepper, or vinegar may give the dish the bright flavor you wanted. If the sauce is your favorite part of the meal, keep some and change something else. A swap you enjoy is easier to order again.

With soup or noodle dishes, much of the seasoning may already be in the broth. Asking for less salt after the pot has been made can be difficult for a kitchen to act on. You could leave some broth in the bowl, request a smaller serving, or order a different dish next time. Without a recipe, the exact reduction is unknown. Logging the choice is more honest than entering a guessed number.

Keep perspective on one dinner out

Research shows that lowering sodium can reduce blood pressure on average. In tightly controlled trials, researchers knew what went into every meal. A restaurant meal is less predictable. A higher reading the next morning has several possible explanations, including how and when you measured it. Continue your usual monitoring schedule and look at the average over several days.

If you have a prescribed sodium limit for heart or kidney disease, use the limit set by your own team. Ask a dietitian to help you identify orders at the places you actually visit. Someone who eats at the same café four times a week may get more benefit from one reliable order there than from memorizing a long list of foods to avoid.

Give your next order a name

Save a short note such as “usual taco plate, beans instead of chips, sauce on the side.” The next time you go, you can place that order without starting the decision over. At the end of the week, check how many times you used it and whether you liked it. If you missed the crunch of chips, try a crunchy vegetable side where it is available. The repeat order is the part of the experiment you control.

Related challenges: 5. Make Two Sodium Swaps and 2. Build a DASH Plate.

Keep taking prescribed medicines. Do not stop or change them.$n10body$,
  $n10key$Check the main dish, sauce, and side together.$n10key$,
  $n10bottom$Keep your favorite part of a restaurant order and see where one change makes a difference.$n10bottom$,
  4,
  jsonb_build_array(
    jsonb_build_object('label', $n10sl0$U.S. Food and Drug Administration. How to read sodium on U.S. food labels$n10sl0$, 'url', $n10su0$https://www.fda.gov/food/nutrition-education-resources-materials/sodium-your-diet$n10su0$),
    jsonb_build_object('label', $n10sl1$Lichtenstein and colleagues. American Heart Association dietary guidance (2021). PMID 34724806$n10sl1$, 'url', $n10su1$https://pubmed.ncbi.nlm.nih.gov/34724806/$n10su1$),
    jsonb_build_object('label', $n10sl2$Sacks and colleagues. DASH-Sodium controlled feeding trial (2001). PMID 11136953$n10sl2$, 'url', $n10su2$https://pubmed.ncbi.nlm.nih.gov/11136953/$n10su2$)
  ),
  'start_mission',
  'cut-sodium',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = 'order-a-lower-sodium-meal-you-still-look-forward-to'
);

update public.articles
set
  title = $n10titleb$Order a lower-sodium meal you still look forward to$n10titleb$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'blood_pressure'),
  body = $n10bodyb$Check the main dish, sauce, and side together.

Ask for one change the kitchen can make.

Track what you ordered when the exact sodium amount is unknown.

Look at the whole order

If most of your lunches come from a counter or drive-through, a plan built around cooking every meal misses much of your week. You can work on sodium while ordering food you enjoy. Start with one order you get often. List the main dish, bread or tortilla, toppings, sauce, sides, and any broth. Several moderate sources can add up even when no single bite tastes very salty.

At a chain that posts nutrition information, search for the exact item and size. A number for an entrée may leave out a dressing packet or the side included in a combo. If the shop offers a build-your-own meal, look for information by ingredient. At an independent restaurant, you may have no numbers. You can still ask what comes already seasoned and which sauces can be served separately.

Work through a real ordering decision

Suppose the main appeal of your usual sandwich is the toasted bread, tomato, and sharp mustard. Keep those. Consider replacing cured meat with an available lower-sodium filling or skipping an extra layer of bacon. Fresh cooked chicken can also contain added salt, so use the restaurant's numbers if it has them. Another option is to keep the filling you like and choose fruit or an unsalted side in place of chips.

Imagine, for practice, the menu lists a sandwich at 900 mg of sodium and a cup of soup at 650 mg. Together they supply 1,550 mg. If a fruit side is listed at 5 mg, keeping the same sandwich and changing the side brings the meal to 905 mg. These numbers are examples. What matters is the comparison between two orders you would actually enjoy.

![Change one side at lunch. Sandwich: 900 mg sodium. Soup: 650 mg. Fruit: 5 mg. Sandwich + soup: 1,550 mg. Sandwich + fruit: 905 mg.](/learn/10-order-a-lower-sodium-meal-you-still-look-forward-to.svg)

Give flavor a job

A request like “Could I have the sauce on the side?” gives the kitchen something clear to do. Then taste a bite before adding it. A squeeze of lime, fresh herbs, pepper, or vinegar may give the dish the bright flavor you wanted. If the sauce is your favorite part of the meal, keep some and change something else. A swap you enjoy is easier to order again.

With soup or noodle dishes, much of the seasoning may already be in the broth. Asking for less salt after the pot has been made can be difficult for a kitchen to act on. You could leave some broth in the bowl, request a smaller serving, or order a different dish next time. Without a recipe, the exact reduction is unknown. Logging the choice is more honest than entering a guessed number.

Keep perspective on one dinner out

Research shows that lowering sodium can reduce blood pressure on average. In tightly controlled trials, researchers knew what went into every meal. A restaurant meal is less predictable. A higher reading the next morning has several possible explanations, including how and when you measured it. Continue your usual monitoring schedule and look at the average over several days.

If you have a prescribed sodium limit for heart or kidney disease, use the limit set by your own team. Ask a dietitian to help you identify orders at the places you actually visit. Someone who eats at the same café four times a week may get more benefit from one reliable order there than from memorizing a long list of foods to avoid.

Give your next order a name

Save a short note such as “usual taco plate, beans instead of chips, sauce on the side.” The next time you go, you can place that order without starting the decision over. At the end of the week, check how many times you used it and whether you liked it. If you missed the crunch of chips, try a crunchy vegetable side where it is available. The repeat order is the part of the experiment you control.

Related challenges: 5. Make Two Sodium Swaps and 2. Build a DASH Plate.

Keep taking prescribed medicines. Do not stop or change them.$n10bodyb$,
  key_number = $n10keyb$Check the main dish, sauce, and side together.$n10keyb$,
  bottom_line = $n10bottomb$Keep your favorite part of a restaurant order and see where one change makes a difference.$n10bottomb$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $n10sbl0$U.S. Food and Drug Administration. How to read sodium on U.S. food labels$n10sbl0$, 'url', $n10sbu0$https://www.fda.gov/food/nutrition-education-resources-materials/sodium-your-diet$n10sbu0$),
    jsonb_build_object('label', $n10sbl1$Lichtenstein and colleagues. American Heart Association dietary guidance (2021). PMID 34724806$n10sbl1$, 'url', $n10sbu1$https://pubmed.ncbi.nlm.nih.gov/34724806/$n10sbu1$),
    jsonb_build_object('label', $n10sbl2$Sacks and colleagues. DASH-Sodium controlled feeding trial (2001). PMID 11136953$n10sbl2$, 'url', $n10sbu2$https://pubmed.ncbi.nlm.nih.gov/11136953/$n10sbu2$)
  ),
  action_type = 'start_mission',
  action_target = 'cut-sodium',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'order-a-lower-sodium-meal-you-still-look-forward-to'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');

-- 11. How brisk should your blood pressure walk feel?
-- Fills walking-for-blood-pressure only while it is still an untouched draft.
update public.articles
set
  title = $a11title$How brisk should your blood pressure walk feel?$a11title$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'blood_pressure'),
  body = $a11body$At moderate effort you can usually talk, while singing feels difficult.

Build from a length of walk you can comfortably repeat.

Measure resting pressure away from the workout.

Find a pace with the talk test

A brisk walk means a little more effort than a stroll. Your breathing becomes quicker, and you feel warmer. At a moderate effort, most people can carry on a conversation but would find it hard to sing. The pace that produces that feeling depends on your fitness, the route, the weather, and your health. Two people can walk at different speeds and both be doing a moderate activity.

Try a simple route with a level surface and an easy way home. Walk gently for the first few minutes, then pick up the pace enough to notice your breathing. Ease back down as you finish. If your clinician has given you an exercise limit or a heart recovery exercise plan, use that guidance to choose your pace. A watch setting does not take account of every condition or medicine.

![Try a short walking loop. Start at an easy pace. Increase until you can talk but singing is hard. Turn back on a route you know. Ease down and log your minutes.](/learn/11-how-brisk-should-your-blood-pressure-walk-feel.svg)

What walking studies found

In a Cochrane review of randomized trials, people assigned to walking programs lowered their resting top blood pressure number by about 4 mm Hg on average compared with controls. Different studies used different routes, schedules, and amounts of support. Some people saw larger changes, while others saw little. The measured outcome was resting pressure after a period of training, not the reading taken at the top of a hill.

It is normal for the top number to rise during activity as the heart sends more blood to working muscles. To track resting pressure during a challenge, measure at your usual quiet time. Avoid exercise for at least 30 minutes before a routine home reading and sit quietly for five minutes. Write down walking minutes separately. Those two records answer different questions.

Give the walk a place in your day

Start with the calendar before choosing a distance. If lunch is predictable, a ten-minute loop after lunch may be easier to repeat than a longer evening walk that depends on getting home early. A five-minute trip out and five minutes back already gives you a route. If you prefer one longer outing, choose a landmark or a timer so the walk has a clear finish.

A common long-term goal for adults is at least 150 minutes a week of moderate activity. Thirty minutes on five days is one way to reach it. Shorter walks also count. If you are starting from very little activity, build from an amount you can comfortably repeat. Increasing every walk at once can make the next week harder than it needs to be.

Make space for joints, weather, and safety

Look at what stopped your last walk. If it was heat, an indoor mall or a cooler time might work. If it was a sore knee, a shorter flat route and advice from a clinician or physical therapist may help. Check your care plan before increasing activity if you have symptoms with exertion, a recent heart event, or specific exercise restrictions. If you take medicine that can cause low blood sugar, use the activity plan from your diabetes team.

Stop if you develop chest discomfort, unusual shortness of breath, or feel faint. Seek emergency help for possible heart attack symptoms, especially chest pressure that persists or occurs with sweating, nausea, or breathlessness. A challenge goal can wait. After an interruption for illness or injury, choose your next starting point based on how you feel and your care team's guidance.

Record the walk you actually took

“Tuesday, 12 minutes, flat route, could talk” tells you more than a vague check mark for exercise. At the end of the week, count minutes and days. If three short walks fit and two planned long ones never happened, use that information when you choose the next route. The record gives you a way to improve the schedule even when your blood pressure has yet to show a clear trend.

Related challenges: 3. Take a Brisk Walk and 7. Lift Twice a Week.

Keep taking prescribed medicines. Do not stop or change them.$a11body$,
  key_number = $a11key$At moderate effort you can usually talk, while singing feels difficult.$a11key$,
  bottom_line = $a11bottom$Use the talk test to pick a pace that works on your own route.$a11bottom$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $a11sl0$Lee and colleagues. Cochrane review of walking for high blood pressure (2021). PMID 33630309$a11sl0$, 'url', $a11su0$https://pubmed.ncbi.nlm.nih.gov/33630309/$a11su0$),
    jsonb_build_object('label', $a11sl1$Piercy and colleagues. Physical Activity Guidelines for Americans (2018). PMID 30418471$a11sl1$, 'url', $a11su1$https://pubmed.ncbi.nlm.nih.gov/30418471/$a11su1$),
    jsonb_build_object('label', $a11sl2$American Heart Association. Home blood pressure monitoring instructions$a11sl2$, 'url', $a11su2$https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home$a11su2$)
  ),
  action_type = 'start_mission',
  action_target = '30-minute-daily-walk'
where slug = 'walking-for-blood-pressure'
  and published is false
  and content_review_status = 'draft'
  and (
    body ilike '%placeholder%'
    or body ilike '%DRAFT, needs review%'
    or btrim(body) in (
    btrim($a11old0$
Regular aerobic activity helps the heart and blood vessels work more efficiently. Brisk walking is one accessible form, and activity can be accumulated in shorter sessions when a continuous session is not practical.

Federal physical-activity guidance recommends at least 150 minutes of moderate-intensity aerobic activity each week for most adults, plus muscle-strengthening activity on two days. People who are inactive can start with smaller amounts and build gradually.

Moderate intensity usually means breathing faster while still being able to speak in short sentences. Stop and seek medical advice for chest pain, fainting, or severe shortness of breath.

Keep taking prescribed medicines. Physical activity complements, rather than replaces, prescribed treatment.
$a11old0$)
    )
  );

-- 12. Strength training for blood pressure, one set at a time
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  'strength-training-for-blood-pressure-one-set-at-a-time',
  $n12title$Strength training for blood pressure, one set at a time$n12title$,
  'mission_guide'::public.article_section,
  (select id from public.conditions where slug = 'blood_pressure'),
  $n12body$Body weight, bands, and weights can all provide resistance.

Use smooth movements and breathe out as you lift.

Leave a rest day between strength sessions and follow any personal limits.

What counts as strength work

Getting out of a chair, lifting a bag of groceries, and pushing open a heavy door all use muscle strength. Resistance exercise trains muscles by giving them something to work against. That resistance can come from your own body weight, an elastic band, a machine, or a weight. You can choose a version that fits your home and your experience. A gym membership is optional.

Strength training and walking use the body in different ways. Walking keeps large muscles moving for a sustained stretch. A strength exercise usually involves several controlled movements followed by a rest. Both can be part of a blood pressure plan. If you already enjoy walking, two short strength sessions can give you a way to work on tasks such as rising from a chair or carrying your shopping.

What the evidence means for a beginner

A large review of randomized trials found that dynamic resistance training lowered resting blood pressure on average. “Dynamic” means that you move through an exercise, such as bending and straightening your elbows, rather than holding a fixed position. The trials used different exercises and levels of supervision. An average reduction gives a reason to try training when it is appropriate for you. It cannot tell you how heavy your first weight should be.

The American Heart Association describes resistance training as useful for many adults, including many people with stable heart disease. People recovering from a heart procedure or living with certain conditions may need a program designed for them. If you have an aortic aneurysm, very high or poorly controlled blood pressure, recent surgery, or a team-imposed lifting limit, check before starting. Cardiac rehabilitation, a supervised program for people with heart conditions, can be a good place to learn safe technique.

Learn the movement before adding load

Consider a chair rise as an example. Choose a sturdy chair that will stay in place. Sit near the front, put your feet on the floor, lean slightly forward, and stand at a controlled pace. Sit down with control. Use your hands or a higher seat if that is what lets you do the movement safely. If balance or pain makes it difficult, a physical therapist can suggest an alternative.

A repetition is one complete movement. A set is a group of repetitions before a rest. For many beginners, one light set of a few familiar movements is a practical first session. Finish while you can still keep good form. Build gradually toward the number of repetitions your plan calls for. More weight is only one way to progress. Better control and a comfortable range of motion are progress too.

![One controlled chair rise. Sit with feet flat. Lean slightly forward. Breathe out and stand. Lower with control. Rest as needed.](/learn/12-strength-training-for-blood-pressure-one-set-at-a-time.svg)

Breathe and leave time to recover

Breathe out as you push or lift and breathe in as you return. Holding your breath and straining can cause a sharp rise in blood pressure during an effort. If you find yourself bracing hard, making jerky movements, or rushing to finish, pause. A lighter resistance or a shorter set may let you practice the movement smoothly.

For a twice-weekly plan, choose two nonconsecutive days, such as Monday and Thursday. Keep a note of the movements, the resistance, and how the last repetition felt. Rest between sets so you can breathe comfortably. Stop for chest discomfort, faintness, or unusual breathlessness. Seek urgent help for concerning or persistent symptoms. If pain is centered in a joint or keeps recurring, ask for help adjusting the exercise.

Match the record to the goal

“Chair rise from dining chair, eight smooth repetitions, used hands for the last two” gives you a starting point for next time. Your usual resting blood pressure belongs in a separate log, measured away from the workout. If you notice that your stairs feel easier before the cuff average changes, that is still a real observation. Share both records with your care team when you discuss what to do next.

Related challenges: 7. Lift Twice a Week and 3. Take a Brisk Walk.

Keep taking prescribed medicines. Do not stop or change them.$n12body$,
  $n12key$Body weight, bands, and weights can all provide resistance.$n12key$,
  $n12bottom$A sturdy chair can help you learn what a repetition, a set, and a manageable effort feel like.$n12bottom$,
  4,
  jsonb_build_array(
    jsonb_build_object('label', $n12sl0$Paluch and colleagues. 2024. PMID 38059362$n12sl0$, 'url', $n12su0$https://pubmed.ncbi.nlm.nih.gov/38059362/$n12su0$),
    jsonb_build_object('label', $n12sl1$Edwards and colleagues. Review of randomized exercise trials and resting blood pressure (2023). PMID 37491419$n12sl1$, 'url', $n12su1$https://pubmed.ncbi.nlm.nih.gov/37491419/$n12su1$),
    jsonb_build_object('label', $n12sl2$Piercy and colleagues. Physical Activity Guidelines for Americans (2018). PMID 30418471$n12sl2$, 'url', $n12su2$https://pubmed.ncbi.nlm.nih.gov/30418471/$n12su2$)
  ),
  'start_mission',
  'lift-twice-a-week',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = 'strength-training-for-blood-pressure-one-set-at-a-time'
);

update public.articles
set
  title = $n12titleb$Strength training for blood pressure, one set at a time$n12titleb$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'blood_pressure'),
  body = $n12bodyb$Body weight, bands, and weights can all provide resistance.

Use smooth movements and breathe out as you lift.

Leave a rest day between strength sessions and follow any personal limits.

What counts as strength work

Getting out of a chair, lifting a bag of groceries, and pushing open a heavy door all use muscle strength. Resistance exercise trains muscles by giving them something to work against. That resistance can come from your own body weight, an elastic band, a machine, or a weight. You can choose a version that fits your home and your experience. A gym membership is optional.

Strength training and walking use the body in different ways. Walking keeps large muscles moving for a sustained stretch. A strength exercise usually involves several controlled movements followed by a rest. Both can be part of a blood pressure plan. If you already enjoy walking, two short strength sessions can give you a way to work on tasks such as rising from a chair or carrying your shopping.

What the evidence means for a beginner

A large review of randomized trials found that dynamic resistance training lowered resting blood pressure on average. “Dynamic” means that you move through an exercise, such as bending and straightening your elbows, rather than holding a fixed position. The trials used different exercises and levels of supervision. An average reduction gives a reason to try training when it is appropriate for you. It cannot tell you how heavy your first weight should be.

The American Heart Association describes resistance training as useful for many adults, including many people with stable heart disease. People recovering from a heart procedure or living with certain conditions may need a program designed for them. If you have an aortic aneurysm, very high or poorly controlled blood pressure, recent surgery, or a team-imposed lifting limit, check before starting. Cardiac rehabilitation, a supervised program for people with heart conditions, can be a good place to learn safe technique.

Learn the movement before adding load

Consider a chair rise as an example. Choose a sturdy chair that will stay in place. Sit near the front, put your feet on the floor, lean slightly forward, and stand at a controlled pace. Sit down with control. Use your hands or a higher seat if that is what lets you do the movement safely. If balance or pain makes it difficult, a physical therapist can suggest an alternative.

A repetition is one complete movement. A set is a group of repetitions before a rest. For many beginners, one light set of a few familiar movements is a practical first session. Finish while you can still keep good form. Build gradually toward the number of repetitions your plan calls for. More weight is only one way to progress. Better control and a comfortable range of motion are progress too.

![One controlled chair rise. Sit with feet flat. Lean slightly forward. Breathe out and stand. Lower with control. Rest as needed.](/learn/12-strength-training-for-blood-pressure-one-set-at-a-time.svg)

Breathe and leave time to recover

Breathe out as you push or lift and breathe in as you return. Holding your breath and straining can cause a sharp rise in blood pressure during an effort. If you find yourself bracing hard, making jerky movements, or rushing to finish, pause. A lighter resistance or a shorter set may let you practice the movement smoothly.

For a twice-weekly plan, choose two nonconsecutive days, such as Monday and Thursday. Keep a note of the movements, the resistance, and how the last repetition felt. Rest between sets so you can breathe comfortably. Stop for chest discomfort, faintness, or unusual breathlessness. Seek urgent help for concerning or persistent symptoms. If pain is centered in a joint or keeps recurring, ask for help adjusting the exercise.

Match the record to the goal

“Chair rise from dining chair, eight smooth repetitions, used hands for the last two” gives you a starting point for next time. Your usual resting blood pressure belongs in a separate log, measured away from the workout. If you notice that your stairs feel easier before the cuff average changes, that is still a real observation. Share both records with your care team when you discuss what to do next.

Related challenges: 7. Lift Twice a Week and 3. Take a Brisk Walk.

Keep taking prescribed medicines. Do not stop or change them.$n12bodyb$,
  key_number = $n12keyb$Body weight, bands, and weights can all provide resistance.$n12keyb$,
  bottom_line = $n12bottomb$A sturdy chair can help you learn what a repetition, a set, and a manageable effort feel like.$n12bottomb$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $n12sbl0$Paluch and colleagues. 2024. PMID 38059362$n12sbl0$, 'url', $n12sbu0$https://pubmed.ncbi.nlm.nih.gov/38059362/$n12sbu0$),
    jsonb_build_object('label', $n12sbl1$Edwards and colleagues. Review of randomized exercise trials and resting blood pressure (2023). PMID 37491419$n12sbl1$, 'url', $n12sbu1$https://pubmed.ncbi.nlm.nih.gov/37491419/$n12sbu1$),
    jsonb_build_object('label', $n12sbl2$Piercy and colleagues. Physical Activity Guidelines for Americans (2018). PMID 30418471$n12sbl2$, 'url', $n12sbu2$https://pubmed.ncbi.nlm.nih.gov/30418471/$n12sbu2$)
  ),
  action_type = 'start_mission',
  action_target = 'lift-twice-a-week',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'strength-training-for-blood-pressure-one-set-at-a-time'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');

-- 13. Alcohol and blood pressure: what changes when you cut back?
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  'alcohol-and-blood-pressure-what-changes-when-you-cut-back',
  $n13title$Alcohol and blood pressure: what changes when you cut back?$n13title$,
  'mission_guide'::public.article_section,
  (select id from public.conditions where slug = 'blood_pressure'),
  $n13body$A large pour can count as more than one standard drink.

Those who drank more at baseline generally saw greater blood pressure reductions.

If withdrawal is possible, get medical guidance before cutting back.

Count the pour before counting the days

A “drink” in a study is a measured amount of alcohol. Your glass at home might hold more. In the United States, one standard drink contains about 14 grams of pure alcohol. That is roughly 12 ounces of 5% beer, 5 ounces of 12% wine, or 1.5 ounces of 40% spirits. A strong beer or a restaurant cocktail can contain more than one standard drink. Studies in other countries sometimes use a different definition.

Try the math with a 16-ounce beer labeled 7.5% alcohol by volume. Multiply 16 by 0.075 and you get 1.2 ounces of pure alcohol. A U.S. standard drink contains about 0.6 fluid ounces of alcohol, so that can counts as about two drinks. Measuring a usual wine pour once can also help you understand your starting point without having to measure every glass forever.

Who saw a change in blood pressure?

A review of trials found that people who started at higher levels of alcohol intake generally saw bigger blood pressure drops when they cut down. The clearest average benefit was among heavier drinkers. For people who already drank two or fewer drinks a day by the researchers’ measure, the review did not find a clear blood pressure reduction. The researchers counted 12 grams of alcohol as one drink. That is slightly smaller than a U.S. standard drink. Someone who drinks occasionally may see little change on the cuff after taking a break.

The review grouped people by their starting intake. It could not predict who would see which change at home. Nor does it give someone who currently abstains a reason to start. If blood pressure is your focus, record your usual intake and how it changes. “Down from two large pours most nights” tells a different story from “skipped my one Saturday beer.”

Check withdrawal risk before taking a break

If you drink heavily most days, have felt shaky or sweaty when a drink wears off, or have ever had alcohol withdrawal or a withdrawal seizure, get medical advice before reducing or stopping. Alcohol withdrawal is the body's reaction when it has become dependent on alcohol and the amount drops. It can be life-threatening. A clinician can help you work out a safe plan and decide where you should receive care.

If you have already cut back and develop shaking, sweating, or a racing heart, seek medical advice promptly. Seizures, severe confusion, or seeing or hearing things that are not there require emergency care. Do not wait for a home blood pressure reading or an app message before seeking help. If you are unsure about your risk, ask before setting a start date.

![How much is one U.S. standard drink? 12 oz beer at 5% 5 oz wine at 12% 1.5 oz spirits at 40% Heavy daily drinking or past withdrawal? Ask before cutting back.](/learn/13-alcohol-and-blood-pressure-what-changes-when-you-cut-back.svg)

Change the moment a drink usually appears

If a break is safe for you, pick an occasion to plan for. Maybe a glass appears while you cook, at trivia night, or as soon as you sit down at a restaurant. Choose an alternative for that exact moment. Iced tea with citrus, a lime soda water, or a drink labeled 0.0% can fill the same glass. If carbonation bothers you, try chilled tea or water with sliced fruit.

Decide what you will say if someone offers a refill. “I'm trying a month off to see what happens to my blood pressure” gives a reason if you want to share one. “I'm good with this” is enough if you don't. Put the alternative somewhere you will see it, such as the front of the fridge, before the usual pouring time.

Judge the month fairly

Keep a brief record of drinks and resting pressure, including ordinary days. If a day goes differently than planned, log what happened and carry on with your safe plan. Compare full weeks taken under similar conditions. A small change in pressure can still answer your question, and the log may show which occasions were easiest or hardest. Bring it to your care team if you would like help making the change last.

Related challenge: 10. Take an Alcohol Break.

Keep taking prescribed medicines. Do not stop or change them.$n13body$,
  $n13key$A large pour can count as more than one standard drink.$n13key$,
  $n13bottom$Your usual pour and your starting intake help explain what a month-long break may change.$n13bottom$,
  4,
  jsonb_build_array(
    jsonb_build_object('label', $n13sl0$Roerecke and colleagues. Review of alcohol reduction trials and blood pressure (2017). PMID 29253389$n13sl0$, 'url', $n13su0$https://pubmed.ncbi.nlm.nih.gov/29253389/$n13su0$),
    jsonb_build_object('label', $n13sl1$American Society of Addiction Medicine. Clinical guideline on alcohol withdrawal (2020). PMID 32511109$n13sl1$, 'url', $n13su1$https://pubmed.ncbi.nlm.nih.gov/32511109/$n13su1$),
    jsonb_build_object('label', $n13sl2$National Institute on Alcohol Abuse and Alcoholism. U.S. standard drink sizes$n13sl2$, 'url', $n13su2$https://rethinkingdrinking.niaaa.nih.gov/how-much-too-much/whats-standard-drink$n13su2$)
  ),
  'start_mission',
  'take-an-alcohol-break',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = 'alcohol-and-blood-pressure-what-changes-when-you-cut-back'
);

update public.articles
set
  title = $n13titleb$Alcohol and blood pressure: what changes when you cut back?$n13titleb$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'blood_pressure'),
  body = $n13bodyb$A large pour can count as more than one standard drink.

Those who drank more at baseline generally saw greater blood pressure reductions.

If withdrawal is possible, get medical guidance before cutting back.

Count the pour before counting the days

A “drink” in a study is a measured amount of alcohol. Your glass at home might hold more. In the United States, one standard drink contains about 14 grams of pure alcohol. That is roughly 12 ounces of 5% beer, 5 ounces of 12% wine, or 1.5 ounces of 40% spirits. A strong beer or a restaurant cocktail can contain more than one standard drink. Studies in other countries sometimes use a different definition.

Try the math with a 16-ounce beer labeled 7.5% alcohol by volume. Multiply 16 by 0.075 and you get 1.2 ounces of pure alcohol. A U.S. standard drink contains about 0.6 fluid ounces of alcohol, so that can counts as about two drinks. Measuring a usual wine pour once can also help you understand your starting point without having to measure every glass forever.

Who saw a change in blood pressure?

A review of trials found that people who started at higher levels of alcohol intake generally saw bigger blood pressure drops when they cut down. The clearest average benefit was among heavier drinkers. For people who already drank two or fewer drinks a day by the researchers’ measure, the review did not find a clear blood pressure reduction. The researchers counted 12 grams of alcohol as one drink. That is slightly smaller than a U.S. standard drink. Someone who drinks occasionally may see little change on the cuff after taking a break.

The review grouped people by their starting intake. It could not predict who would see which change at home. Nor does it give someone who currently abstains a reason to start. If blood pressure is your focus, record your usual intake and how it changes. “Down from two large pours most nights” tells a different story from “skipped my one Saturday beer.”

Check withdrawal risk before taking a break

If you drink heavily most days, have felt shaky or sweaty when a drink wears off, or have ever had alcohol withdrawal or a withdrawal seizure, get medical advice before reducing or stopping. Alcohol withdrawal is the body's reaction when it has become dependent on alcohol and the amount drops. It can be life-threatening. A clinician can help you work out a safe plan and decide where you should receive care.

If you have already cut back and develop shaking, sweating, or a racing heart, seek medical advice promptly. Seizures, severe confusion, or seeing or hearing things that are not there require emergency care. Do not wait for a home blood pressure reading or an app message before seeking help. If you are unsure about your risk, ask before setting a start date.

![How much is one U.S. standard drink? 12 oz beer at 5% 5 oz wine at 12% 1.5 oz spirits at 40% Heavy daily drinking or past withdrawal? Ask before cutting back.](/learn/13-alcohol-and-blood-pressure-what-changes-when-you-cut-back.svg)

Change the moment a drink usually appears

If a break is safe for you, pick an occasion to plan for. Maybe a glass appears while you cook, at trivia night, or as soon as you sit down at a restaurant. Choose an alternative for that exact moment. Iced tea with citrus, a lime soda water, or a drink labeled 0.0% can fill the same glass. If carbonation bothers you, try chilled tea or water with sliced fruit.

Decide what you will say if someone offers a refill. “I'm trying a month off to see what happens to my blood pressure” gives a reason if you want to share one. “I'm good with this” is enough if you don't. Put the alternative somewhere you will see it, such as the front of the fridge, before the usual pouring time.

Judge the month fairly

Keep a brief record of drinks and resting pressure, including ordinary days. If a day goes differently than planned, log what happened and carry on with your safe plan. Compare full weeks taken under similar conditions. A small change in pressure can still answer your question, and the log may show which occasions were easiest or hardest. Bring it to your care team if you would like help making the change last.

Related challenge: 10. Take an Alcohol Break.

Keep taking prescribed medicines. Do not stop or change them.$n13bodyb$,
  key_number = $n13keyb$A large pour can count as more than one standard drink.$n13keyb$,
  bottom_line = $n13bottomb$Your usual pour and your starting intake help explain what a month-long break may change.$n13bottomb$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $n13sbl0$Roerecke and colleagues. Review of alcohol reduction trials and blood pressure (2017). PMID 29253389$n13sbl0$, 'url', $n13sbu0$https://pubmed.ncbi.nlm.nih.gov/29253389/$n13sbu0$),
    jsonb_build_object('label', $n13sbl1$American Society of Addiction Medicine. Clinical guideline on alcohol withdrawal (2020). PMID 32511109$n13sbl1$, 'url', $n13sbu1$https://pubmed.ncbi.nlm.nih.gov/32511109/$n13sbu1$),
    jsonb_build_object('label', $n13sbl2$National Institute on Alcohol Abuse and Alcoholism. U.S. standard drink sizes$n13sbl2$, 'url', $n13sbu2$https://rethinkingdrinking.niaaa.nih.gov/how-much-too-much/whats-standard-drink$n13sbu2$)
  ),
  action_type = 'start_mission',
  action_target = 'take-an-alcohol-break',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'alcohol-and-blood-pressure-what-changes-when-you-cut-back'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');

-- 14. How soluble fiber can lower LDL
-- Fills soluble-fiber-and-ldl only while it is still an untouched draft.
update public.articles
set
  title = $a14title$How soluble fiber can lower LDL$a14title$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'cholesterol'),
  body = $a14body$Some soluble fibers form a gel that changes bile acid recycling.

Oat beta-glucan and psyllium have direct evidence for lowering LDL.

Total fiber on a label can include several kinds of fiber.

Why two kinds of fiber can do different jobs

Dietary fiber is the part of plant foods your small intestine does not fully digest. A wheat bran cereal, an apple, lentils, oats, and psyllium can all supply fiber. They do not behave in exactly the same way. Some fibers add bulk to stool. Some feed bacteria in the gut. Some mix with water to form a thick gel. Those properties help explain why two products with the same total grams of fiber can have different effects on cholesterol.

“Soluble” means the fiber can dissolve or mix into water. Another word you may see is “viscous,” which means thick or gel-forming. When LDL cholesterol is your main concern, gel-forming fibers with direct trial evidence are especially useful examples. Psyllium husk and the beta-glucan in oats are two of the best studied. Other fiber-rich foods still have a place in your meals.

Follow the path from the intestine to the liver

Your liver uses cholesterol to make bile acids. These substances enter the intestine and help your body handle fat from food. Normally, many bile acids are taken up again and returned to the liver. A gel-forming fiber can interrupt some of this recycling, so more bile acids leave the body in stool. The liver then uses cholesterol to make more.

The liver can also take more LDL particles from the blood as part of this response. LDL is short for low-density lipoprotein, one of the particles that carries cholesterol. Fiber itself stays mainly in the gut. It does not travel around the bloodstream picking fat off artery walls. That difference matters when a product promises to “clean” arteries after a single serving.

![From a fiber-rich bowl to LDL. Gel forms in the intestine. More bile acids leave in stool. The liver uses cholesterol to make more. LDL in the blood can fall over time.](/learn/14-how-soluble-fiber-can-lower-ldl.svg)

What the numbers on a package can tell you

Say a cereal lists 6 grams of total fiber per bowl. You still do not know how much of that is oat beta-glucan. It could include wheat bran or another added fiber. Read the ingredient list and look for a specific amount of beta-glucan if you want to compare your breakfast with an oat trial. A product that gives only total fiber can still be a good food. The label simply leaves that particular question unanswered.

Psyllium labels require a similar check. A flavored powder might list the weight of the whole scoop, the amount of psyllium husk, and the grams of dietary fiber. Those are different quantities. Match the amount you record to the ingredient named in the challenge. If a label is hard to interpret, show a photo to a pharmacist or dietitian.

Choose a route you will repeat

If you enjoy hot cereal, try an oat breakfast several mornings and see whether it fits. If your mornings are rushed, overnight oats or oat bran at another meal may be easier. If you prefer a supplement, check first that you can safely swallow it and drink the water required on the label. A person who struggles to swallow should avoid psyllium powder unless their clinician recommends a safe plan.

Give your gut time to adjust. Adding a large serving of beans, a new oat breakfast, and a full dose of a fiber powder on the same day can make it hard to tell which change caused bloating. Start with one familiar meal or one product and follow its instructions. If you have a fluid restriction or a bowel condition, ask which approach fits before starting a supplement.

Look for the right outcome

You may notice a change in stool before you have another cholesterol test. That is a different outcome from LDL lowering. Keep a short note of the fiber source, usual serving, and days you actually had it. When your next planned lipid panel is available, compare LDL with your earlier result. Keep taking prescribed medicines and note any clinician-directed changes between tests. That gives context to what the fiber challenge can tell you.

Related challenges: 1. Stir In Psyllium, 6. Oats for Lower LDL, and 8. Add a Scoop of Beans.

Keep taking prescribed medicines. Do not stop or change them.$a14body$,
  key_number = $a14key$Some soluble fibers form a gel that changes bile acid recycling.$a14key$,
  bottom_line = $a14bottom$Follow a spoonful of gel-forming fiber through the gut to see how it can change a blood test.$a14bottom$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $a14sl0$Jovanovski and colleagues. Review of randomized psyllium trials and LDL (2018). PMID 30239559$a14sl0$, 'url', $a14su0$https://pubmed.ncbi.nlm.nih.gov/30239559/$a14su0$),
    jsonb_build_object('label', $a14sl1$Whitehead and colleagues. Review of oat beta-glucan trials and cholesterol (2014). PMID 25411276$a14sl1$, 'url', $a14su1$https://pubmed.ncbi.nlm.nih.gov/25411276/$a14su1$),
    jsonb_build_object('label', $a14sl2$Review of how soluble fibers can affect cholesterol and bile acid recycling (2011). PMID 21776465$a14sl2$, 'url', $a14su2$https://pubmed.ncbi.nlm.nih.gov/21776465/$a14su2$),
    jsonb_build_object('label', $a14sl3$MedlinePlus. Psyllium instructions and safety information$a14sl3$, 'url', $a14su3$https://medlineplus.gov/druginfo/meds/a601104.html$a14su3$)
  ),
  action_type = 'start_mission',
  action_target = 'psyllium-10g-a-day'
where slug = 'soluble-fiber-and-ldl'
  and published is false
  and content_review_status = 'draft'
  and (
    body ilike '%placeholder%'
    or body ilike '%DRAFT, needs review%'
    or btrim(body) in (
    btrim($a14old0$
Soluble fiber forms a gel in the digestive tract. It can reduce absorption of bile acids, prompting the liver to use more cholesterol to make replacement bile. Oats, barley, beans, lentils, apples, citrus, and psyllium contain soluble fiber.

Increase fiber gradually and drink enough fluid to reduce bloating or constipation. Psyllium can affect absorption of some medicines, so the timing may need to be separated; a pharmacist can give medicine-specific advice.

Fiber-rich foods also provide nutrients and can replace foods higher in saturated fat. Supplements do not reproduce every benefit of a varied eating pattern.

Keep taking prescribed medicines. Do not stop or change them when adding fiber.
$a14old0$)
    )
  );

-- 15. Taking psyllium for LDL: dose, water, and timing
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  'taking-psyllium-for-ldl-dose-water-and-timing',
  $n15title$Taking psyllium for LDL: dose, water, and timing$n15title$,
  'mission_guide'::public.article_section,
  (select id from public.conditions where slug = 'cholesterol'),
  $n15body$Count grams of psyllium per labeled serving.

Mix each powder dose with at least a full cup of liquid and drink promptly.

Check medicine spacing with a pharmacist and avoid dry powder.

Find the active ingredient before choosing a scoop

Psyllium is a fiber made from the husk of a seed. Mix it with water and it thickens. That gel helps explain why it can affect both stool and LDL cholesterol, the cholesterol carried in low-density lipoprotein particles. If you are choosing a product for the cholesterol challenge, look for psyllium husk on the label and check how much one labeled serving provides.

A scoop of flavored powder can weigh more than the psyllium inside it because the scoop contains other ingredients. A teaspoon of one finely ground powder may hold a different weight than a teaspoon of coarse husk. Some “fiber gummies” contain an entirely different fiber. Write down the product, serving size, and grams of psyllium per serving. Use the supplied measure or labeled amount instead of borrowing a dose from another brand.

Put the trial dose in perspective

A review of randomized trials found that a typical study dose of about 10 grams of psyllium a day lowered LDL by about 13 mg/dL on average compared with control. Trials tested regular intake over weeks. That number describes a group difference. Your starting LDL, usual diet, medicine, ability to tolerate the fiber, and actual intake may all affect what you see.

Look at how the daily amount is divided. If one labeled serving supplies 3.4 grams of psyllium, three such servings add up to 10.2 grams. The math does not mean everyone should jump to three servings on the first day. Follow your product's directions and start gradually. A smaller amount you tolerate is a better starting point for a conversation than a larger one that makes you feel unwell.

Give every dose enough liquid

For powder taken as a drink, mix each dose with at least 8 fluid ounces of water or other liquid, or more if the label directs. That is a full cup. Stir briskly and drink promptly before the mixture becomes too thick. If it has thickened, add more liquid and stir. Never swallow dry powder. Too little fluid can let it swell in the throat or swallowing tube and cause choking.

Avoid psyllium if you have trouble swallowing unless your care team has assessed you and given specific guidance. Ask first if you have a known bowel blockage or a fluid restriction. Seek immediate help if you develop trouble breathing or swallowing, chest pain, or vomiting after taking it. Mild gas as you increase fiber is a different issue from food or liquid feeling stuck.

Fit it around the medicines you already take

Psyllium can change how some medicines are absorbed. Many labels direct you to separate it from medicines taken by mouth by at least two hours. Some medicines need a longer interval. Ask a pharmacist to review your actual list, including thyroid medicine and supplements, and tell you where the fiber fits. Keep prescribed medicines on their directed schedule.

For example, someone who takes several tablets at breakfast might find lunch a better time for their first fiber serving once the pharmacist checks the timing. Put the label and a full-size glass where you intend to take it. If workdays make a lunchtime drink difficult, mention that when you ask about a schedule. A plan needs to work on busy days too.

![Before your first psyllium drink. Read grams of psyllium per serving. Use at least 8 fl oz liquid per powder dose. Stir and drink promptly. Never swallow dry. Ask about spacing from medicines.](/learn/15-taking-psyllium-for-ldl-dose-water-and-timing.svg)

Track comfort along with grams

For a few days, write “one labeled serving at lunch, full glass of water, felt comfortable,” or note any bloating. If discomfort persists or worsens, ask for advice before increasing the amount. Missing a serving does not call for doubling the next one. Use the next dose allowed by your plan and label.

At your next planned cholesterol test, bring the average amount you actually used. A result after one daily serving answers a different question from a result after three. You and your clinician can decide whether the benefit, cost, comfort, and effort make this a habit you want to keep.

Related challenge: 1. Stir In Psyllium.

Keep taking prescribed medicines. Do not stop or change them.$n15body$,
  $n15key$Count grams of psyllium per labeled serving.$n15key$,
  $n15bottom$Three details on a fiber label can help you choose a serving that fits safely into your day.$n15bottom$,
  4,
  jsonb_build_array(
    jsonb_build_object('label', $n15sl0$Jovanovski and colleagues. Review of randomized psyllium trials and LDL (2018). PMID 30239559$n15sl0$, 'url', $n15su0$https://pubmed.ncbi.nlm.nih.gov/30239559/$n15su0$),
    jsonb_build_object('label', $n15sl1$MedlinePlus. Psyllium instructions and safety information$n15sl1$, 'url', $n15su1$https://medlineplus.gov/druginfo/meds/a601104.html$n15su1$),
    jsonb_build_object('label', $n15sl2$DailyMed. U.S. psyllium powder label, mixing directions, and warnings$n15sl2$, 'url', $n15su2$https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=12d030b0-df97-4dd6-88ba-e9fe863c95ea$n15su2$)
  ),
  'start_mission',
  'psyllium-10g-a-day',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = 'taking-psyllium-for-ldl-dose-water-and-timing'
);

update public.articles
set
  title = $n15titleb$Taking psyllium for LDL: dose, water, and timing$n15titleb$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'cholesterol'),
  body = $n15bodyb$Count grams of psyllium per labeled serving.

Mix each powder dose with at least a full cup of liquid and drink promptly.

Check medicine spacing with a pharmacist and avoid dry powder.

Find the active ingredient before choosing a scoop

Psyllium is a fiber made from the husk of a seed. Mix it with water and it thickens. That gel helps explain why it can affect both stool and LDL cholesterol, the cholesterol carried in low-density lipoprotein particles. If you are choosing a product for the cholesterol challenge, look for psyllium husk on the label and check how much one labeled serving provides.

A scoop of flavored powder can weigh more than the psyllium inside it because the scoop contains other ingredients. A teaspoon of one finely ground powder may hold a different weight than a teaspoon of coarse husk. Some “fiber gummies” contain an entirely different fiber. Write down the product, serving size, and grams of psyllium per serving. Use the supplied measure or labeled amount instead of borrowing a dose from another brand.

Put the trial dose in perspective

A review of randomized trials found that a typical study dose of about 10 grams of psyllium a day lowered LDL by about 13 mg/dL on average compared with control. Trials tested regular intake over weeks. That number describes a group difference. Your starting LDL, usual diet, medicine, ability to tolerate the fiber, and actual intake may all affect what you see.

Look at how the daily amount is divided. If one labeled serving supplies 3.4 grams of psyllium, three such servings add up to 10.2 grams. The math does not mean everyone should jump to three servings on the first day. Follow your product's directions and start gradually. A smaller amount you tolerate is a better starting point for a conversation than a larger one that makes you feel unwell.

Give every dose enough liquid

For powder taken as a drink, mix each dose with at least 8 fluid ounces of water or other liquid, or more if the label directs. That is a full cup. Stir briskly and drink promptly before the mixture becomes too thick. If it has thickened, add more liquid and stir. Never swallow dry powder. Too little fluid can let it swell in the throat or swallowing tube and cause choking.

Avoid psyllium if you have trouble swallowing unless your care team has assessed you and given specific guidance. Ask first if you have a known bowel blockage or a fluid restriction. Seek immediate help if you develop trouble breathing or swallowing, chest pain, or vomiting after taking it. Mild gas as you increase fiber is a different issue from food or liquid feeling stuck.

Fit it around the medicines you already take

Psyllium can change how some medicines are absorbed. Many labels direct you to separate it from medicines taken by mouth by at least two hours. Some medicines need a longer interval. Ask a pharmacist to review your actual list, including thyroid medicine and supplements, and tell you where the fiber fits. Keep prescribed medicines on their directed schedule.

For example, someone who takes several tablets at breakfast might find lunch a better time for their first fiber serving once the pharmacist checks the timing. Put the label and a full-size glass where you intend to take it. If workdays make a lunchtime drink difficult, mention that when you ask about a schedule. A plan needs to work on busy days too.

![Before your first psyllium drink. Read grams of psyllium per serving. Use at least 8 fl oz liquid per powder dose. Stir and drink promptly. Never swallow dry. Ask about spacing from medicines.](/learn/15-taking-psyllium-for-ldl-dose-water-and-timing.svg)

Track comfort along with grams

For a few days, write “one labeled serving at lunch, full glass of water, felt comfortable,” or note any bloating. If discomfort persists or worsens, ask for advice before increasing the amount. Missing a serving does not call for doubling the next one. Use the next dose allowed by your plan and label.

At your next planned cholesterol test, bring the average amount you actually used. A result after one daily serving answers a different question from a result after three. You and your clinician can decide whether the benefit, cost, comfort, and effort make this a habit you want to keep.

Related challenge: 1. Stir In Psyllium.

Keep taking prescribed medicines. Do not stop or change them.$n15bodyb$,
  key_number = $n15keyb$Count grams of psyllium per labeled serving.$n15keyb$,
  bottom_line = $n15bottomb$Three details on a fiber label can help you choose a serving that fits safely into your day.$n15bottomb$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $n15sbl0$Jovanovski and colleagues. Review of randomized psyllium trials and LDL (2018). PMID 30239559$n15sbl0$, 'url', $n15sbu0$https://pubmed.ncbi.nlm.nih.gov/30239559/$n15sbu0$),
    jsonb_build_object('label', $n15sbl1$MedlinePlus. Psyllium instructions and safety information$n15sbl1$, 'url', $n15sbu1$https://medlineplus.gov/druginfo/meds/a601104.html$n15sbu1$),
    jsonb_build_object('label', $n15sbl2$DailyMed. U.S. psyllium powder label, mixing directions, and warnings$n15sbl2$, 'url', $n15sbu2$https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=12d030b0-df97-4dd6-88ba-e9fe863c95ea$n15sbu2$)
  ),
  action_type = 'start_mission',
  action_target = 'psyllium-10g-a-day',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'taking-psyllium-for-ldl-dose-water-and-timing'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');

-- 16. Do your oats have enough beta-glucan?
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  'do-your-oats-have-enough-beta-glucan',
  $n16title$Do your oats have enough beta-glucan?$n16title$,
  'mission_guide'::public.article_section,
  (select id from public.conditions where slug = 'cholesterol'),
  $n16body$The trial target was at least 3 grams a day of oat beta-glucan.

Total dietary fiber and oat beta-glucan are different amounts.

Use dry serving sizes consistently when logging oats.

The part of oats that researchers measure

Oats contain a soluble fiber called beta-glucan. Soluble means it mixes with water. Oat beta-glucan can form a thick gel in the gut that affects how the body handles bile acids, which are made from cholesterol. Over time, eating enough of it can lower LDL, the cholesterol carried in low-density lipoprotein particles. Oats also supply other nutrients. The trial dose refers to the beta-glucan inside the oats.

In a review of randomized trials, at least 3 grams a day of oat beta-glucan lowered LDL by about 0.25 mmol/L, or about 10 mg/dL, on average compared with control. Different trials used different foods. You cannot assume every bowl of cereal supplies the amount studied just because the box shows oats or a heart on the front.

Read the label in the right order

First check what one serving actually is. Is the weight for dry oats or for prepared cereal? Water changes the weight and volume of the bowl without adding fiber. A batch divided into three equal bowls still contains only the oats you originally put in the pot. Then find the dietary fiber line. That gives total fiber, which can include more than beta-glucan. The most helpful products for precise tracking give the amount of oat beta-glucan or oat soluble fiber in a separate statement.

For practice, imagine a label explicitly says one dry serving supplies 1.5 grams of oat beta-glucan. Two such servings across the day would supply 3 grams. A different product that lists 3 grams of total fiber and says nothing about beta-glucan has not given you the same information. If the amount is unclear, use the manufacturer's details when available or record the oats you ate without guessing the exact beta-glucan dose.

![Read an oat label in three steps. Find the dry serving size. Look for oat beta-glucan. Example: 1.5 g per serving. Two example servings supply 3 g.](/learn/16-do-your-oats-have-enough-beta-glucan.svg)

Pick an oat meal you like enough to repeat

Old-fashioned rolled oats can become hot cereal or sit in the refrigerator overnight with milk or a suitable alternative. Steel-cut oats take longer to cook and can be made in a batch. Plain quick oats are a convenient choice for a workday. When comparing packets, read serving sizes and added sugars. A sugary packet still contains oats, but it may give you a different portion than you pictured.

Breakfast is only one option. A spoonful of oat bran can thicken soup, or you can make a savory bowl with oats, mushrooms, and an egg. If one large bowl leaves you too full, divide the food between meals. Additions can support another goal, such as fruit for a DASH-style meal. If your aim is to see what oats changed, keep the rest of breakfast reasonably familiar.

Choose for comfort and medical needs

Increase fiber gradually if you usually eat very little. Some people feel full or gassy after a sudden change. Try a smaller portion at first, notice how it feels, and build toward the amount that fits. A challenge can be adjusted around your needs. It is fine to record “half serving today” and learn from it.

Oats can come into contact with wheat or barley during growing or processing. If you have celiac disease, an immune reaction to gluten that harms the small intestine, choose oats labeled gluten-free and discuss introducing them with your care team. If you have a diagnosed oat allergy, choose another LDL challenge. Oat drinks and oat-flavored snacks vary in how much oat material and fiber they contain, so check their labels before counting them toward the studied dose.

Give the bowl a fair trial

Choose one bowl or measuring cup and note the usual dry serving once. A record such as “40 grams dry rolled oats, five breakfasts this week” is useful even if the box gives no exact beta-glucan amount. Compare your LDL at the next time your clinician recommends testing. You may learn that the most important change was finding a breakfast you can prepare in three minutes and still look forward to eating.

Related challenges: 6. Oats for Lower LDL, 1. Stir In Psyllium, and 12. Try the Portfolio Diet.

Keep taking prescribed medicines. Do not stop or change them.$n16body$,
  $n16key$The trial target was at least 3 grams a day of oat beta-glucan.$n16key$,
  $n16bottom$The number to look for on an oat label is the amount of a particular fiber.$n16bottom$,
  4,
  jsonb_build_array(
    jsonb_build_object('label', $n16sl0$Whitehead and colleagues. Review of oat beta-glucan trials and cholesterol (2014). PMID 25411276$n16sl0$, 'url', $n16su0$https://pubmed.ncbi.nlm.nih.gov/25411276/$n16su0$),
    jsonb_build_object('label', $n16sl1$Rubio-Tapia and colleagues. American College of Gastroenterology celiac disease guideline (2023). PMID 36602836$n16sl1$, 'url', $n16su1$https://pubmed.ncbi.nlm.nih.gov/36602836/$n16su1$)
  ),
  'start_mission',
  'oats-every-morning',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = 'do-your-oats-have-enough-beta-glucan'
);

update public.articles
set
  title = $n16titleb$Do your oats have enough beta-glucan?$n16titleb$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'cholesterol'),
  body = $n16bodyb$The trial target was at least 3 grams a day of oat beta-glucan.

Total dietary fiber and oat beta-glucan are different amounts.

Use dry serving sizes consistently when logging oats.

The part of oats that researchers measure

Oats contain a soluble fiber called beta-glucan. Soluble means it mixes with water. Oat beta-glucan can form a thick gel in the gut that affects how the body handles bile acids, which are made from cholesterol. Over time, eating enough of it can lower LDL, the cholesterol carried in low-density lipoprotein particles. Oats also supply other nutrients. The trial dose refers to the beta-glucan inside the oats.

In a review of randomized trials, at least 3 grams a day of oat beta-glucan lowered LDL by about 0.25 mmol/L, or about 10 mg/dL, on average compared with control. Different trials used different foods. You cannot assume every bowl of cereal supplies the amount studied just because the box shows oats or a heart on the front.

Read the label in the right order

First check what one serving actually is. Is the weight for dry oats or for prepared cereal? Water changes the weight and volume of the bowl without adding fiber. A batch divided into three equal bowls still contains only the oats you originally put in the pot. Then find the dietary fiber line. That gives total fiber, which can include more than beta-glucan. The most helpful products for precise tracking give the amount of oat beta-glucan or oat soluble fiber in a separate statement.

For practice, imagine a label explicitly says one dry serving supplies 1.5 grams of oat beta-glucan. Two such servings across the day would supply 3 grams. A different product that lists 3 grams of total fiber and says nothing about beta-glucan has not given you the same information. If the amount is unclear, use the manufacturer's details when available or record the oats you ate without guessing the exact beta-glucan dose.

![Read an oat label in three steps. Find the dry serving size. Look for oat beta-glucan. Example: 1.5 g per serving. Two example servings supply 3 g.](/learn/16-do-your-oats-have-enough-beta-glucan.svg)

Pick an oat meal you like enough to repeat

Old-fashioned rolled oats can become hot cereal or sit in the refrigerator overnight with milk or a suitable alternative. Steel-cut oats take longer to cook and can be made in a batch. Plain quick oats are a convenient choice for a workday. When comparing packets, read serving sizes and added sugars. A sugary packet still contains oats, but it may give you a different portion than you pictured.

Breakfast is only one option. A spoonful of oat bran can thicken soup, or you can make a savory bowl with oats, mushrooms, and an egg. If one large bowl leaves you too full, divide the food between meals. Additions can support another goal, such as fruit for a DASH-style meal. If your aim is to see what oats changed, keep the rest of breakfast reasonably familiar.

Choose for comfort and medical needs

Increase fiber gradually if you usually eat very little. Some people feel full or gassy after a sudden change. Try a smaller portion at first, notice how it feels, and build toward the amount that fits. A challenge can be adjusted around your needs. It is fine to record “half serving today” and learn from it.

Oats can come into contact with wheat or barley during growing or processing. If you have celiac disease, an immune reaction to gluten that harms the small intestine, choose oats labeled gluten-free and discuss introducing them with your care team. If you have a diagnosed oat allergy, choose another LDL challenge. Oat drinks and oat-flavored snacks vary in how much oat material and fiber they contain, so check their labels before counting them toward the studied dose.

Give the bowl a fair trial

Choose one bowl or measuring cup and note the usual dry serving once. A record such as “40 grams dry rolled oats, five breakfasts this week” is useful even if the box gives no exact beta-glucan amount. Compare your LDL at the next time your clinician recommends testing. You may learn that the most important change was finding a breakfast you can prepare in three minutes and still look forward to eating.

Related challenges: 6. Oats for Lower LDL, 1. Stir In Psyllium, and 12. Try the Portfolio Diet.

Keep taking prescribed medicines. Do not stop or change them.$n16bodyb$,
  key_number = $n16keyb$The trial target was at least 3 grams a day of oat beta-glucan.$n16keyb$,
  bottom_line = $n16bottomb$The number to look for on an oat label is the amount of a particular fiber.$n16bottomb$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $n16sbl0$Whitehead and colleagues. Review of oat beta-glucan trials and cholesterol (2014). PMID 25411276$n16sbl0$, 'url', $n16sbu0$https://pubmed.ncbi.nlm.nih.gov/25411276/$n16sbu0$),
    jsonb_build_object('label', $n16sbl1$Rubio-Tapia and colleagues. American College of Gastroenterology celiac disease guideline (2023). PMID 36602836$n16sbl1$, 'url', $n16sbu1$https://pubmed.ncbi.nlm.nih.gov/36602836/$n16sbu1$)
  ),
  action_type = 'start_mission',
  action_target = 'oats-every-morning',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'do-your-oats-have-enough-beta-glucan'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');

-- 17. A scoop of beans for LDL, without rushing your gut
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  'a-scoop-of-beans-for-ldl-without-rushing-your-gut',
  $n17title$A scoop of beans for LDL, without rushing your gut$n17title$,
  'mission_guide'::public.article_section,
  (select id from public.conditions where slug = 'cholesterol'),
  $n17body$Beans, lentils, chickpeas, and split peas are all pulses.

About 130 grams cooked was a typical amount in trials.

Start smaller if needed and record the food the beans replaced.

Meet the foods in the study

Beans, chickpeas, lentils, and dried split peas belong to a group called pulses. They supply fiber and plant protein in the same bite. In everyday recipes, they can stand in for some meat, rice, or another part of a dish. Green beans are vegetables too, but a handful of green beans is different from the cooked dried beans used in cholesterol trials.

Researchers who combined randomized trials found a modest drop in LDL cholesterol when people ate whole pulses. LDL is the cholesterol carried by low-density lipoproteins in the blood. In a widely cited review, a typical intake was about 130 grams of cooked pulses a day, and LDL fell by about 0.17 mmol/L, or 7 mg/dL, compared with the control diets. A newer review found an average difference of about 5 mg/dL with a similar cooked portion. Both the pulse and what it replaces can vary from meal to meal.

Start with the cooked amount

A trial portion expressed in grams of cooked beans includes the water absorbed during cooking. The same weight of dry beans makes much more food. For the Collective Proof challenge, think of about two-thirds of a cup cooked as a rough guide, depending on the bean and how the cup is filled. If you want to learn the size, weigh one drained serving once, then use the same spoon or small bowl.

If beans are new to you, a few spoonfuls may be a more comfortable first step. Try a quarter cup in a familiar meal and see how it feels. Cooked red lentils almost disappear into tomato sauce. Chickpeas keep their shape in a salad. Black beans mix easily into a burrito bowl. Picking a texture you enjoy makes the next serving easier to face.

Make room for beans on the plate

Start with what you usually cook. For a pot of chili, replace part of the meat with beans and keep the spices and toppings your family likes. For lunch, fold lentils into leftover rice and roasted vegetables. If a sandwich is your usual choice, a white bean spread with lemon and herbs gives you another filling. A small garnish has value, but record the portion you actually ate.

Canned beans are a practical shortcut. Compare sodium for the same serving size, look for a no-salt-added option when available, and drain and rinse plain canned beans. If you use dry beans, follow the package's soaking and cooking instructions until they are fully cooked. Taking the canned route on a busy day still counts. Both routes can produce the cooked food the challenge is built around.

![Make a bean portion work for you. Start with a few spoonfuls if needed. Measure cooked, drained beans. Try lentils in sauce or beans in rice. Build toward your tolerated serving.](/learn/17-a-scoop-of-beans-for-ldl-without-rushing-your-gut.svg)

If beans make you gassy

Some carbohydrates in beans reach the large intestine, where gut bacteria break them down and produce gas. People vary in how much they notice it. Feeding studies found that some people reported extra gas at first and that symptoms often eased over time. Others felt little difference from the start. A big bowl on day one is a poor test of how you might handle a smaller portion.

Try one variety at a time and increase gradually as tolerated. If you follow a prescribed diet for bowel symptoms or kidney disease, ask your dietitian which variety and portion fit. Severe pain or persistent symptoms deserve attention. You do not have to push through them to complete a food challenge.

Track both the scoop and the swap

A note like “half cup lentils in place of half the ground beef at dinner” is more useful than “ate healthy.” It tells you the portion, the food it replaced, and where it fit. At the end of a week, look for the dish you would happily make again. That recipe can become the easiest route to repeating the behavior while you wait for your next planned cholesterol test.

Related challenges: 8. Add a Scoop of Beans, 12. Try the Portfolio Diet, and 2. Build a DASH Plate.

Keep taking prescribed medicines. Do not stop or change them.$n17body$,
  $n17key$About 130 grams cooked was a typical amount in trials.$n17key$,
  $n17bottom$Pick a portion and a recipe that make beans easier to eat again tomorrow.$n17bottom$,
  4,
  jsonb_build_array(
    jsonb_build_object('label', $n17sl0$Ha and colleagues. Review of randomized pulse-feeding trials (2014). PMID 24710915$n17sl0$, 'url', $n17su0$https://pubmed.ncbi.nlm.nih.gov/24710915/$n17su0$),
    jsonb_build_object('label', $n17sl1$Back and colleagues. Updated review of whole pulses and blood lipids (2026). PMID 42132198$n17sl1$, 'url', $n17su1$https://pubmed.ncbi.nlm.nih.gov/42132198/$n17su1$),
    jsonb_build_object('label', $n17sl2$Winham and Hutchins. Gas symptoms in three bean-feeding studies (2011). PMID 22104320$n17sl2$, 'url', $n17su2$https://pubmed.ncbi.nlm.nih.gov/22104320/$n17su2$)
  ),
  'start_mission',
  'add-a-scoop-of-beans',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = 'a-scoop-of-beans-for-ldl-without-rushing-your-gut'
);

update public.articles
set
  title = $n17titleb$A scoop of beans for LDL, without rushing your gut$n17titleb$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'cholesterol'),
  body = $n17bodyb$Beans, lentils, chickpeas, and split peas are all pulses.

About 130 grams cooked was a typical amount in trials.

Start smaller if needed and record the food the beans replaced.

Meet the foods in the study

Beans, chickpeas, lentils, and dried split peas belong to a group called pulses. They supply fiber and plant protein in the same bite. In everyday recipes, they can stand in for some meat, rice, or another part of a dish. Green beans are vegetables too, but a handful of green beans is different from the cooked dried beans used in cholesterol trials.

Researchers who combined randomized trials found a modest drop in LDL cholesterol when people ate whole pulses. LDL is the cholesterol carried by low-density lipoproteins in the blood. In a widely cited review, a typical intake was about 130 grams of cooked pulses a day, and LDL fell by about 0.17 mmol/L, or 7 mg/dL, compared with the control diets. A newer review found an average difference of about 5 mg/dL with a similar cooked portion. Both the pulse and what it replaces can vary from meal to meal.

Start with the cooked amount

A trial portion expressed in grams of cooked beans includes the water absorbed during cooking. The same weight of dry beans makes much more food. For the Collective Proof challenge, think of about two-thirds of a cup cooked as a rough guide, depending on the bean and how the cup is filled. If you want to learn the size, weigh one drained serving once, then use the same spoon or small bowl.

If beans are new to you, a few spoonfuls may be a more comfortable first step. Try a quarter cup in a familiar meal and see how it feels. Cooked red lentils almost disappear into tomato sauce. Chickpeas keep their shape in a salad. Black beans mix easily into a burrito bowl. Picking a texture you enjoy makes the next serving easier to face.

Make room for beans on the plate

Start with what you usually cook. For a pot of chili, replace part of the meat with beans and keep the spices and toppings your family likes. For lunch, fold lentils into leftover rice and roasted vegetables. If a sandwich is your usual choice, a white bean spread with lemon and herbs gives you another filling. A small garnish has value, but record the portion you actually ate.

Canned beans are a practical shortcut. Compare sodium for the same serving size, look for a no-salt-added option when available, and drain and rinse plain canned beans. If you use dry beans, follow the package's soaking and cooking instructions until they are fully cooked. Taking the canned route on a busy day still counts. Both routes can produce the cooked food the challenge is built around.

![Make a bean portion work for you. Start with a few spoonfuls if needed. Measure cooked, drained beans. Try lentils in sauce or beans in rice. Build toward your tolerated serving.](/learn/17-a-scoop-of-beans-for-ldl-without-rushing-your-gut.svg)

If beans make you gassy

Some carbohydrates in beans reach the large intestine, where gut bacteria break them down and produce gas. People vary in how much they notice it. Feeding studies found that some people reported extra gas at first and that symptoms often eased over time. Others felt little difference from the start. A big bowl on day one is a poor test of how you might handle a smaller portion.

Try one variety at a time and increase gradually as tolerated. If you follow a prescribed diet for bowel symptoms or kidney disease, ask your dietitian which variety and portion fit. Severe pain or persistent symptoms deserve attention. You do not have to push through them to complete a food challenge.

Track both the scoop and the swap

A note like “half cup lentils in place of half the ground beef at dinner” is more useful than “ate healthy.” It tells you the portion, the food it replaced, and where it fit. At the end of a week, look for the dish you would happily make again. That recipe can become the easiest route to repeating the behavior while you wait for your next planned cholesterol test.

Related challenges: 8. Add a Scoop of Beans, 12. Try the Portfolio Diet, and 2. Build a DASH Plate.

Keep taking prescribed medicines. Do not stop or change them.$n17bodyb$,
  key_number = $n17keyb$About 130 grams cooked was a typical amount in trials.$n17keyb$,
  bottom_line = $n17bottomb$Pick a portion and a recipe that make beans easier to eat again tomorrow.$n17bottomb$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $n17sbl0$Ha and colleagues. Review of randomized pulse-feeding trials (2014). PMID 24710915$n17sbl0$, 'url', $n17sbu0$https://pubmed.ncbi.nlm.nih.gov/24710915/$n17sbu0$),
    jsonb_build_object('label', $n17sbl1$Back and colleagues. Updated review of whole pulses and blood lipids (2026). PMID 42132198$n17sbl1$, 'url', $n17sbu1$https://pubmed.ncbi.nlm.nih.gov/42132198/$n17sbu1$),
    jsonb_build_object('label', $n17sbl2$Winham and Hutchins. Gas symptoms in three bean-feeding studies (2011). PMID 22104320$n17sbl2$, 'url', $n17sbu2$https://pubmed.ncbi.nlm.nih.gov/22104320/$n17sbu2$)
  ),
  action_type = 'start_mission',
  action_target = 'add-a-scoop-of-beans',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'a-scoop-of-beans-for-ldl-without-rushing-your-gut'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');

-- 18. Lowering saturated fat: what takes its place?
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  'lowering-saturated-fat-what-takes-its-place',
  $n18title$Lowering saturated fat: what takes its place?$n18title$,
  'mission_guide'::public.article_section,
  (select id from public.conditions where slug = 'cholesterol'),
  $n18body$Replacing saturated fat with unsaturated fat can lower LDL.

Choose a food you use several times a week.

Compare saturated fat per amount you actually eat.

The other half of the food choice

If you eat less of one food, something else often takes its place. That detail matters for cholesterol. Replacing butter on toast with a little olive oil changes the kinds of fat you eat. Replacing the entire breakfast with a sugary pastry changes fat, starch, and sugar in a different way. Both could be described as “I stopped buttering my toast,” yet they are different experiments.

Saturated and unsaturated fats are families of fats with different structures. Butter, ghee, cream, fatty meats, and coconut oil are common sources of saturated fat. Olive oil, canola oil, many nuts, and seeds provide mostly unsaturated fats. Foods usually contain a mix. You can work with familiar meals without having to memorize the chemical names.

What researchers can test

In controlled feeding studies, researchers can give people different fats while keeping the rest of a meal plan similar. A review comparing several oils and solid fats found that a number of vegetable oils lowered LDL cholesterol compared with butter. LDL is the cholesterol carried by particles that can get trapped in artery walls. The American Heart Association emphasizes replacing saturated fat with unsaturated fat, especially polyunsaturated fat, in a heart-healthy eating pattern.

Some studies measure lab values after several weeks. Others follow people longer for health events such as heart attacks. A short trial that measured LDL cannot tell you how many heart attacks were prevented by a single type of oil. It can tell you which direction LDL moved under the conditions tested. That is a reasonable basis for choosing an everyday cooking fat.

Put the swap where it will happen

Start with a dish you make at least a few times a week. Maybe it is scrambled eggs cooked in butter, vegetables finished with butter, or a sandwich spread thickly with a creamy topping. Choose one change. For eggs, measure a little olive or canola oil into the pan. For vegetables, use olive oil and lemon. For the sandwich, try a bean spread or sliced avocado if those fit the taste you want.

Do you need to give up the butter in a family birthday cake? That is a separate choice. If most of your butter goes into a frying pan five mornings a week, changing the pan may affect your usual intake more than reworking one annual recipe. Which change repeats is often clearer when you look at a whole week.

![Describe both sides of the swap. Butter in the pan → olive oil Creamy spread → white bean spread Nutrition label → grams per usual serving Log what changed and how often.](/learn/18-lowering-saturated-fat-what-takes-its-place.svg)

Read a label that seems to promise more

The front of a snack may say “made with plants” or “cholesterol free.” A plant-based product can still contain plenty of saturated fat from coconut or palm oil. Turn to the Nutrition Facts panel, match the serving size to what you actually eat, and compare grams of saturated fat. “Cholesterol free” describes the food's dietary cholesterol. It does not promise a lowering of LDL in your bloodstream.

In a practice comparison, one topping has 6 grams of saturated fat per tablespoon and another has 1 gram. If you use one tablespoon of either, the difference is 5 grams in that meal. If you use twice as much of the second product, redo the math. You are learning what changed in your food. There is no reliable formula to convert those 5 grams into an exact change in your own LDL.

Choose a result you can report honestly

Save the name of the food you replaced, the new food, and how often you made the switch. If the oil went onto the finished meal but you still used your usual butter to cook it, record that as an addition. When your next cholesterol result comes in, your clinician can interpret the lab change alongside other changes in medicines or meals. You will also know which recipe now tastes right with the new fat.

Related challenges: 9. Swap Butter for Olive Oil, 8. Add a Scoop of Beans, and 12. Try the Portfolio Diet.

Keep taking prescribed medicines. Do not stop or change them.$n18body$,
  $n18key$Replacing saturated fat with unsaturated fat can lower LDL.$n18key$,
  $n18bottom$The answer changes when butter is replaced with olive oil, a bean spread, or a different breakfast.$n18bottom$,
  4,
  jsonb_build_array(
    jsonb_build_object('label', $n18sl0$Sacks and colleagues. American Heart Association advisory on dietary fats (2017). PMID 28620111$n18sl0$, 'url', $n18su0$https://pubmed.ncbi.nlm.nih.gov/28620111/$n18su0$),
    jsonb_build_object('label', $n18sl1$Schwingshackl and colleagues. Review comparing oils and solid fats on blood lipids (2018). PMID 30006369$n18sl1$, 'url', $n18su1$https://pubmed.ncbi.nlm.nih.gov/30006369/$n18su1$),
    jsonb_build_object('label', $n18sl2$Lichtenstein and colleagues. American Heart Association dietary guidance (2021). PMID 34724806$n18sl2$, 'url', $n18su2$https://pubmed.ncbi.nlm.nih.gov/34724806/$n18su2$)
  ),
  'start_mission',
  'olive-oil-for-butter',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = 'lowering-saturated-fat-what-takes-its-place'
);

update public.articles
set
  title = $n18titleb$Lowering saturated fat: what takes its place?$n18titleb$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'cholesterol'),
  body = $n18bodyb$Replacing saturated fat with unsaturated fat can lower LDL.

Choose a food you use several times a week.

Compare saturated fat per amount you actually eat.

The other half of the food choice

If you eat less of one food, something else often takes its place. That detail matters for cholesterol. Replacing butter on toast with a little olive oil changes the kinds of fat you eat. Replacing the entire breakfast with a sugary pastry changes fat, starch, and sugar in a different way. Both could be described as “I stopped buttering my toast,” yet they are different experiments.

Saturated and unsaturated fats are families of fats with different structures. Butter, ghee, cream, fatty meats, and coconut oil are common sources of saturated fat. Olive oil, canola oil, many nuts, and seeds provide mostly unsaturated fats. Foods usually contain a mix. You can work with familiar meals without having to memorize the chemical names.

What researchers can test

In controlled feeding studies, researchers can give people different fats while keeping the rest of a meal plan similar. A review comparing several oils and solid fats found that a number of vegetable oils lowered LDL cholesterol compared with butter. LDL is the cholesterol carried by particles that can get trapped in artery walls. The American Heart Association emphasizes replacing saturated fat with unsaturated fat, especially polyunsaturated fat, in a heart-healthy eating pattern.

Some studies measure lab values after several weeks. Others follow people longer for health events such as heart attacks. A short trial that measured LDL cannot tell you how many heart attacks were prevented by a single type of oil. It can tell you which direction LDL moved under the conditions tested. That is a reasonable basis for choosing an everyday cooking fat.

Put the swap where it will happen

Start with a dish you make at least a few times a week. Maybe it is scrambled eggs cooked in butter, vegetables finished with butter, or a sandwich spread thickly with a creamy topping. Choose one change. For eggs, measure a little olive or canola oil into the pan. For vegetables, use olive oil and lemon. For the sandwich, try a bean spread or sliced avocado if those fit the taste you want.

Do you need to give up the butter in a family birthday cake? That is a separate choice. If most of your butter goes into a frying pan five mornings a week, changing the pan may affect your usual intake more than reworking one annual recipe. Which change repeats is often clearer when you look at a whole week.

![Describe both sides of the swap. Butter in the pan → olive oil Creamy spread → white bean spread Nutrition label → grams per usual serving Log what changed and how often.](/learn/18-lowering-saturated-fat-what-takes-its-place.svg)

Read a label that seems to promise more

The front of a snack may say “made with plants” or “cholesterol free.” A plant-based product can still contain plenty of saturated fat from coconut or palm oil. Turn to the Nutrition Facts panel, match the serving size to what you actually eat, and compare grams of saturated fat. “Cholesterol free” describes the food's dietary cholesterol. It does not promise a lowering of LDL in your bloodstream.

In a practice comparison, one topping has 6 grams of saturated fat per tablespoon and another has 1 gram. If you use one tablespoon of either, the difference is 5 grams in that meal. If you use twice as much of the second product, redo the math. You are learning what changed in your food. There is no reliable formula to convert those 5 grams into an exact change in your own LDL.

Choose a result you can report honestly

Save the name of the food you replaced, the new food, and how often you made the switch. If the oil went onto the finished meal but you still used your usual butter to cook it, record that as an addition. When your next cholesterol result comes in, your clinician can interpret the lab change alongside other changes in medicines or meals. You will also know which recipe now tastes right with the new fat.

Related challenges: 9. Swap Butter for Olive Oil, 8. Add a Scoop of Beans, and 12. Try the Portfolio Diet.

Keep taking prescribed medicines. Do not stop or change them.$n18bodyb$,
  key_number = $n18keyb$Replacing saturated fat with unsaturated fat can lower LDL.$n18keyb$,
  bottom_line = $n18bottomb$The answer changes when butter is replaced with olive oil, a bean spread, or a different breakfast.$n18bottomb$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $n18sbl0$Sacks and colleagues. American Heart Association advisory on dietary fats (2017). PMID 28620111$n18sbl0$, 'url', $n18sbu0$https://pubmed.ncbi.nlm.nih.gov/28620111/$n18sbu0$),
    jsonb_build_object('label', $n18sbl1$Schwingshackl and colleagues. Review comparing oils and solid fats on blood lipids (2018). PMID 30006369$n18sbl1$, 'url', $n18sbu1$https://pubmed.ncbi.nlm.nih.gov/30006369/$n18sbu1$),
    jsonb_build_object('label', $n18sbl2$Lichtenstein and colleagues. American Heart Association dietary guidance (2021). PMID 34724806$n18sbl2$, 'url', $n18sbu2$https://pubmed.ncbi.nlm.nih.gov/34724806/$n18sbu2$)
  ),
  action_type = 'start_mission',
  action_target = 'olive-oil-for-butter',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'lowering-saturated-fat-what-takes-its-place'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');

-- 19. Olive, canola, or coconut: pick a cooking fat for the job
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  'olive-canola-or-coconut-pick-a-cooking-fat-for-the-job',
  $n19title$Olive, canola, or coconut: pick a cooking fat for the job$n19title$,
  'mission_guide'::public.article_section,
  (select id from public.conditions where slug = 'cholesterol'),
  $n19body$Olive and canola oils supply mostly unsaturated fat.

Coconut oil contains more saturated fat and can raise LDL compared with non-tropical vegetable oils.

The studied comparison replaces one cooking fat with another.

Choose an oil by the job it needs to do

You are standing in front of olive, canola, sunflower, avocado, and coconut oils. Before choosing a bottle, think about your kitchen. Do you want a flavor for dressing tomatoes, a mild oil for a skillet, or something to replace butter on vegetables? The most useful bottle is one that fits a dish you make often and displaces a fat you were hoping to change.

Olive and canola oils both supply mainly unsaturated fat. Extra-virgin olive oil has a distinct flavor that many people enjoy on finished food. A mild olive oil or canola oil may blend more easily into a dish where you want the spices to stand out. Price, taste, and the size you will use all matter. A small bottle you finish may work better than an expensive one that sits by the stove.

Why a plant label is only a starting point

Coconut oil comes from a plant, yet it contains a high proportion of saturated fat. In a review of clinical trials, coconut oil raised LDL compared with non-tropical vegetable oils on average. LDL is the cholesterol carried in low-density lipoproteins. A product described as natural, virgin, or plant-based can still differ greatly from olive or canola oil in the type of fat it supplies.

Read the saturated fat line per tablespoon when you compare oils. Also look at blends. A spread labeled “with olive oil” might contain a mixture of oils and dairy fat. A plant-based butter can rely on coconut oil to stay firm. Read the number on the product you plan to buy. A photograph of olives on the lid tells you little about how much saturated fat will be on your toast.

Put the comparison in the pan

In a small randomized crossover study, participants included butter and olive oil during separate five-week periods. LDL was higher after the butter period. In a crossover study, the same people try each condition, which can make the comparison more informative. The result supports replacing butter with olive oil. It does not show that adding oil to an unchanged meal will have the same effect.

Imagine you roast carrots twice a week. Usually you toss them in melted butter. This time use enough olive oil to lightly coat them, and keep the seasonings you already like. Try a squeeze of orange, cumin, or black pepper if you miss some of the flavor. The next time you make the dish, you can repeat the same swap without having to weigh every carrot.

![Choose oil for one familiar dish. Tomato salad: try a flavorful olive oil. Skillet: try olive or canola oil. Spreads: compare saturated fat per serving. Track which fat the oil replaced.](/learn/19-olive-canola-or-coconut-pick-a-cooking-fat-for-the-job.svg)

Know where a straight swap may need a recipe

A skillet or dressing is an easy place to start because the job of the fat is fairly simple. In baking, solid butter can also give a cookie its shape or trap air in cake batter. Pouring the same volume of liquid oil into every baked recipe can change the texture. If baking is where you use most butter, choose one recipe designed for oil and test it as written.

Restaurant food adds another wrinkle. A menu may advertise olive oil in a sauce while the chef still finishes the dish with butter. If the cooking fat is important to you, ask a short question when ordering. If there is no clear answer, enjoy the meal according to your plan and log what you know. A guessed oil label does not make your record more accurate.

Make one bottle earn its place

Pick a specific job for the bottle you buy: dressing at lunch, eggs in the morning, or roasting vegetables. For a week, note what you actually used and what it replaced. If the strong flavor did not suit your eggs, try the same oil on tomatoes and a milder unsaturated oil in the pan. Matching flavor to the dish gives the substitution a better chance of becoming your usual way to cook.

Related challenges: 9. Swap Butter for Olive Oil and 12. Try the Portfolio Diet.

Keep taking prescribed medicines. Do not stop or change them.$n19body$,
  $n19key$Olive and canola oils supply mostly unsaturated fat.$n19key$,
  $n19bottom$A bottle that fits one dish you cook often can make an LDL-friendly swap easier to keep.$n19bottom$,
  4,
  jsonb_build_array(
    jsonb_build_object('label', $n19sl0$Engel and Tholstrup. Randomized crossover study comparing butter and olive oil (2015). PMID 26135349$n19sl0$, 'url', $n19su0$https://pubmed.ncbi.nlm.nih.gov/26135349/$n19su0$),
    jsonb_build_object('label', $n19sl1$Neelakantan and colleagues. Review of coconut oil feeding trials (2020). PMID 31928080$n19sl1$, 'url', $n19su1$https://pubmed.ncbi.nlm.nih.gov/31928080/$n19su1$),
    jsonb_build_object('label', $n19sl2$Schwingshackl and colleagues. Review comparing oils and solid fats on blood lipids (2018). PMID 30006369$n19sl2$, 'url', $n19su2$https://pubmed.ncbi.nlm.nih.gov/30006369/$n19su2$)
  ),
  'start_mission',
  'olive-oil-for-butter',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = 'olive-canola-or-coconut-pick-a-cooking-fat-for-the-job'
);

update public.articles
set
  title = $n19titleb$Olive, canola, or coconut: pick a cooking fat for the job$n19titleb$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'cholesterol'),
  body = $n19bodyb$Olive and canola oils supply mostly unsaturated fat.

Coconut oil contains more saturated fat and can raise LDL compared with non-tropical vegetable oils.

The studied comparison replaces one cooking fat with another.

Choose an oil by the job it needs to do

You are standing in front of olive, canola, sunflower, avocado, and coconut oils. Before choosing a bottle, think about your kitchen. Do you want a flavor for dressing tomatoes, a mild oil for a skillet, or something to replace butter on vegetables? The most useful bottle is one that fits a dish you make often and displaces a fat you were hoping to change.

Olive and canola oils both supply mainly unsaturated fat. Extra-virgin olive oil has a distinct flavor that many people enjoy on finished food. A mild olive oil or canola oil may blend more easily into a dish where you want the spices to stand out. Price, taste, and the size you will use all matter. A small bottle you finish may work better than an expensive one that sits by the stove.

Why a plant label is only a starting point

Coconut oil comes from a plant, yet it contains a high proportion of saturated fat. In a review of clinical trials, coconut oil raised LDL compared with non-tropical vegetable oils on average. LDL is the cholesterol carried in low-density lipoproteins. A product described as natural, virgin, or plant-based can still differ greatly from olive or canola oil in the type of fat it supplies.

Read the saturated fat line per tablespoon when you compare oils. Also look at blends. A spread labeled “with olive oil” might contain a mixture of oils and dairy fat. A plant-based butter can rely on coconut oil to stay firm. Read the number on the product you plan to buy. A photograph of olives on the lid tells you little about how much saturated fat will be on your toast.

Put the comparison in the pan

In a small randomized crossover study, participants included butter and olive oil during separate five-week periods. LDL was higher after the butter period. In a crossover study, the same people try each condition, which can make the comparison more informative. The result supports replacing butter with olive oil. It does not show that adding oil to an unchanged meal will have the same effect.

Imagine you roast carrots twice a week. Usually you toss them in melted butter. This time use enough olive oil to lightly coat them, and keep the seasonings you already like. Try a squeeze of orange, cumin, or black pepper if you miss some of the flavor. The next time you make the dish, you can repeat the same swap without having to weigh every carrot.

![Choose oil for one familiar dish. Tomato salad: try a flavorful olive oil. Skillet: try olive or canola oil. Spreads: compare saturated fat per serving. Track which fat the oil replaced.](/learn/19-olive-canola-or-coconut-pick-a-cooking-fat-for-the-job.svg)

Know where a straight swap may need a recipe

A skillet or dressing is an easy place to start because the job of the fat is fairly simple. In baking, solid butter can also give a cookie its shape or trap air in cake batter. Pouring the same volume of liquid oil into every baked recipe can change the texture. If baking is where you use most butter, choose one recipe designed for oil and test it as written.

Restaurant food adds another wrinkle. A menu may advertise olive oil in a sauce while the chef still finishes the dish with butter. If the cooking fat is important to you, ask a short question when ordering. If there is no clear answer, enjoy the meal according to your plan and log what you know. A guessed oil label does not make your record more accurate.

Make one bottle earn its place

Pick a specific job for the bottle you buy: dressing at lunch, eggs in the morning, or roasting vegetables. For a week, note what you actually used and what it replaced. If the strong flavor did not suit your eggs, try the same oil on tomatoes and a milder unsaturated oil in the pan. Matching flavor to the dish gives the substitution a better chance of becoming your usual way to cook.

Related challenges: 9. Swap Butter for Olive Oil and 12. Try the Portfolio Diet.

Keep taking prescribed medicines. Do not stop or change them.$n19bodyb$,
  key_number = $n19keyb$Olive and canola oils supply mostly unsaturated fat.$n19keyb$,
  bottom_line = $n19bottomb$A bottle that fits one dish you cook often can make an LDL-friendly swap easier to keep.$n19bottomb$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $n19sbl0$Engel and Tholstrup. Randomized crossover study comparing butter and olive oil (2015). PMID 26135349$n19sbl0$, 'url', $n19sbu0$https://pubmed.ncbi.nlm.nih.gov/26135349/$n19sbu0$),
    jsonb_build_object('label', $n19sbl1$Neelakantan and colleagues. Review of coconut oil feeding trials (2020). PMID 31928080$n19sbl1$, 'url', $n19sbu1$https://pubmed.ncbi.nlm.nih.gov/31928080/$n19sbu1$),
    jsonb_build_object('label', $n19sbl2$Schwingshackl and colleagues. Review comparing oils and solid fats on blood lipids (2018). PMID 30006369$n19sbl2$, 'url', $n19sbu2$https://pubmed.ncbi.nlm.nih.gov/30006369/$n19sbu2$)
  ),
  action_type = 'start_mission',
  action_target = 'olive-oil-for-butter',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'olive-canola-or-coconut-pick-a-cooking-fat-for-the-job'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');

-- 20. Coffee and LDL: does your brew pass through paper?
-- Fills why-french-press-coffee-raises-ldl only while it is still an untouched draft.
update public.articles
set
  title = $a20title$Coffee and LDL: does your brew pass through paper?$a20title$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'cholesterol'),
  body = $a20body$Paper filters retain much of the material that can raise LDL.

A French press or reusable metal basket uses a different filter.

Decaf describes caffeine content. Check the brewing method separately.

Follow the coffee through the brewer

If you drink coffee most mornings and your LDL is high, the brewing step is worth a look. Coffee contains natural oily compounds, including cafestol and kahweol. These compounds can raise LDL cholesterol when enough reaches the cup regularly. LDL is the cholesterol carried by low-density lipoproteins. A paper filter catches much of the oily material, so the amount that ends up in the cup depends partly on how the drink is prepared.

Picture the last step in a French press. A metal mesh pushes the grounds down, and the brewed coffee pours through. In a paper-lined pour-over, the liquid passes through paper before reaching the mug. Both separate grounds from the drink. They differ in how much of the cholesterol-raising material they let through. The grounds you see in a cup are not a reliable measure of that difference.

![Follow the last step into the cup. French press: metal mesh. Paper drip: brewed coffee passes through paper. Cold brew: ask how it was filtered. At a café: “Is the batch brew paper-filtered?”](/learn/20-coffee-and-ldl-does-your-brew-pass-through-paper.svg)

What direct comparisons tell us

In a controlled trial, researchers compared boiled coffee with coffee prepared from the same brew and passed through paper. Participants drank six cups a day. After about 11 weeks, LDL was about 16 mg/dL higher in the unfiltered group than in the paper-filtered group. The filtered group and a group that drank no coffee had similar results. This kind of comparison is helpful because it can isolate the paper step more closely than a survey comparing people who order different drinks and also eat different breakfasts.

Another trial compared French press, also called cafetière, with filtered coffee over several months. The drinks, servings, and amounts in a study matter. Someone drinking multiple large cups of unfiltered coffee every day has more exposure to change than someone who has one small cup on Sundays. You cannot predict an exact LDL drop from the name of your machine or from a single cup.

Find out what your usual cup uses

A drip brewer or pour-over with a disposable paper filter is an easy method to identify. A reusable gold mesh basket is different, even if it sits inside the same drip machine. Turkish-style or boiled coffee and French press generally do not pass through paper. Espresso uses pressure and a metal basket. Its serving is usually small, and the amount of coffee oil in a day's drinks depends partly on the number and size of the shots.

Cold brew describes the temperature of the preparation. The final filtering method can vary. Pods and office machines vary too. If you buy coffee, ask, “Is the batch brew made with a paper filter?” If the staff is unsure, record the method as unknown. A clear answer for the cup you have most days is more useful than guessing about every coffee you drink.

Keep the part of the ritual you like

If the aim is to try paper filtering, use your usual beans and cup size to start. Try switching your weekday French press to a paper-lined cone or drip brewer. There is also direct evidence for pouring prepared boiled coffee through paper. Follow the brewer's directions and use a stable setup so you are not holding a filter full of hot liquid over your hand.

Decaf and paper filtering answer different questions. Decaf refers to caffeine content. A decaf French press can still contain coffee oils. A paper-filtered caffeinated coffee still contains caffeine. If you are also checking home blood pressure, avoid caffeine for at least 30 minutes before a planned reading. Leave your usual prescription schedule in place. Check with a pharmacist if you were given directions about spacing coffee from a medicine.

What to record over a month

Try “two mugs of French press changed to two mugs of paper drip, five days this week.” Note major changes in cream, butter, or other additions because they can also change the saturated fat in your breakfast. At the next planned cholesterol test, you can say which part of the routine changed and how often. If all your coffee was already paper-filtered, a different LDL challenge may give you more to test.

Related challenge: 4. Filter Your Daily Coffee.

Keep taking prescribed medicines. Do not stop or change them.$a20body$,
  key_number = $a20key$Paper filters retain much of the material that can raise LDL.$a20key$,
  bottom_line = $a20bottom$The step between the grounds and your mug can change how much coffee oil reaches your cup.$a20bottom$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $a20sl0$Van Dusseldorp and colleagues. Direct test of paper-filtering boiled coffee (1991). PMID 2029499$a20sl0$, 'url', $a20su0$https://pubmed.ncbi.nlm.nih.gov/2029499/$a20su0$),
    jsonb_build_object('label', $a20sl1$Urgert and colleagues. Six-month randomized trial comparing French press and filtered coffee (1996). PMID 8956701$a20sl1$, 'url', $a20su1$https://pubmed.ncbi.nlm.nih.gov/8956701/$a20su1$),
    jsonb_build_object('label', $a20sl2$Van Dam, Hu, and Willett. Clinical review of coffee and caffeine (2020). PMID 32706535$a20sl2$, 'url', $a20su2$https://pubmed.ncbi.nlm.nih.gov/32706535/$a20su2$),
    jsonb_build_object('label', $a20sl3$American Heart Association. Home blood pressure monitoring instructions$a20sl3$, 'url', $a20su3$https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home$a20su3$)
  ),
  action_type = 'start_mission',
  action_target = 'switch-to-filtered-coffee'
where slug = 'why-french-press-coffee-raises-ldl'
  and published is false
  and content_review_status = 'draft'
  and (
    body ilike '%placeholder%'
    or body ilike '%DRAFT, needs review%'
    or btrim(body) in (
    btrim($a20old0$
Coffee contains oily compounds called diterpenes, including cafestol and kahweol. Brewing methods that leave more coffee oils in the cup can raise LDL cholesterol in some people when used regularly.

Paper filters trap much of these compounds. French press, boiled coffee, and some unfiltered preparations allow more of them into the drink. Espresso contains diterpenes too, but a serving is much smaller; total exposure depends on serving size and frequency.

Switching the brewing method changes the filter, not the caffeine. Decaffeinated coffee can still contain diterpenes if it is unfiltered. If coffee affects your sleep, heart rhythm, or blood pressure, discuss the amount and timing with a clinician.

Keep taking prescribed medicines. Do not stop or change them when changing how coffee is prepared.
$a20old0$)
    )
  );

-- 21. Nuts and soy: two practical swaps for LDL
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  'nuts-and-soy-two-practical-swaps-for-ldl',
  $n21title$Nuts and soy: two practical swaps for LDL$n21title$,
  'mission_guide'::public.article_section,
  (select id from public.conditions where slug = 'cholesterol'),
  $n21body$Tree nuts and soy protein each lowered LDL modestly in trials.

One ounce of nuts is about 28 grams.

Grams of tofu and grams of soy protein measure different things.

Start with what the snack or meal replaces

Imagine your usual afternoon snack is a cheese pastry from a café. On a few days, you pack a small handful of unsalted nuts instead. Or consider a dinner where tofu takes the place of some fatty meat in a stir-fry. Each choice changes both what goes into the meal and what comes out. That makes nuts and soy foods practical options for people working on LDL cholesterol.

LDL is the cholesterol carried in low-density lipoprotein particles. Nuts supply mostly unsaturated fat, along with fiber and plant protein. Soybeans provide protein and can be eaten as edamame, tofu, tempeh, or soy milk. These are different foods with different textures and portions. For example, edamame are young soybeans, while tempeh is made from fermented beans and can be sliced. A spoonful of soy sauce mostly seasons a dish. It does not supply the amount of soy protein researchers studied.

How much difference did trials find?

A review of controlled trials found that tree nuts lowered LDL on average. The review compared amounts using a one-ounce serving, about 28 grams. A small handful can be a useful visual estimate, though the number of nuts varies with the type and size. If you would like a reference, weigh one serving once and see how it fits in your palm or a small container.

A separate review of soy protein trials found a modest LDL reduction compared with other proteins. At a typical study intake of 25 grams of soy protein a day, the average difference was about 5 mg/dL. Twenty-five grams of soy protein is different from 25 grams of tofu, which also contains water and other nutrients. Check the protein line on a serving of plain tofu or soy milk if you want to estimate how much it contributes.

Give the nuts a place at the table

Pack a portion of nuts and fruit before you leave home, sprinkle chopped walnuts on oats, or add sliced almonds to vegetables. If blood pressure is also a concern, unsalted varieties give you control over the seasoning. Candied and heavily salted nuts can still contain nuts, but the finished snack adds ingredients you may be trying to limit.

Nuts are rich in energy. If you are trying to keep your food intake about the same, decide what the nuts will replace. A handful instead of a pastry serves that goal differently from a handful on the walk home after the same pastry. If you have a nut allergy, avoid the relevant nuts and follow your allergy plan. Another suitable food can help you work on LDL without an unsafe exposure.

Try one soy food in a familiar dish

For someone new to tofu, firm tofu holds its shape in cubes, while softer tofu can blend into a sauce. Edamame works as a side dish or stirred into rice. For soy milk, compare protein, added sugar, and calcium if you want it to stand in for dairy milk. Two drinks sold as dairy alternatives can differ greatly in protein even when the cartons look alike.

If you have a soy allergy, choose another protein you tolerate. If you take the thyroid medicine levothyroxine, ask your pharmacist how to keep soy intake and medicine timing consistent. A large change in your usual intake is worth mentioning. If kidney disease affects your food choices, a renal dietitian can help match the portion to your plan.

![Two swaps you can picture. Snack: pack unsalted nuts instead of a pastry. Dinner: use tofu in part of a stir-fry. 1 oz nuts is about 28 g. For tofu, check protein per serving.](/learn/21-nuts-and-soy-two-practical-swaps-for-ldl.svg)

Make the change easy to describe

“Unsalted almonds instead of a pastry on three workdays” is enough for a useful log. So is “tofu replaced half the meat in two family dinners.” You can compare price, taste, and how satisfying each meal felt. If one change fits your week, keep that one while you and your clinician follow your LDL over time. A successful swap starts with an actual meal you want to eat again.

Related challenges: 12. Try the Portfolio Diet and 9. Swap Butter for Olive Oil.

Keep taking prescribed medicines. Do not stop or change them.$n21body$,
  $n21key$One ounce of nuts is about 28 grams.$n21key$,
  $n21bottom$Use a snack and a familiar dinner to try two sources of plant protein.$n21bottom$,
  4,
  jsonb_build_array(
    jsonb_build_object('label', $n21sl0$Del Gobbo and colleagues. Review of tree nuts and blood lipids in 61 controlled trials (2015). PMID 26561616$n21sl0$, 'url', $n21su0$https://pubmed.ncbi.nlm.nih.gov/26561616/$n21su0$),
    jsonb_build_object('label', $n21sl1$Blanco Mejia and colleagues. Review of soy protein trials and LDL cholesterol (2019). PMID 31006811$n21sl1$, 'url', $n21su1$https://pubmed.ncbi.nlm.nih.gov/31006811/$n21su1$),
    jsonb_build_object('label', $n21sl2$Wiesner and colleagues. Systematic review of food and levothyroxine interactions (2021). PMID 33801406$n21sl2$, 'url', $n21su2$https://pubmed.ncbi.nlm.nih.gov/33801406/$n21su2$)
  ),
  'start_mission',
  'try-the-portfolio-diet',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = 'nuts-and-soy-two-practical-swaps-for-ldl'
);

update public.articles
set
  title = $n21titleb$Nuts and soy: two practical swaps for LDL$n21titleb$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'cholesterol'),
  body = $n21bodyb$Tree nuts and soy protein each lowered LDL modestly in trials.

One ounce of nuts is about 28 grams.

Grams of tofu and grams of soy protein measure different things.

Start with what the snack or meal replaces

Imagine your usual afternoon snack is a cheese pastry from a café. On a few days, you pack a small handful of unsalted nuts instead. Or consider a dinner where tofu takes the place of some fatty meat in a stir-fry. Each choice changes both what goes into the meal and what comes out. That makes nuts and soy foods practical options for people working on LDL cholesterol.

LDL is the cholesterol carried in low-density lipoprotein particles. Nuts supply mostly unsaturated fat, along with fiber and plant protein. Soybeans provide protein and can be eaten as edamame, tofu, tempeh, or soy milk. These are different foods with different textures and portions. For example, edamame are young soybeans, while tempeh is made from fermented beans and can be sliced. A spoonful of soy sauce mostly seasons a dish. It does not supply the amount of soy protein researchers studied.

How much difference did trials find?

A review of controlled trials found that tree nuts lowered LDL on average. The review compared amounts using a one-ounce serving, about 28 grams. A small handful can be a useful visual estimate, though the number of nuts varies with the type and size. If you would like a reference, weigh one serving once and see how it fits in your palm or a small container.

A separate review of soy protein trials found a modest LDL reduction compared with other proteins. At a typical study intake of 25 grams of soy protein a day, the average difference was about 5 mg/dL. Twenty-five grams of soy protein is different from 25 grams of tofu, which also contains water and other nutrients. Check the protein line on a serving of plain tofu or soy milk if you want to estimate how much it contributes.

Give the nuts a place at the table

Pack a portion of nuts and fruit before you leave home, sprinkle chopped walnuts on oats, or add sliced almonds to vegetables. If blood pressure is also a concern, unsalted varieties give you control over the seasoning. Candied and heavily salted nuts can still contain nuts, but the finished snack adds ingredients you may be trying to limit.

Nuts are rich in energy. If you are trying to keep your food intake about the same, decide what the nuts will replace. A handful instead of a pastry serves that goal differently from a handful on the walk home after the same pastry. If you have a nut allergy, avoid the relevant nuts and follow your allergy plan. Another suitable food can help you work on LDL without an unsafe exposure.

Try one soy food in a familiar dish

For someone new to tofu, firm tofu holds its shape in cubes, while softer tofu can blend into a sauce. Edamame works as a side dish or stirred into rice. For soy milk, compare protein, added sugar, and calcium if you want it to stand in for dairy milk. Two drinks sold as dairy alternatives can differ greatly in protein even when the cartons look alike.

If you have a soy allergy, choose another protein you tolerate. If you take the thyroid medicine levothyroxine, ask your pharmacist how to keep soy intake and medicine timing consistent. A large change in your usual intake is worth mentioning. If kidney disease affects your food choices, a renal dietitian can help match the portion to your plan.

![Two swaps you can picture. Snack: pack unsalted nuts instead of a pastry. Dinner: use tofu in part of a stir-fry. 1 oz nuts is about 28 g. For tofu, check protein per serving.](/learn/21-nuts-and-soy-two-practical-swaps-for-ldl.svg)

Make the change easy to describe

“Unsalted almonds instead of a pastry on three workdays” is enough for a useful log. So is “tofu replaced half the meat in two family dinners.” You can compare price, taste, and how satisfying each meal felt. If one change fits your week, keep that one while you and your clinician follow your LDL over time. A successful swap starts with an actual meal you want to eat again.

Related challenges: 12. Try the Portfolio Diet and 9. Swap Butter for Olive Oil.

Keep taking prescribed medicines. Do not stop or change them.$n21bodyb$,
  key_number = $n21keyb$One ounce of nuts is about 28 grams.$n21keyb$,
  bottom_line = $n21bottomb$Use a snack and a familiar dinner to try two sources of plant protein.$n21bottomb$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $n21sbl0$Del Gobbo and colleagues. Review of tree nuts and blood lipids in 61 controlled trials (2015). PMID 26561616$n21sbl0$, 'url', $n21sbu0$https://pubmed.ncbi.nlm.nih.gov/26561616/$n21sbu0$),
    jsonb_build_object('label', $n21sbl1$Blanco Mejia and colleagues. Review of soy protein trials and LDL cholesterol (2019). PMID 31006811$n21sbl1$, 'url', $n21sbu1$https://pubmed.ncbi.nlm.nih.gov/31006811/$n21sbu1$),
    jsonb_build_object('label', $n21sbl2$Wiesner and colleagues. Systematic review of food and levothyroxine interactions (2021). PMID 33801406$n21sbl2$, 'url', $n21sbu2$https://pubmed.ncbi.nlm.nih.gov/33801406/$n21sbu2$)
  ),
  action_type = 'start_mission',
  action_target = 'try-the-portfolio-diet',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'nuts-and-soy-two-practical-swaps-for-ldl'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');

-- 22. Plant sterols: read the promise and the portion
-- Fills plant-sterols-and-ldl only while it is still an untouched draft.
update public.articles
set
  title = $a22title$Plant sterols: read the promise and the portion$a22title$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'cholesterol'),
  body = $a22body$About 2 grams a day lowered LDL roughly 8%–10% on average.

Look for grams of added sterols or stanols per serving.

Avoid fortified sterol products with sitosterolemia. Pregnancy and breastfeeding need separate guidance.

Where plant sterols fit

Plants make small amounts of substances called sterols and stanols. They are shaped a lot like cholesterol. Food makers add larger amounts to some spreads and yogurt drinks. Look for the words “added plant sterols” and an amount per serving. Nuts and vegetables also have plant sterols. A usual serving of those foods gives you much less than the amount in a spread made for this purpose.

To get into your body, cholesterol first has to fit into tiny packages in your gut. Plant sterols and stanols take up some of that space. With regular intake, less cholesterol is absorbed and LDL cholesterol in the blood can fall. LDL is the cholesterol carried by low-density lipoprotein particles. Sterols work mainly in the gut, even though the change you measure is in a blood test.

Put the expected benefit in scale

A European expert review found that about 2 grams a day of plant sterols or stanols can lower LDL by roughly 8% to 10% on average. For an example of the math, 8% of a starting LDL of 150 mg/dL is 12 mg/dL. That illustrates the size of a percentage. It does not mean a particular person's LDL will fall by 12 points when they buy a spread.

Studies have measured the change in LDL. We still do not know if these foods on their own can prevent heart attacks or strokes. A food is called fortified when something has been added to it. Likewise, a product label cannot tell you what LDL goal is right for you. Keep prescribed cholesterol medicines on their usual schedule and discuss your overall plan with your clinician, especially if you already have heart or artery disease.

Read the amount for the serving you will eat

Look for grams or milligrams of plant sterols or stanols per serving. One gram is 1,000 milligrams. Imagine a product explicitly lists 1 gram per serving. Two servings would supply 2 grams. A product listing 400 milligrams per serving would supply less than half a gram per serving. Use the serving size and daily limit on the label. More is not always better.

Then check the rest of the label. A fortified spread can vary in saturated fat, and a drink may contain added sugar. If you plan to replace a usual spread, compare the same amount of each. Consider cost per serving and whether the food fits any dairy, allergy, or dietary restrictions. There is little practical benefit in buying something that stays unopened because you dislike the taste.

Who should skip fortified products?

People with sitosterolemia, a rare inherited condition in which plant sterols build up in the body, should avoid products with added plant sterols or stanols. If you are pregnant or breastfeeding, check with your care team and generally skip these products. They are also generally unsuitable for children under five unless a specialist advises their use. Keep that in mind if a spread is shared across a household. Ordinary fruits, vegetables, and other plant foods have a different role in everyday eating.

If your cholesterol is very high, runs in your family, or remains above the goal set with your clinician, discuss a treatment plan directly. If a fortified food fits your plan, you can use it alongside the care you need. Keep your appointment even if you have just started trying one. A dietitian can also help you compare the likely benefit with simpler choices already available in your kitchen.

![Read a plant sterol product. Find added sterols per serving. 1,000 mg equals 1 g. Example: 2 servings at 1 g each = 2 g. Check suitability before use.](/learn/22-plant-sterols-read-the-promise-and-the-portion.svg)

Put the serving alongside a meal

Use a suitable product as directed, usually with meals, and note what it replaces. A record such as “one labeled serving with lunch on five days” is clearer than writing “took sterols.” If you are trying the Portfolio diet, record its other foods separately too. When your next LDL result arrives, you will know whether the fortified product was a regular part of the plan and whether it is worth its place on your shopping list.

Related challenge: 12. Try the Portfolio Diet.

Keep taking prescribed medicines. Do not stop or change them.$a22body$,
  key_number = $a22key$About 2 grams a day lowered LDL roughly 8%–10% on average.$a22key$,
  bottom_line = $a22bottom$A fortified food can lower LDL, but the dose, product, and person all matter.$a22bottom$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $a22sl0$Gylling and colleagues. European consensus review on plant sterols and stanols (2014). PMID 24468148$a22sl0$, 'url', $a22su0$https://pubmed.ncbi.nlm.nih.gov/24468148/$a22su0$),
    jsonb_build_object('label', $a22sl1$Food information regulation, Annex III, section 5. Label guidance for added plant sterols and stanols$a22sl1$, 'url', $a22su1$https://www.legislation.gov.uk/eur/2011/1169/annex/III/2022-07-01?timeline=false$a22su1$)
  ),
  action_type = 'start_mission',
  action_target = 'try-the-portfolio-diet'
where slug = 'plant-sterols-and-ldl'
  and published is false
  and content_review_status = 'draft'
  and (
    body ilike '%placeholder%'
    or body ilike '%DRAFT, needs review%'
    or btrim(body) in (
    btrim($a22old0$
Plant sterols and stanols have a structure similar to cholesterol. In the intestine, they compete with cholesterol for absorption, so less cholesterol enters the bloodstream.

Small amounts occur naturally in plant foods. Larger amounts are added to some fortified spreads, drinks, and supplements. Product serving sizes matter, and more is not necessarily better.

Sterol products may not be appropriate for everyone, including people with the rare condition sitosterolemia. A clinician or dietitian can help fit them into an overall plan.

Keep taking prescribed medicines. Do not stop or change them when adding a sterol product.
$a22old0$)
    )
  );

-- 23. The Portfolio diet: four ways to work on LDL
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  'the-portfolio-diet-four-ways-to-work-on-ldl',
  $n23title$The Portfolio diet: four ways to work on LDL$n23title$,
  'mission_guide'::public.article_section,
  (select id from public.conditions where slug = 'cholesterol'),
  $n23body$The four groups are gel-forming fiber, nuts, plant protein, and plant sterols.

Trials measured the pattern as a whole. Individual effects cannot simply be added.

Log the parts and portions you actually ate.

Four foods with different jobs

The Portfolio diet groups foods that can lower LDL cholesterol in different ways. LDL is the cholesterol carried by low-density lipoprotein particles. There are four groups. The first is fiber that forms a gel, such as the fiber in oats or psyllium husk. The next two are nuts and plant protein. Soy foods and beans count as plant protein. The fourth is plant sterols. These are substances found in plants and added to some foods. It also uses foods lower in saturated fat in place of foods that contain more of it.

The word “portfolio” describes the mix. You can picture the four groups at the grocery store: oats in the cereal aisle, unsalted nuts, tofu or lentils, and a spread with a measured amount of added plant sterols. You do not need a product with “Portfolio” printed on the front. The question is which foods will take a repeatable place in your usual meals.

![The four foods in a Portfolio day. Gel-forming fiber: oats. Nuts: unsalted walnuts. Plant protein: lentils or tofu. Plant sterols: a suitable fortified food.](/learn/23-the-portfolio-diet-four-ways-to-work-on-ldl.svg)

What happened in real kitchens?

In one study, adults with high cholesterol drew one of two kinds of advice by chance. Some learned about the Portfolio diet. Others got advice on a diet low in saturated fat. Researchers followed them for six months. LDL fell about 13% to 14% from baseline in the two Portfolio advice groups and about 3% in the comparison group. These are changes within each group. A 14% drop in one group and a 3% drop in another is a difference of about 11 percentage points.

A separate review that combined controlled trials found about 17% lower LDL with the Portfolio pattern compared with a cholesterol-lowering control diet. Those studies used other groups of people and other menus. The results support the pattern, but you cannot add each ingredient's average percentage together to predict your own change. Your starting diet, portions, and consistency matter.

Build a day from meals you already eat

At breakfast, oatmeal gives the gel-forming fiber a place to go. Chopped walnuts can take the place of some of your usual topping. At lunch, add lentils to a soup or try tofu in a rice bowl. At dinner, use olive oil in a pan where you usually use butter. If a plant sterol product is appropriate for you, plan a meal where its labeled serving would replace something you already use.

That example shows where the food groups can fit. It is not a claim that those unspecified portions match the trial doses. If you are following the full challenge, use its portion guidance and the actual food labels. Write down how much oat beta-glucan or plant sterol a product supplies when you know it. If you are still building toward the full pattern, record the parts you did complete.

Handle practical limits before shopping

If nuts or soy are allergens for you, avoid the foods that trigger your allergy and ask a dietitian for safe substitutions. If you have difficulty swallowing, a psyllium powder can be unsafe. Oat-based meals may be an alternative depending on your needs. If you have kidney disease, your care team may have set a limit on certain minerals. Ask a dietitian who works with kidney patients how much of these foods you can eat.

Fortified means the manufacturer added the ingredient. Sterol-fortified products are unsuitable for people with sitosterolemia, a rare inherited condition, and are generally avoided during pregnancy and breastfeeding. You can still choose suitable elements of the eating pattern if one part does not fit. Keeping a note of that difference will make comparisons with the study more honest.

Make the second week easier than the first

Circle one item you already buy, one you could substitute this week, and one you want to ask about. For example, keep your oats, replace part of the meat in chili with lentils, and ask about a fortified spread at your next visit. At the end of the week, check which foods were actually eaten. A full shopping bag can look like a complete plan even when the food never reaches the plate. Your meal record and your next planned LDL test answer those two different questions.

Related challenges: 12. Try the Portfolio Diet, 1. Stir In Psyllium, 6. Oats for Lower LDL, and 8. Add a Scoop of Beans.

Keep taking prescribed medicines. Do not stop or change them.$n23body$,
  $n23key$The four groups are gel-forming fiber, nuts, plant protein, and plant sterols.$n23key$,
  $n23bottom$See how foods studied together can fit into breakfast, lunch, and dinner.$n23bottom$,
  4,
  jsonb_build_array(
    jsonb_build_object('label', $n23sl0$Chiavaroli and colleagues. Controlled-trial review of the Portfolio dietary pattern (2018). PMID 29807048$n23sl0$, 'url', $n23su0$https://pubmed.ncbi.nlm.nih.gov/29807048/$n23su0$),
    jsonb_build_object('label', $n23sl1$Jenkins and colleagues. Six-month randomized Portfolio diet advice trial (2011). PMID 21862744$n23sl1$, 'url', $n23su1$https://pubmed.ncbi.nlm.nih.gov/21862744/$n23su1$),
    jsonb_build_object('label', $n23sl2$Gylling and colleagues. European consensus review on plant sterols and stanols (2014). PMID 24468148$n23sl2$, 'url', $n23su2$https://pubmed.ncbi.nlm.nih.gov/24468148/$n23su2$),
    jsonb_build_object('label', $n23sl3$Food information regulation, Annex III, section 5. Label guidance for added plant sterols and stanols$n23sl3$, 'url', $n23su3$https://www.legislation.gov.uk/eur/2011/1169/annex/III/2022-07-01?timeline=false$n23su3$)
  ),
  'start_mission',
  'try-the-portfolio-diet',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = 'the-portfolio-diet-four-ways-to-work-on-ldl'
);

update public.articles
set
  title = $n23titleb$The Portfolio diet: four ways to work on LDL$n23titleb$,
  section = 'mission_guide'::public.article_section,
  condition_id = (select id from public.conditions where slug = 'cholesterol'),
  body = $n23bodyb$The four groups are gel-forming fiber, nuts, plant protein, and plant sterols.

Trials measured the pattern as a whole. Individual effects cannot simply be added.

Log the parts and portions you actually ate.

Four foods with different jobs

The Portfolio diet groups foods that can lower LDL cholesterol in different ways. LDL is the cholesterol carried by low-density lipoprotein particles. There are four groups. The first is fiber that forms a gel, such as the fiber in oats or psyllium husk. The next two are nuts and plant protein. Soy foods and beans count as plant protein. The fourth is plant sterols. These are substances found in plants and added to some foods. It also uses foods lower in saturated fat in place of foods that contain more of it.

The word “portfolio” describes the mix. You can picture the four groups at the grocery store: oats in the cereal aisle, unsalted nuts, tofu or lentils, and a spread with a measured amount of added plant sterols. You do not need a product with “Portfolio” printed on the front. The question is which foods will take a repeatable place in your usual meals.

![The four foods in a Portfolio day. Gel-forming fiber: oats. Nuts: unsalted walnuts. Plant protein: lentils or tofu. Plant sterols: a suitable fortified food.](/learn/23-the-portfolio-diet-four-ways-to-work-on-ldl.svg)

What happened in real kitchens?

In one study, adults with high cholesterol drew one of two kinds of advice by chance. Some learned about the Portfolio diet. Others got advice on a diet low in saturated fat. Researchers followed them for six months. LDL fell about 13% to 14% from baseline in the two Portfolio advice groups and about 3% in the comparison group. These are changes within each group. A 14% drop in one group and a 3% drop in another is a difference of about 11 percentage points.

A separate review that combined controlled trials found about 17% lower LDL with the Portfolio pattern compared with a cholesterol-lowering control diet. Those studies used other groups of people and other menus. The results support the pattern, but you cannot add each ingredient's average percentage together to predict your own change. Your starting diet, portions, and consistency matter.

Build a day from meals you already eat

At breakfast, oatmeal gives the gel-forming fiber a place to go. Chopped walnuts can take the place of some of your usual topping. At lunch, add lentils to a soup or try tofu in a rice bowl. At dinner, use olive oil in a pan where you usually use butter. If a plant sterol product is appropriate for you, plan a meal where its labeled serving would replace something you already use.

That example shows where the food groups can fit. It is not a claim that those unspecified portions match the trial doses. If you are following the full challenge, use its portion guidance and the actual food labels. Write down how much oat beta-glucan or plant sterol a product supplies when you know it. If you are still building toward the full pattern, record the parts you did complete.

Handle practical limits before shopping

If nuts or soy are allergens for you, avoid the foods that trigger your allergy and ask a dietitian for safe substitutions. If you have difficulty swallowing, a psyllium powder can be unsafe. Oat-based meals may be an alternative depending on your needs. If you have kidney disease, your care team may have set a limit on certain minerals. Ask a dietitian who works with kidney patients how much of these foods you can eat.

Fortified means the manufacturer added the ingredient. Sterol-fortified products are unsuitable for people with sitosterolemia, a rare inherited condition, and are generally avoided during pregnancy and breastfeeding. You can still choose suitable elements of the eating pattern if one part does not fit. Keeping a note of that difference will make comparisons with the study more honest.

Make the second week easier than the first

Circle one item you already buy, one you could substitute this week, and one you want to ask about. For example, keep your oats, replace part of the meat in chili with lentils, and ask about a fortified spread at your next visit. At the end of the week, check which foods were actually eaten. A full shopping bag can look like a complete plan even when the food never reaches the plate. Your meal record and your next planned LDL test answer those two different questions.

Related challenges: 12. Try the Portfolio Diet, 1. Stir In Psyllium, 6. Oats for Lower LDL, and 8. Add a Scoop of Beans.

Keep taking prescribed medicines. Do not stop or change them.$n23bodyb$,
  key_number = $n23keyb$The four groups are gel-forming fiber, nuts, plant protein, and plant sterols.$n23keyb$,
  bottom_line = $n23bottomb$See how foods studied together can fit into breakfast, lunch, and dinner.$n23bottomb$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $n23sbl0$Chiavaroli and colleagues. Controlled-trial review of the Portfolio dietary pattern (2018). PMID 29807048$n23sbl0$, 'url', $n23sbu0$https://pubmed.ncbi.nlm.nih.gov/29807048/$n23sbu0$),
    jsonb_build_object('label', $n23sbl1$Jenkins and colleagues. Six-month randomized Portfolio diet advice trial (2011). PMID 21862744$n23sbl1$, 'url', $n23sbu1$https://pubmed.ncbi.nlm.nih.gov/21862744/$n23sbu1$),
    jsonb_build_object('label', $n23sbl2$Gylling and colleagues. European consensus review on plant sterols and stanols (2014). PMID 24468148$n23sbl2$, 'url', $n23sbu2$https://pubmed.ncbi.nlm.nih.gov/24468148/$n23sbu2$),
    jsonb_build_object('label', $n23sbl3$Food information regulation, Annex III, section 5. Label guidance for added plant sterols and stanols$n23sbl3$, 'url', $n23sbu3$https://www.legislation.gov.uk/eur/2011/1169/annex/III/2022-07-01?timeline=false$n23sbu3$)
  ),
  action_type = 'start_mission',
  action_target = 'try-the-portfolio-diet',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'the-portfolio-diet-four-ways-to-work-on-ldl'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');

-- 24. Did your challenge work? Read your own results fairly
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  'did-your-challenge-work-read-your-own-results-fairly',
  $n24title$Did your challenge work? Read your own results fairly$n24title$,
  'start_here'::public.article_section,
  null,
  $n24body$Record the habit and the health outcome separately.

Compare like measurements and note other changes.

Share starting and ending values, dates, and what made the habit easier.

Write the question before opening the graph

Suppose you start walking because your home blood pressure was unusually high one morning. Six weeks later the graph looks better. Did walking help? It may have. Before deciding how much credit to give the walks, ask what you measured, how often, and what else happened. The same reasoning applies to an LDL cholesterol result after a food challenge.

Write a one-sentence question at the start: “If I take a brisk walk on most weekdays, how does my usual resting blood pressure change?” Name the action, the outcome, and the time frame. Track whether you did the action even on days when you do not measure the outcome. A walk you completed is a fact you can record. How much it changed your blood pressure takes a different kind of evidence.

Give the starting number a fair chance

People often begin a challenge after a value catches their attention. An unusually high reading can be followed by a more typical one even when nothing has changed. Researchers call this “regression to the mean.” Think of a basketball player after an unusually high-scoring game. They can play just as skillfully the next day and score closer to their usual total.

For blood pressure, collect several days of readings with a validated upper-arm cuff, the right size, and the same resting technique. Compare the average with a later week collected the same way. For LDL, use the dates and units on actual lab reports. Follow your care team's testing schedule. A challenge does not require an extra blood draw every time the app asks how you are doing.

Compare the right numbers

Suppose two weekly average pressures are 138/84 and 132/82. The top number fell by 6 mm Hg and the bottom by 2. If LDL went from 160 to 144 mg/dL, that is a drop of 16 mg/dL, or 10% of the starting value. In either case, include the beginning and ending numbers. “Down ten” is hard for another person to interpret without units.

A change in your own numbers is also different from a difference between groups in a trial. Imagine one group lowers its top pressure by 6 points and a comparison group lowers it by 2 over the same period. The difference is 4 points. When reading a challenge's evidence box, look for who was compared, what was measured, and how long the study lasted. Those details give a headline number meaning.

Note what happened between the measurements

A new medicine, a change in dose directed by your clinician, a respiratory illness, or a switch to a properly sized cuff can all affect the comparison. Keep taking prescribed medicine as directed. Necessary care comes first. Enter a short note when something changes so you can interpret the numbers together later. You can still learn from a challenge that overlaps with treatment.

Also note gaps. Twenty well-timed readings over a week give a fuller picture than one reading on a quiet afternoon. Record a missed walk or an unmeasured day as such. Missing information is neither a zero blood pressure nor evidence that you made no effort. If you are sharing a result publicly, disclose only the details you are comfortable sharing.

Write a review another person can use

Try this format: “I planned five walks a week and averaged four. My resting pressure went from 138/84 to 132/82 over six weeks. I also started a prescription halfway through. A lunch walk was the easiest one to keep.” The reader learns about the habit, the result, and the other change, without being promised the same outcome.

Community stories can tell you what made a habit livable. Controlled studies are better for estimating its average effect. Your own record helps you and your clinician decide what to keep, adapt, or investigate next. A challenge can teach you something valuable even if your LDL or blood pressure barely moves.

![Write a useful challenge review. Action: 4 walks a week for 6 weeks. Weekly average: 138/84 to 132/82 mm Hg. Context: a medicine changed halfway through. What helped: walking at lunch.](/learn/24-did-your-challenge-work-read-your-own-results-fairly.svg)

Related challenges: 3. Take a Brisk Walk, 5. Make Two Sodium Swaps, 6. Oats for Lower LDL, and 12. Try the Portfolio Diet.

Keep taking prescribed medicines. Do not stop or change them.$n24body$,
  $n24key$Record the habit and the health outcome separately.$n24key$,
  $n24bottom$A worked example shows how to turn a home log into a review another person can use.$n24bottom$,
  4,
  jsonb_build_array(
    jsonb_build_object('label', $n24sl0$Barnett and colleagues. How unusually high or low measurements tend to move toward their average (2005). PMID 15333621$n24sl0$, 'url', $n24su0$https://pubmed.ncbi.nlm.nih.gov/15333621/$n24su0$),
    jsonb_build_object('label', $n24sl1$Muntner and colleagues. American Heart Association statement on measuring blood pressure (2019). PMID 30827125$n24sl1$, 'url', $n24su1$https://pubmed.ncbi.nlm.nih.gov/30827125/$n24su1$),
    jsonb_build_object('label', $n24sl2$ACC/AHA and partners. U.S. guideline on managing blood lipids (2026). DOI 10.1161/CIR.0000000000001423$n24sl2$, 'url', $n24su2$https://doi.org/10.1161/CIR.0000000000001423$n24su2$)
  ),
  'start_mission',
  '30-minute-daily-walk',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = 'did-your-challenge-work-read-your-own-results-fairly'
);

update public.articles
set
  title = $n24titleb$Did your challenge work? Read your own results fairly$n24titleb$,
  section = 'start_here'::public.article_section,
  condition_id = null,
  body = $n24bodyb$Record the habit and the health outcome separately.

Compare like measurements and note other changes.

Share starting and ending values, dates, and what made the habit easier.

Write the question before opening the graph

Suppose you start walking because your home blood pressure was unusually high one morning. Six weeks later the graph looks better. Did walking help? It may have. Before deciding how much credit to give the walks, ask what you measured, how often, and what else happened. The same reasoning applies to an LDL cholesterol result after a food challenge.

Write a one-sentence question at the start: “If I take a brisk walk on most weekdays, how does my usual resting blood pressure change?” Name the action, the outcome, and the time frame. Track whether you did the action even on days when you do not measure the outcome. A walk you completed is a fact you can record. How much it changed your blood pressure takes a different kind of evidence.

Give the starting number a fair chance

People often begin a challenge after a value catches their attention. An unusually high reading can be followed by a more typical one even when nothing has changed. Researchers call this “regression to the mean.” Think of a basketball player after an unusually high-scoring game. They can play just as skillfully the next day and score closer to their usual total.

For blood pressure, collect several days of readings with a validated upper-arm cuff, the right size, and the same resting technique. Compare the average with a later week collected the same way. For LDL, use the dates and units on actual lab reports. Follow your care team's testing schedule. A challenge does not require an extra blood draw every time the app asks how you are doing.

Compare the right numbers

Suppose two weekly average pressures are 138/84 and 132/82. The top number fell by 6 mm Hg and the bottom by 2. If LDL went from 160 to 144 mg/dL, that is a drop of 16 mg/dL, or 10% of the starting value. In either case, include the beginning and ending numbers. “Down ten” is hard for another person to interpret without units.

A change in your own numbers is also different from a difference between groups in a trial. Imagine one group lowers its top pressure by 6 points and a comparison group lowers it by 2 over the same period. The difference is 4 points. When reading a challenge's evidence box, look for who was compared, what was measured, and how long the study lasted. Those details give a headline number meaning.

Note what happened between the measurements

A new medicine, a change in dose directed by your clinician, a respiratory illness, or a switch to a properly sized cuff can all affect the comparison. Keep taking prescribed medicine as directed. Necessary care comes first. Enter a short note when something changes so you can interpret the numbers together later. You can still learn from a challenge that overlaps with treatment.

Also note gaps. Twenty well-timed readings over a week give a fuller picture than one reading on a quiet afternoon. Record a missed walk or an unmeasured day as such. Missing information is neither a zero blood pressure nor evidence that you made no effort. If you are sharing a result publicly, disclose only the details you are comfortable sharing.

Write a review another person can use

Try this format: “I planned five walks a week and averaged four. My resting pressure went from 138/84 to 132/82 over six weeks. I also started a prescription halfway through. A lunch walk was the easiest one to keep.” The reader learns about the habit, the result, and the other change, without being promised the same outcome.

Community stories can tell you what made a habit livable. Controlled studies are better for estimating its average effect. Your own record helps you and your clinician decide what to keep, adapt, or investigate next. A challenge can teach you something valuable even if your LDL or blood pressure barely moves.

![Write a useful challenge review. Action: 4 walks a week for 6 weeks. Weekly average: 138/84 to 132/82 mm Hg. Context: a medicine changed halfway through. What helped: walking at lunch.](/learn/24-did-your-challenge-work-read-your-own-results-fairly.svg)

Related challenges: 3. Take a Brisk Walk, 5. Make Two Sodium Swaps, 6. Oats for Lower LDL, and 12. Try the Portfolio Diet.

Keep taking prescribed medicines. Do not stop or change them.$n24bodyb$,
  key_number = $n24keyb$Record the habit and the health outcome separately.$n24keyb$,
  bottom_line = $n24bottomb$A worked example shows how to turn a home log into a review another person can use.$n24bottomb$,
  minutes = 4,
  sources = jsonb_build_array(
    jsonb_build_object('label', $n24sbl0$Barnett and colleagues. How unusually high or low measurements tend to move toward their average (2005). PMID 15333621$n24sbl0$, 'url', $n24sbu0$https://pubmed.ncbi.nlm.nih.gov/15333621/$n24sbu0$),
    jsonb_build_object('label', $n24sbl1$Muntner and colleagues. American Heart Association statement on measuring blood pressure (2019). PMID 30827125$n24sbl1$, 'url', $n24sbu1$https://pubmed.ncbi.nlm.nih.gov/30827125/$n24sbu1$),
    jsonb_build_object('label', $n24sbl2$ACC/AHA and partners. U.S. guideline on managing blood lipids (2026). DOI 10.1161/CIR.0000000000001423$n24sbl2$, 'url', $n24sbu2$https://doi.org/10.1161/CIR.0000000000001423$n24sbu2$)
  ),
  action_type = 'start_mission',
  action_target = '30-minute-daily-walk',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'did-your-challenge-work-read-your-own-results-fairly'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');

-- Challenge 1. Stir In Psyllium
-- Updates psyllium-10g-a-day only while its instructions are still the untouched draft.
update public.missions
set
  instructions = $c1ins$Add psyllium, a plant fiber that forms a gel in water, to your routine to help lower LDL cholesterol, the kind that can build up in artery walls.

Use labeled doses of psyllium husk with a full glass of liquid. Check swallowing safety and medicine timing first.

A review of 28 trials found that people taking psyllium had LDL levels about 13 milligrams per deciliter (mg/dL) lower on average than people in the comparison groups. The typical dose was about 10 grams a day, and each trial lasted at least three weeks.

Start with 3.4 grams of psyllium husk at breakfast. After three comfortable days, add a lunch dose. Once two doses feel comfortable, add a dinner dose for a total of 10.2 grams a day. For each dose, stir the powder into at least 8 ounces of water, or more if the label directs. Drink it right away.

Check the label for grams of psyllium husk. A 5-gram scoop of flavored powder may contain less than 5 grams of husk.

Keep a glass and measuring scoop together where you eat.

If you feel bloated, give yourself a few extra days at the dose you tolerate before increasing it.

Log grams taken and any stomach symptoms each day. Compare LDL on a cholesterol blood test before you start and near day 42, if that fits your care plan. Otherwise, use your next planned test and record its date.

Dry psyllium can cause choking. Avoid it if you have trouble swallowing, a bowel blockage, or a psyllium allergy. Gas or bloating can occur. If you're pregnant or have a fluid limit, ask whether this plan fits. Keep psyllium at least two hours away from medicines you take by mouth. Ask your pharmacist if yours needs a longer gap. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$c1ins$,
  how_it_works = case
    when how_it_works::text ilike '%DRAFT, needs review%' then $c1steps$["Add psyllium, a plant fiber that forms a gel in water, to your routine to help lower LDL cholesterol, the kind that can build up in artery walls.","Use labeled doses of psyllium husk with a full glass of liquid. Check swallowing safety and medicine timing first.","A review of 28 trials found that people taking psyllium had LDL levels about 13 milligrams per deciliter (mg/dL) lower on average than people in the comparison groups. The typical dose was about 10 grams a day, and each trial lasted at least three weeks.","Start with 3.4 grams of psyllium husk at breakfast. After three comfortable days, add a lunch dose. Once two doses feel comfortable, add a dinner dose for a total of 10.2 grams a day. For each dose, stir the powder into at least 8 ounces of water, or more if the label directs. Drink it right away.","Check the label for grams of psyllium husk. A 5-gram scoop of flavored powder may contain less than 5 grams of husk.","Keep a glass and measuring scoop together where you eat.","If you feel bloated, give yourself a few extra days at the dose you tolerate before increasing it.","Log grams taken and any stomach symptoms each day. Compare LDL on a cholesterol blood test before you start and near day 42, if that fits your care plan. Otherwise, use your next planned test and record its date.","Keep taking prescribed medicines. Do not stop or change them."]$c1steps$::jsonb
    else how_it_works
  end,
  doctor_warning = case
    when doctor_warning is null or doctor_warning ilike '%DRAFT, needs review%' then $c1warn$Dry psyllium can cause choking. Avoid it if you have trouble swallowing, a bowel blockage, or a psyllium allergy. Gas or bloating can occur. If you're pregnant or have a fluid limit, ask whether this plan fits. Keep psyllium at least two hours away from medicines you take by mouth. Ask your pharmacist if yours needs a longer gap. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$c1warn$
    else doctor_warning
  end,
  duration_days = 42,
  sources = case
    when sources::text ilike '%DRAFT%' or sources = '[]'::jsonb then jsonb_build_array(
    jsonb_build_object('label', $c1srcl0$Jovanovski E, Yashpal S, Komishon A, et al. 2018. PMID 30239559$c1srcl0$, 'url', $c1srcu0$https://pubmed.ncbi.nlm.nih.gov/30239559/$c1srcu0$),
    jsonb_build_object('label', $c1srcl1$Anderson JW, Zettwoch N, Feldman T, et al. 1988. PMID 3277558$c1srcl1$, 'url', $c1srcu1$https://pubmed.ncbi.nlm.nih.gov/3277558/$c1srcu1$)
  )
    else sources
  end
where slug = 'psyllium-10g-a-day'
  and content_review_status = 'draft'
  and (
    instructions ilike '%placeholder%'
    or instructions = $c1seed$DRAFT, needs review. Take 10 g of psyllium a day with water, often split across meals. Take other medicines a couple of hours apart. Keep taking prescribed medicines. Do not stop or change them.$c1seed$
  );

-- Challenge 2. Build a DASH Plate
-- New draft. It is not listed and its instructions are not approved.
insert into public.missions (
  slug, name, type, category, browse_rows, target_metric, instructions, how_it_works,
  duration_days, doctor_warning, science_grade, science_note, sources, status,
  content_review_status, content_review_label
)
select
  'build-a-dash-plate',
  $m2name$Build a DASH Plate$m2name$,
  'science_backed',
  'lifestyle',
  array['food_swaps'],
  'blood_pressure',
  $m2ins$Try DASH (Dietary Approaches to Stop Hypertension), an eating plan for high blood pressure built around vegetables, fruit, whole grains, and low-fat dairy.

Build meals around vegetables, fruit, whole grains, and low-fat dairy or suitable alternatives.

In an eight-week trial that supplied people's meals, DASH lowered the top blood pressure number by 5.5 millimeters of mercury (mmHg) and the bottom number by 3 mmHg more than the comparison diet. In the same trial, LDL cholesterol, the kind that can build up in artery walls, was about 11 mg/dL lower with DASH. Participants kept their weight steady.

For someone eating about 2,000 calories a day, aim for 4–5 servings of vegetables, 4–5 of fruit, and 2–3 of low-fat dairy across meals and snacks. A serving can be ½ cup of cooked vegetables, one medium fruit, or 1 cup of milk or yogurt. Choose whole grains most often, use olive oil in place of butter, and try beans or fish in place of fatty meat.

Frozen berries and plain frozen vegetables let you use a little at a time.

A cup of raw leafy greens counts as one vegetable serving.

For a quick lunch, top leftover brown rice with no-salt-added beans, frozen peppers, and olive oil.

Log daily servings of fruit, vegetables, and dairy. Compare home blood pressure averages from the seven days before you start and the final seven days. Use an upper-arm cuff that fits, sit quietly for five minutes, and take two readings one minute apart each morning and evening. Record your starting LDL and your result near day 42 or at your next planned cholesterol test.

Adding fiber quickly can cause gas. Potassium is a mineral in many fruits and vegetables. If you have kidney disease, high potassium, or a prescribed potassium limit, get a plan tailored to you first. Ask about safe portions if you take a medicine that can raise potassium, such as spironolactone. If you take warfarin, a blood thinner, keep leafy greens consistent and tell your care team before a big change. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$m2ins$,
  $m2steps$["Try DASH (Dietary Approaches to Stop Hypertension), an eating plan for high blood pressure built around vegetables, fruit, whole grains, and low-fat dairy.","Build meals around vegetables, fruit, whole grains, and low-fat dairy or suitable alternatives.","In an eight-week trial that supplied people's meals, DASH lowered the top blood pressure number by 5.5 millimeters of mercury (mmHg) and the bottom number by 3 mmHg more than the comparison diet. In the same trial, LDL cholesterol, the kind that can build up in artery walls, was about 11 mg/dL lower with DASH. Participants kept their weight steady.","For someone eating about 2,000 calories a day, aim for 4–5 servings of vegetables, 4–5 of fruit, and 2–3 of low-fat dairy across meals and snacks. A serving can be ½ cup of cooked vegetables, one medium fruit, or 1 cup of milk or yogurt. Choose whole grains most often, use olive oil in place of butter, and try beans or fish in place of fatty meat.","Frozen berries and plain frozen vegetables let you use a little at a time.","A cup of raw leafy greens counts as one vegetable serving.","For a quick lunch, top leftover brown rice with no-salt-added beans, frozen peppers, and olive oil.","Log daily servings of fruit, vegetables, and dairy. Compare home blood pressure averages from the seven days before you start and the final seven days. Use an upper-arm cuff that fits, sit quietly for five minutes, and take two readings one minute apart each morning and evening. Record your starting LDL and your result near day 42 or at your next planned cholesterol test.","Keep taking prescribed medicines. Do not stop or change them."]$m2steps$::jsonb,
  42,
  $m2warn$Adding fiber quickly can cause gas. Potassium is a mineral in many fruits and vegetables. If you have kidney disease, high potassium, or a prescribed potassium limit, get a plan tailored to you first. Ask about safe portions if you take a medicine that can raise potassium, such as spironolactone. If you take warfarin, a blood thinner, keep leafy greens consistent and tell your care team before a big change. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$m2warn$,
  'not_yet_studied',
  'DRAFT, needs review.',
  jsonb_build_array(
    jsonb_build_object('label', $m2srcl0$Appel LJ, Moore TJ, Obarzanek E, et al. 1997. PMID 9099655$m2srcl0$, 'url', $m2srcu0$https://pubmed.ncbi.nlm.nih.gov/9099655/$m2srcu0$),
    jsonb_build_object('label', $m2srcl1$Obarzanek E, Sacks FM, Vollmer WM, et al. 2001. PMID 11451721$m2srcl1$, 'url', $m2srcu1$https://pubmed.ncbi.nlm.nih.gov/11451721/$m2srcu1$),
    jsonb_build_object('label', $m2srcl2$Muntner P, Shimbo D, Carey RM, et al. 2019. PMID 30827125$m2srcl2$, 'url', $m2srcu2$https://pubmed.ncbi.nlm.nih.gov/30827125/$m2srcu2$)
  ),
  'draft',
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.missions where slug = 'build-a-dash-plate'
);

update public.missions
set
  instructions = $m2insb$Try DASH (Dietary Approaches to Stop Hypertension), an eating plan for high blood pressure built around vegetables, fruit, whole grains, and low-fat dairy.

Build meals around vegetables, fruit, whole grains, and low-fat dairy or suitable alternatives.

In an eight-week trial that supplied people's meals, DASH lowered the top blood pressure number by 5.5 millimeters of mercury (mmHg) and the bottom number by 3 mmHg more than the comparison diet. In the same trial, LDL cholesterol, the kind that can build up in artery walls, was about 11 mg/dL lower with DASH. Participants kept their weight steady.

For someone eating about 2,000 calories a day, aim for 4–5 servings of vegetables, 4–5 of fruit, and 2–3 of low-fat dairy across meals and snacks. A serving can be ½ cup of cooked vegetables, one medium fruit, or 1 cup of milk or yogurt. Choose whole grains most often, use olive oil in place of butter, and try beans or fish in place of fatty meat.

Frozen berries and plain frozen vegetables let you use a little at a time.

A cup of raw leafy greens counts as one vegetable serving.

For a quick lunch, top leftover brown rice with no-salt-added beans, frozen peppers, and olive oil.

Log daily servings of fruit, vegetables, and dairy. Compare home blood pressure averages from the seven days before you start and the final seven days. Use an upper-arm cuff that fits, sit quietly for five minutes, and take two readings one minute apart each morning and evening. Record your starting LDL and your result near day 42 or at your next planned cholesterol test.

Adding fiber quickly can cause gas. Potassium is a mineral in many fruits and vegetables. If you have kidney disease, high potassium, or a prescribed potassium limit, get a plan tailored to you first. Ask about safe portions if you take a medicine that can raise potassium, such as spironolactone. If you take warfarin, a blood thinner, keep leafy greens consistent and tell your care team before a big change. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$m2insb$,
  how_it_works = $m2stepsb$["Try DASH (Dietary Approaches to Stop Hypertension), an eating plan for high blood pressure built around vegetables, fruit, whole grains, and low-fat dairy.","Build meals around vegetables, fruit, whole grains, and low-fat dairy or suitable alternatives.","In an eight-week trial that supplied people's meals, DASH lowered the top blood pressure number by 5.5 millimeters of mercury (mmHg) and the bottom number by 3 mmHg more than the comparison diet. In the same trial, LDL cholesterol, the kind that can build up in artery walls, was about 11 mg/dL lower with DASH. Participants kept their weight steady.","For someone eating about 2,000 calories a day, aim for 4–5 servings of vegetables, 4–5 of fruit, and 2–3 of low-fat dairy across meals and snacks. A serving can be ½ cup of cooked vegetables, one medium fruit, or 1 cup of milk or yogurt. Choose whole grains most often, use olive oil in place of butter, and try beans or fish in place of fatty meat.","Frozen berries and plain frozen vegetables let you use a little at a time.","A cup of raw leafy greens counts as one vegetable serving.","For a quick lunch, top leftover brown rice with no-salt-added beans, frozen peppers, and olive oil.","Log daily servings of fruit, vegetables, and dairy. Compare home blood pressure averages from the seven days before you start and the final seven days. Use an upper-arm cuff that fits, sit quietly for five minutes, and take two readings one minute apart each morning and evening. Record your starting LDL and your result near day 42 or at your next planned cholesterol test.","Keep taking prescribed medicines. Do not stop or change them."]$m2stepsb$::jsonb,
  doctor_warning = $m2warnb$Adding fiber quickly can cause gas. Potassium is a mineral in many fruits and vegetables. If you have kidney disease, high potassium, or a prescribed potassium limit, get a plan tailored to you first. Ask about safe portions if you take a medicine that can raise potassium, such as spironolactone. If you take warfarin, a blood thinner, keep leafy greens consistent and tell your care team before a big change. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$m2warnb$,
  duration_days = 42,
  sources = jsonb_build_array(
    jsonb_build_object('label', $m2srcbl0$Appel LJ, Moore TJ, Obarzanek E, et al. 1997. PMID 9099655$m2srcbl0$, 'url', $m2srcbu0$https://pubmed.ncbi.nlm.nih.gov/9099655/$m2srcbu0$),
    jsonb_build_object('label', $m2srcbl1$Obarzanek E, Sacks FM, Vollmer WM, et al. 2001. PMID 11451721$m2srcbl1$, 'url', $m2srcbu1$https://pubmed.ncbi.nlm.nih.gov/11451721/$m2srcbu1$),
    jsonb_build_object('label', $m2srcbl2$Muntner P, Shimbo D, Carey RM, et al. 2019. PMID 30827125$m2srcbl2$, 'url', $m2srcbu2$https://pubmed.ncbi.nlm.nih.gov/30827125/$m2srcbu2$)
  ),
  status = 'draft',
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'build-a-dash-plate'
  and status = 'draft'
  and content_review_status = 'draft'
  and (instructions ilike '%placeholder%' or instructions ilike '%DRAFT, needs review%');

insert into public.mission_conditions (mission_id, condition_id)
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = 'blood_pressure'
  where missions.slug = 'build-a-dash-plate'
    and not exists (
      select 1 from public.mission_conditions existing
      where existing.mission_id = missions.id and existing.condition_id = conditions.id
    )
  union all
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = 'cholesterol'
  where missions.slug = 'build-a-dash-plate'
    and not exists (
      select 1 from public.mission_conditions existing
      where existing.mission_id = missions.id and existing.condition_id = conditions.id
    );

-- Challenge 3. Take a Brisk Walk
-- Updates 30-minute-daily-walk only while its instructions are still the untouched draft.
update public.missions
set
  instructions = $c3ins$Turn a short walk after lunch or dinner into a regular habit that can lower your resting blood pressure.

Build up to 30 minutes of brisk walking on five days a week, at an effort that fits your health.

A review of 73 trials found that walking lowered blood pressure by an average of 4 mmHg on the top number and 2 mmHg on the bottom, compared with no walking program. People walked about 150 minutes a week, and programs averaged 15 weeks, so six weeks is an early check on your progress.

Pick five days each week. Start with 10 comfortable minutes per walk. As that gets easier, add about five minutes at a time and work up to 30 brisk minutes on each walking day. Choose a pace where you can talk but singing is hard. Add a few easy minutes at the start and finish. Use the other two days for rest or easy movement.

Two 15-minute walks can fit around a busy day.

Pick an indoor route for days when it is too hot or wet outside.

Invite someone along. Conversation can help you find a pace you can keep.

Log minutes walked and how many felt brisk. Mark planned rest days. Compare home blood pressure averages for the week before day 1 and the final week. Use an upper-arm cuff after five minutes of quiet sitting. Take two readings one minute apart each morning and evening, before exercise or caffeine, or at least 30 minutes afterward.

Knee soreness can happen as you build up. If you get chest discomfort with activity, recently had a heart attack, or have been told to limit exercise, get a walking plan from your care team first. Stop and seek emergency help for new chest pressure. If you use insulin, walking can lower blood sugar. Follow your usual exercise plan for checking it and carry fast-acting sugar, such as glucose tablets. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$c3ins$,
  how_it_works = case
    when how_it_works::text ilike '%DRAFT, needs review%' then $c3steps$["Turn a short walk after lunch or dinner into a regular habit that can lower your resting blood pressure.","Build up to 30 minutes of brisk walking on five days a week, at an effort that fits your health.","A review of 73 trials found that walking lowered blood pressure by an average of 4 mmHg on the top number and 2 mmHg on the bottom, compared with no walking program. People walked about 150 minutes a week, and programs averaged 15 weeks, so six weeks is an early check on your progress.","Pick five days each week. Start with 10 comfortable minutes per walk. As that gets easier, add about five minutes at a time and work up to 30 brisk minutes on each walking day. Choose a pace where you can talk but singing is hard. Add a few easy minutes at the start and finish. Use the other two days for rest or easy movement.","Two 15-minute walks can fit around a busy day.","Pick an indoor route for days when it is too hot or wet outside.","Invite someone along. Conversation can help you find a pace you can keep.","Log minutes walked and how many felt brisk. Mark planned rest days. Compare home blood pressure averages for the week before day 1 and the final week. Use an upper-arm cuff after five minutes of quiet sitting. Take two readings one minute apart each morning and evening, before exercise or caffeine, or at least 30 minutes afterward.","Keep taking prescribed medicines. Do not stop or change them."]$c3steps$::jsonb
    else how_it_works
  end,
  doctor_warning = case
    when doctor_warning is null or doctor_warning ilike '%DRAFT, needs review%' then $c3warn$Knee soreness can happen as you build up. If you get chest discomfort with activity, recently had a heart attack, or have been told to limit exercise, get a walking plan from your care team first. Stop and seek emergency help for new chest pressure. If you use insulin, walking can lower blood sugar. Follow your usual exercise plan for checking it and carry fast-acting sugar, such as glucose tablets. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$c3warn$
    else doctor_warning
  end,
  duration_days = 42,
  sources = case
    when sources::text ilike '%DRAFT%' or sources = '[]'::jsonb then jsonb_build_array(
    jsonb_build_object('label', $c3srcl0$Lee LL, Mulvaney CA, Wong YK, et al. 2021. PMID 33630309$c3srcl0$, 'url', $c3srcu0$https://pubmed.ncbi.nlm.nih.gov/33630309/$c3srcu0$),
    jsonb_build_object('label', $c3srcl1$Colberg SR, Sigal RJ, Yardley JE, et al. 2016. PMID 27926890$c3srcl1$, 'url', $c3srcu1$https://pubmed.ncbi.nlm.nih.gov/27926890/$c3srcu1$),
    jsonb_build_object('label', $c3srcl2$Muntner P, Shimbo D, Carey RM, et al. 2019. PMID 30827125$c3srcl2$, 'url', $c3srcu2$https://pubmed.ncbi.nlm.nih.gov/30827125/$c3srcu2$)
  )
    else sources
  end
where slug = '30-minute-daily-walk'
  and content_review_status = 'draft'
  and (
    instructions ilike '%placeholder%'
    or instructions = $c3seed$DRAFT, needs review. Walk for 30 minutes on most days at a pace where you can talk but not sing. Keep taking prescribed medicines. Do not stop or change them.$c3seed$
  );

-- Challenge 4. Filter Your Daily Coffee
-- Updates switch-to-filtered-coffee only while its instructions are still the untouched draft.
update public.missions
set
  instructions = $c4ins$If you already drink French press or boiled coffee, a paper filter can catch oils that raise LDL cholesterol, the kind that can build up in artery walls.

Switch regularly consumed unfiltered coffee to a paper-filtered brew.

In a trial, people drank six small cups of boiled coffee a day, about 30 ounces total. Over about 11 weeks, LDL rose 16 mg/dL more on average with unfiltered coffee than with the same coffee passed through paper. A difference was visible by week four, and people who drink less may see a smaller change.

Each time you make coffee, use a paper-lined drip machine or pour-over cone. You can also pour finished French press coffee through a paper-lined cone. Keep your usual cup size and daily amount.

Set the paper filters next to your beans so the morning step is easy to remember.

At a café, ask which drip coffee is brewed through paper.

If you like iced coffee, brew it through paper first, then chill it.

Log the number and size of paper-filtered and unfiltered cups each day. Mark coffee-free days separately. Compare LDL before the switch and near day 35, or at your next planned cholesterol test.

Paper filters leave caffeine in your cup. If caffeine gives you jitters or disrupts sleep, try paper-filtered decaf, which has much less caffeine. If you're pregnant, keep total caffeine under 200 mg a day. Coffee taken with a thyroid hormone tablet called levothyroxine can reduce how much medicine you absorb. Ask your pharmacist how to space them. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$c4ins$,
  how_it_works = case
    when how_it_works::text ilike '%DRAFT, needs review%' then $c4steps$["If you already drink French press or boiled coffee, a paper filter can catch oils that raise LDL cholesterol, the kind that can build up in artery walls.","Switch regularly consumed unfiltered coffee to a paper-filtered brew.","In a trial, people drank six small cups of boiled coffee a day, about 30 ounces total. Over about 11 weeks, LDL rose 16 mg/dL more on average with unfiltered coffee than with the same coffee passed through paper. A difference was visible by week four, and people who drink less may see a smaller change.","Each time you make coffee, use a paper-lined drip machine or pour-over cone. You can also pour finished French press coffee through a paper-lined cone. Keep your usual cup size and daily amount.","Set the paper filters next to your beans so the morning step is easy to remember.","At a café, ask which drip coffee is brewed through paper.","If you like iced coffee, brew it through paper first, then chill it.","Log the number and size of paper-filtered and unfiltered cups each day. Mark coffee-free days separately. Compare LDL before the switch and near day 35, or at your next planned cholesterol test.","Keep taking prescribed medicines. Do not stop or change them."]$c4steps$::jsonb
    else how_it_works
  end,
  doctor_warning = case
    when doctor_warning is null or doctor_warning ilike '%DRAFT, needs review%' then $c4warn$Paper filters leave caffeine in your cup. If caffeine gives you jitters or disrupts sleep, try paper-filtered decaf, which has much less caffeine. If you're pregnant, keep total caffeine under 200 mg a day. Coffee taken with a thyroid hormone tablet called levothyroxine can reduce how much medicine you absorb. Ask your pharmacist how to space them. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$c4warn$
    else doctor_warning
  end,
  duration_days = 35,
  sources = case
    when sources::text ilike '%DRAFT%' or sources = '[]'::jsonb then jsonb_build_array(
    jsonb_build_object('label', $c4srcl0$van Dusseldorp M, Katan MB, van Vliet T, et al. 1991. PMID 2029499$c4srcl0$, 'url', $c4srcu0$https://pubmed.ncbi.nlm.nih.gov/2029499/$c4srcu0$),
    jsonb_build_object('label', $c4srcl1$van Dam RM, Hu FB, Willett WC. Coffee, caffeine, and health. New England Journal of Medicine. 2020. PMID 32706535$c4srcl1$, 'url', $c4srcu1$https://pubmed.ncbi.nlm.nih.gov/32706535/$c4srcu1$),
    jsonb_build_object('label', $c4srcl2$Benvenga S, Bartolone L, Pappalardo MA, et al. 2008. PMID 18341376$c4srcl2$, 'url', $c4srcu2$https://pubmed.ncbi.nlm.nih.gov/18341376/$c4srcu2$)
  )
    else sources
  end
where slug = 'switch-to-filtered-coffee'
  and content_review_status = 'draft'
  and (
    instructions ilike '%placeholder%'
    or instructions = $c4seed$DRAFT, needs review. If you drink French press, boiled, or other unfiltered coffee, switch to coffee made through a paper filter. Keep taking prescribed medicines. Do not stop or change them.$c4seed$
  );

-- Challenge 5. Make Two Sodium Swaps
-- Updates cut-sodium only while its instructions are still the untouched draft.
update public.missions
set
  instructions = $c5ins$Swap two salty foods you eat often to cut sodium, the part of salt that can raise blood pressure.

Replace a higher-sodium item at lunch and dinner with a lower-sodium option you like.

In a trial that supplied meals, people tried each sodium level for 30 days. On a typical U.S. diet, cutting the daily sodium target from about 3,450 to 2,300 milligrams (mg) lowered the top blood pressure number by an average of 2.1 millimeters of mercury (mmHg). On DASH, an eating plan rich in fruit and vegetables, the same cut lowered it by 1.3 mmHg.

If you usually eat more than 2,300 mg of sodium a day, aim for 2,300 mg or less unless your care team gave you a different goal. At lunch and dinner, replace one salty item, such as deli meat, canned soup, or bottled sauce, with a lower-sodium choice. Use the amount you actually eat when comparing labels.

Swapping a soup with 700 mg per cup for one with 300 mg saves 400 mg for each cup you eat.

If a package holds two servings and you eat both, double the sodium listed per serving.

At restaurants, ask for the sauce or dressing on the side so you can choose how much to use.

Log your two swaps and estimated daily sodium in mg. Compare your average home blood pressure during the seven days before you start and the final seven days. Use an upper-arm cuff that fits. After five quiet minutes, take two readings one minute apart each morning and evening.

If you’ve been prescribed extra salt, get a personal goal before starting. A sudden salt cut can raise the level of lithium, a medicine used for mood disorders. If you take lithium, talk to your prescriber first. Tell your care team if you feel light-headed. Many salt substitutes contain potassium, a mineral your kidneys help clear. Ask before using one if you have kidney disease or take medicines that raise potassium. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$c5ins$,
  how_it_works = case
    when how_it_works::text ilike '%DRAFT, needs review%' then $c5steps$["Swap two salty foods you eat often to cut sodium, the part of salt that can raise blood pressure.","Replace a higher-sodium item at lunch and dinner with a lower-sodium option you like.","In a trial that supplied meals, people tried each sodium level for 30 days. On a typical U.S. diet, cutting the daily sodium target from about 3,450 to 2,300 milligrams (mg) lowered the top blood pressure number by an average of 2.1 millimeters of mercury (mmHg). On DASH, an eating plan rich in fruit and vegetables, the same cut lowered it by 1.3 mmHg.","If you usually eat more than 2,300 mg of sodium a day, aim for 2,300 mg or less unless your care team gave you a different goal. At lunch and dinner, replace one salty item, such as deli meat, canned soup, or bottled sauce, with a lower-sodium choice. Use the amount you actually eat when comparing labels.","Swapping a soup with 700 mg per cup for one with 300 mg saves 400 mg for each cup you eat.","If a package holds two servings and you eat both, double the sodium listed per serving.","At restaurants, ask for the sauce or dressing on the side so you can choose how much to use.","Log your two swaps and estimated daily sodium in mg. Compare your average home blood pressure during the seven days before you start and the final seven days. Use an upper-arm cuff that fits. After five quiet minutes, take two readings one minute apart each morning and evening.","Keep taking prescribed medicines. Do not stop or change them."]$c5steps$::jsonb
    else how_it_works
  end,
  doctor_warning = case
    when doctor_warning is null or doctor_warning ilike '%DRAFT, needs review%' then $c5warn$If you’ve been prescribed extra salt, get a personal goal before starting. A sudden salt cut can raise the level of lithium, a medicine used for mood disorders. If you take lithium, talk to your prescriber first. Tell your care team if you feel light-headed. Many salt substitutes contain potassium, a mineral your kidneys help clear. Ask before using one if you have kidney disease or take medicines that raise potassium. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$c5warn$
    else doctor_warning
  end,
  duration_days = 30,
  sources = case
    when sources::text ilike '%DRAFT%' or sources = '[]'::jsonb then jsonb_build_array(
    jsonb_build_object('label', $c5srcl0$Sacks FM, Svetkey LP, Vollmer WM, et al. 2001. PMID 11136953$c5srcl0$, 'url', $c5srcu0$https://pubmed.ncbi.nlm.nih.gov/11136953/$c5srcu0$),
    jsonb_build_object('label', $c5srcl1$Muntner P, Shimbo D, Carey RM, et al. 2019. PMID 30827125$c5srcl1$, 'url', $c5srcu1$https://pubmed.ncbi.nlm.nih.gov/30827125/$c5srcu1$)
  )
    else sources
  end
where slug = 'cut-sodium'
  and content_review_status = 'draft'
  and (
    instructions ilike '%placeholder%'
    or instructions = $c5seed$DRAFT, needs review. Cut back on salty packaged food and restaurant meals, and taste food before you add salt. Do not change a sodium limit your doctor already set. Keep taking prescribed medicines. Do not stop or change them.$c5seed$
  );

-- Challenge 6. Oats for Lower LDL
-- Updates oats-every-morning only while its instructions are still the untouched draft.
update public.missions
set
  instructions = $c6ins$Oats contain beta-glucan, a fiber that helps lower LDL cholesterol, the kind that can build up in artery walls.

Work toward 3 grams of oat beta-glucan a day, using a product’s stated amount when available.

Researchers combined 28 trials lasting 2–12 weeks. People who ate at least 3 grams of oat beta-glucan daily lowered LDL by about 10 milligrams per deciliter (mg/dL) more on average than people eating the comparison foods. People who started with higher LDL generally saw a larger drop.

Aim for 3 grams of oat beta-glucan each day. One way to get about that amount is to cook 60 grams of dry rolled oats for breakfast and stir 1–2 tablespoons of oat bran into yogurt or soup later. Amounts vary by product. Use the beta-glucan amount on the package when it’s listed.

Weigh your dry oats once, then mark the fill line on a scoop.

Prepare overnight oats on evenings when you know the next morning will be busy.

Prefer savory food? Cook your oats plain and top them with mushrooms and black pepper.

Log the dry oats and oat bran you eat, or grams of beta-glucan if the label lists them. Compare LDL on a cholesterol blood test before day 1 and near day 42, or use your next planned test and record its date.

Extra fiber can cause gas. Start with half a portion if needed. Avoid oats if you have an oat allergy. If you have celiac disease, an immune reaction to gluten, choose oats labeled gluten-free and tell your care team if symptoms return. If you take the thyroid medicine levothyroxine, ask your pharmacist how to time a high-fiber breakfast with your tablet. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$c6ins$,
  how_it_works = case
    when how_it_works::text ilike '%DRAFT, needs review%' then $c6steps$["Oats contain beta-glucan, a fiber that helps lower LDL cholesterol, the kind that can build up in artery walls.","Work toward 3 grams of oat beta-glucan a day, using a product’s stated amount when available.","Researchers combined 28 trials lasting 2–12 weeks. People who ate at least 3 grams of oat beta-glucan daily lowered LDL by about 10 milligrams per deciliter (mg/dL) more on average than people eating the comparison foods. People who started with higher LDL generally saw a larger drop.","Aim for 3 grams of oat beta-glucan each day. One way to get about that amount is to cook 60 grams of dry rolled oats for breakfast and stir 1–2 tablespoons of oat bran into yogurt or soup later. Amounts vary by product. Use the beta-glucan amount on the package when it’s listed.","Weigh your dry oats once, then mark the fill line on a scoop.","Prepare overnight oats on evenings when you know the next morning will be busy.","Prefer savory food? Cook your oats plain and top them with mushrooms and black pepper.","Log the dry oats and oat bran you eat, or grams of beta-glucan if the label lists them. Compare LDL on a cholesterol blood test before day 1 and near day 42, or use your next planned test and record its date.","Keep taking prescribed medicines. Do not stop or change them."]$c6steps$::jsonb
    else how_it_works
  end,
  doctor_warning = case
    when doctor_warning is null or doctor_warning ilike '%DRAFT, needs review%' then $c6warn$Extra fiber can cause gas. Start with half a portion if needed. Avoid oats if you have an oat allergy. If you have celiac disease, an immune reaction to gluten, choose oats labeled gluten-free and tell your care team if symptoms return. If you take the thyroid medicine levothyroxine, ask your pharmacist how to time a high-fiber breakfast with your tablet. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$c6warn$
    else doctor_warning
  end,
  duration_days = 42,
  sources = case
    when sources::text ilike '%DRAFT%' or sources = '[]'::jsonb then jsonb_build_array(
    jsonb_build_object('label', $c6srcl0$Whitehead A, Beck EJ, Tosh S, Wolever TMS. 2014. PMID 25411276$c6srcl0$, 'url', $c6srcu0$https://pubmed.ncbi.nlm.nih.gov/25411276/$c6srcu0$),
    jsonb_build_object('label', $c6srcl1$Rubio-Tapia A, Hill ID, Semrad C, et al. 2023. PMID 36602836$c6srcl1$, 'url', $c6srcu1$https://pubmed.ncbi.nlm.nih.gov/36602836/$c6srcu1$)
  )
    else sources
  end
where slug = 'oats-every-morning'
  and content_review_status = 'draft'
  and (
    instructions ilike '%placeholder%'
    or instructions = $c6seed$DRAFT, needs review. Eat a bowl of oats most mornings. Keep taking prescribed medicines. Do not stop or change them.$c6seed$
  );

-- Challenge 7. Lift Twice a Week
-- New draft. It is not listed and its instructions are not approved.
insert into public.missions (
  slug, name, type, category, browse_rows, target_metric, instructions, how_it_works,
  duration_days, doctor_warning, science_grade, science_note, sources, status,
  content_review_status, content_review_label
)
select
  'lift-twice-a-week',
  $m7name$Lift Twice a Week$m7name$,
  'science_backed',
  'lifestyle',
  array['movement'],
  'blood_pressure',
  $m7ins$Use your body weight, a band, or light weights twice a week to build strength and help lower resting blood pressure.

Practice controlled strength exercises on two nonconsecutive days each week.

In a review of exercise trials, strength training lowered resting blood pressure by about 4.6 mmHg on the top number and 3.0 mmHg on the bottom on average, compared with no exercise program. The studies used different exercises and training schedules, so your six-week result may differ.

Pick two days with at least one rest day between them, such as Monday and Thursday. Warm up with five minutes of easy walking. Do one round of 8–12 slow repetitions of each move. Try chair stands, wall push-ups, band rows (pull the band toward your ribs), arm curls, side arm raises, heel raises, side leg lifts, and standing knee curls. Breathe out as you lift, push, or pull. Avoid holding your breath. Rest a minute or two between moves and finish with an easy walk.

Use a sturdy chair without wheels for chair stands and balance.

Water bottles make handy starter weights for arm curls.

Pick a weight that lets you finish with steady breathing and enough strength for two more repetitions.

Record the exercises, repetitions, and weight or band used. Mark planned rest days. Compare average home blood pressure for the seven days before you start and the final seven days. Sit quietly for five minutes, then take two upper-arm readings one minute apart each morning and evening. Measure before exercise or at least 30 minutes afterward.

Mild muscle soreness can happen. If your resting blood pressure is very high or you’ve been given a lifting limit, get a safe plan before starting. Stop and seek emergency help for new chest pressure. Blood pressure medicine can leave you light-headed after exercise, so cool down gradually. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$m7ins$,
  $m7steps$["Use your body weight, a band, or light weights twice a week to build strength and help lower resting blood pressure.","Practice controlled strength exercises on two nonconsecutive days each week.","In a review of exercise trials, strength training lowered resting blood pressure by about 4.6 mmHg on the top number and 3.0 mmHg on the bottom on average, compared with no exercise program. The studies used different exercises and training schedules, so your six-week result may differ.","Pick two days with at least one rest day between them, such as Monday and Thursday. Warm up with five minutes of easy walking. Do one round of 8–12 slow repetitions of each move. Try chair stands, wall push-ups, band rows (pull the band toward your ribs), arm curls, side arm raises, heel raises, side leg lifts, and standing knee curls. Breathe out as you lift, push, or pull. Avoid holding your breath. Rest a minute or two between moves and finish with an easy walk.","Use a sturdy chair without wheels for chair stands and balance.","Water bottles make handy starter weights for arm curls.","Pick a weight that lets you finish with steady breathing and enough strength for two more repetitions.","Record the exercises, repetitions, and weight or band used. Mark planned rest days. Compare average home blood pressure for the seven days before you start and the final seven days. Sit quietly for five minutes, then take two upper-arm readings one minute apart each morning and evening. Measure before exercise or at least 30 minutes afterward.","Keep taking prescribed medicines. Do not stop or change them."]$m7steps$::jsonb,
  42,
  $m7warn$Mild muscle soreness can happen. If your resting blood pressure is very high or you’ve been given a lifting limit, get a safe plan before starting. Stop and seek emergency help for new chest pressure. Blood pressure medicine can leave you light-headed after exercise, so cool down gradually. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$m7warn$,
  'not_yet_studied',
  'DRAFT, needs review.',
  jsonb_build_array(
    jsonb_build_object('label', $m7srcl0$Edwards JJ, Deenmamode AHP, Griffiths M, et al. 2023. PMID 37491419$m7srcl0$, 'url', $m7srcu0$https://pubmed.ncbi.nlm.nih.gov/37491419/$m7srcu0$),
    jsonb_build_object('label', $m7srcl1$Paluch AE, Boyer WR, Franklin BA, et al. 2024. PMID 38059362$m7srcl1$, 'url', $m7srcu1$https://pubmed.ncbi.nlm.nih.gov/38059362/$m7srcu1$)
  ),
  'draft',
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.missions where slug = 'lift-twice-a-week'
);

update public.missions
set
  instructions = $m7insb$Use your body weight, a band, or light weights twice a week to build strength and help lower resting blood pressure.

Practice controlled strength exercises on two nonconsecutive days each week.

In a review of exercise trials, strength training lowered resting blood pressure by about 4.6 mmHg on the top number and 3.0 mmHg on the bottom on average, compared with no exercise program. The studies used different exercises and training schedules, so your six-week result may differ.

Pick two days with at least one rest day between them, such as Monday and Thursday. Warm up with five minutes of easy walking. Do one round of 8–12 slow repetitions of each move. Try chair stands, wall push-ups, band rows (pull the band toward your ribs), arm curls, side arm raises, heel raises, side leg lifts, and standing knee curls. Breathe out as you lift, push, or pull. Avoid holding your breath. Rest a minute or two between moves and finish with an easy walk.

Use a sturdy chair without wheels for chair stands and balance.

Water bottles make handy starter weights for arm curls.

Pick a weight that lets you finish with steady breathing and enough strength for two more repetitions.

Record the exercises, repetitions, and weight or band used. Mark planned rest days. Compare average home blood pressure for the seven days before you start and the final seven days. Sit quietly for five minutes, then take two upper-arm readings one minute apart each morning and evening. Measure before exercise or at least 30 minutes afterward.

Mild muscle soreness can happen. If your resting blood pressure is very high or you’ve been given a lifting limit, get a safe plan before starting. Stop and seek emergency help for new chest pressure. Blood pressure medicine can leave you light-headed after exercise, so cool down gradually. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$m7insb$,
  how_it_works = $m7stepsb$["Use your body weight, a band, or light weights twice a week to build strength and help lower resting blood pressure.","Practice controlled strength exercises on two nonconsecutive days each week.","In a review of exercise trials, strength training lowered resting blood pressure by about 4.6 mmHg on the top number and 3.0 mmHg on the bottom on average, compared with no exercise program. The studies used different exercises and training schedules, so your six-week result may differ.","Pick two days with at least one rest day between them, such as Monday and Thursday. Warm up with five minutes of easy walking. Do one round of 8–12 slow repetitions of each move. Try chair stands, wall push-ups, band rows (pull the band toward your ribs), arm curls, side arm raises, heel raises, side leg lifts, and standing knee curls. Breathe out as you lift, push, or pull. Avoid holding your breath. Rest a minute or two between moves and finish with an easy walk.","Use a sturdy chair without wheels for chair stands and balance.","Water bottles make handy starter weights for arm curls.","Pick a weight that lets you finish with steady breathing and enough strength for two more repetitions.","Record the exercises, repetitions, and weight or band used. Mark planned rest days. Compare average home blood pressure for the seven days before you start and the final seven days. Sit quietly for five minutes, then take two upper-arm readings one minute apart each morning and evening. Measure before exercise or at least 30 minutes afterward.","Keep taking prescribed medicines. Do not stop or change them."]$m7stepsb$::jsonb,
  doctor_warning = $m7warnb$Mild muscle soreness can happen. If your resting blood pressure is very high or you’ve been given a lifting limit, get a safe plan before starting. Stop and seek emergency help for new chest pressure. Blood pressure medicine can leave you light-headed after exercise, so cool down gradually. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$m7warnb$,
  duration_days = 42,
  sources = jsonb_build_array(
    jsonb_build_object('label', $m7srcbl0$Edwards JJ, Deenmamode AHP, Griffiths M, et al. 2023. PMID 37491419$m7srcbl0$, 'url', $m7srcbu0$https://pubmed.ncbi.nlm.nih.gov/37491419/$m7srcbu0$),
    jsonb_build_object('label', $m7srcbl1$Paluch AE, Boyer WR, Franklin BA, et al. 2024. PMID 38059362$m7srcbl1$, 'url', $m7srcbu1$https://pubmed.ncbi.nlm.nih.gov/38059362/$m7srcbu1$)
  ),
  status = 'draft',
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'lift-twice-a-week'
  and status = 'draft'
  and content_review_status = 'draft'
  and (instructions ilike '%placeholder%' or instructions ilike '%DRAFT, needs review%');

insert into public.mission_conditions (mission_id, condition_id)
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = 'blood_pressure'
  where missions.slug = 'lift-twice-a-week'
    and not exists (
      select 1 from public.mission_conditions existing
      where existing.mission_id = missions.id and existing.condition_id = conditions.id
    );

-- Challenge 8. Add a Scoop of Beans
-- New draft. It is not listed and its instructions are not approved.
insert into public.missions (
  slug, name, type, category, browse_rows, target_metric, instructions, how_it_works,
  duration_days, doctor_warning, science_grade, science_note, sources, status,
  content_review_status, content_review_label
)
select
  'add-a-scoop-of-beans',
  $m8name$Add a Scoop of Beans$m8name$,
  'science_backed',
  'lifestyle',
  array['food_swaps'],
  'ldl',
  $m8ins$Make cooked beans, chickpeas, lentils, or split peas part of a daily meal to help lower LDL cholesterol, the kind that can build up in artery walls.

Build toward about 130 grams of cooked beans, chickpeas, lentils, or split peas as tolerated.

A review of 38 trials found that people eating these foods lowered LDL by about 5 mg/dL more on average than people eating comparison diets. The typical trial lasted six weeks and used about 130 grams of cooked beans, lentils, chickpeas, or peas a day.

At lunch or dinner, replace part of your usual rice or meat with 130 grams of cooked beans, chickpeas, lentils, or split peas (roughly ⅔ cup, depending on the type). If you rarely eat beans, start with ¼ cup and work up as your stomach feels comfortable.

Drain and rinse canned beans for a serving you can add straight to a meal.

Stir lentils into tomato sauce or mash black beans into taco filling.

Freeze leftover cooked beans in single portions for days when you don’t feel like cooking.

Log the type and cooked amount each day. Note any bloating. Compare your starting LDL with your result near day 42, or use your next planned cholesterol test and record its date.

Gas and bloating can occur as you add beans. Avoid any variety you’re allergic to. If you have a prescribed potassium limit, ask your kidney care team how this portion fits. If you take insulin with meals, include beans and lentils in your usual carbohydrate count. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$m8ins$,
  $m8steps$["Make cooked beans, chickpeas, lentils, or split peas part of a daily meal to help lower LDL cholesterol, the kind that can build up in artery walls.","Build toward about 130 grams of cooked beans, chickpeas, lentils, or split peas as tolerated.","A review of 38 trials found that people eating these foods lowered LDL by about 5 mg/dL more on average than people eating comparison diets. The typical trial lasted six weeks and used about 130 grams of cooked beans, lentils, chickpeas, or peas a day.","At lunch or dinner, replace part of your usual rice or meat with 130 grams of cooked beans, chickpeas, lentils, or split peas (roughly ⅔ cup, depending on the type). If you rarely eat beans, start with ¼ cup and work up as your stomach feels comfortable.","Drain and rinse canned beans for a serving you can add straight to a meal.","Stir lentils into tomato sauce or mash black beans into taco filling.","Freeze leftover cooked beans in single portions for days when you don’t feel like cooking.","Log the type and cooked amount each day. Note any bloating. Compare your starting LDL with your result near day 42, or use your next planned cholesterol test and record its date.","Keep taking prescribed medicines. Do not stop or change them."]$m8steps$::jsonb,
  42,
  $m8warn$Gas and bloating can occur as you add beans. Avoid any variety you’re allergic to. If you have a prescribed potassium limit, ask your kidney care team how this portion fits. If you take insulin with meals, include beans and lentils in your usual carbohydrate count. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$m8warn$,
  'not_yet_studied',
  'DRAFT, needs review.',
  jsonb_build_array(
    jsonb_build_object('label', $m8srcl0$Back S, Yang S, Rossi A, et al. 2026. PMID 42132198$m8srcl0$, 'url', $m8srcu0$https://pubmed.ncbi.nlm.nih.gov/42132198/$m8srcu0$),
    jsonb_build_object('label', $m8srcl1$Winham DM, Hutchins AM. 2011. PMID 22104320$m8srcl1$, 'url', $m8srcu1$https://pubmed.ncbi.nlm.nih.gov/22104320/$m8srcu1$)
  ),
  'draft',
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.missions where slug = 'add-a-scoop-of-beans'
);

update public.missions
set
  instructions = $m8insb$Make cooked beans, chickpeas, lentils, or split peas part of a daily meal to help lower LDL cholesterol, the kind that can build up in artery walls.

Build toward about 130 grams of cooked beans, chickpeas, lentils, or split peas as tolerated.

A review of 38 trials found that people eating these foods lowered LDL by about 5 mg/dL more on average than people eating comparison diets. The typical trial lasted six weeks and used about 130 grams of cooked beans, lentils, chickpeas, or peas a day.

At lunch or dinner, replace part of your usual rice or meat with 130 grams of cooked beans, chickpeas, lentils, or split peas (roughly ⅔ cup, depending on the type). If you rarely eat beans, start with ¼ cup and work up as your stomach feels comfortable.

Drain and rinse canned beans for a serving you can add straight to a meal.

Stir lentils into tomato sauce or mash black beans into taco filling.

Freeze leftover cooked beans in single portions for days when you don’t feel like cooking.

Log the type and cooked amount each day. Note any bloating. Compare your starting LDL with your result near day 42, or use your next planned cholesterol test and record its date.

Gas and bloating can occur as you add beans. Avoid any variety you’re allergic to. If you have a prescribed potassium limit, ask your kidney care team how this portion fits. If you take insulin with meals, include beans and lentils in your usual carbohydrate count. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$m8insb$,
  how_it_works = $m8stepsb$["Make cooked beans, chickpeas, lentils, or split peas part of a daily meal to help lower LDL cholesterol, the kind that can build up in artery walls.","Build toward about 130 grams of cooked beans, chickpeas, lentils, or split peas as tolerated.","A review of 38 trials found that people eating these foods lowered LDL by about 5 mg/dL more on average than people eating comparison diets. The typical trial lasted six weeks and used about 130 grams of cooked beans, lentils, chickpeas, or peas a day.","At lunch or dinner, replace part of your usual rice or meat with 130 grams of cooked beans, chickpeas, lentils, or split peas (roughly ⅔ cup, depending on the type). If you rarely eat beans, start with ¼ cup and work up as your stomach feels comfortable.","Drain and rinse canned beans for a serving you can add straight to a meal.","Stir lentils into tomato sauce or mash black beans into taco filling.","Freeze leftover cooked beans in single portions for days when you don’t feel like cooking.","Log the type and cooked amount each day. Note any bloating. Compare your starting LDL with your result near day 42, or use your next planned cholesterol test and record its date.","Keep taking prescribed medicines. Do not stop or change them."]$m8stepsb$::jsonb,
  doctor_warning = $m8warnb$Gas and bloating can occur as you add beans. Avoid any variety you’re allergic to. If you have a prescribed potassium limit, ask your kidney care team how this portion fits. If you take insulin with meals, include beans and lentils in your usual carbohydrate count. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$m8warnb$,
  duration_days = 42,
  sources = jsonb_build_array(
    jsonb_build_object('label', $m8srcbl0$Back S, Yang S, Rossi A, et al. 2026. PMID 42132198$m8srcbl0$, 'url', $m8srcbu0$https://pubmed.ncbi.nlm.nih.gov/42132198/$m8srcbu0$),
    jsonb_build_object('label', $m8srcbl1$Winham DM, Hutchins AM. 2011. PMID 22104320$m8srcbl1$, 'url', $m8srcbu1$https://pubmed.ncbi.nlm.nih.gov/22104320/$m8srcbu1$)
  ),
  status = 'draft',
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'add-a-scoop-of-beans'
  and status = 'draft'
  and content_review_status = 'draft'
  and (instructions ilike '%placeholder%' or instructions ilike '%DRAFT, needs review%');

insert into public.mission_conditions (mission_id, condition_id)
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = 'cholesterol'
  where missions.slug = 'add-a-scoop-of-beans'
    and not exists (
      select 1 from public.mission_conditions existing
      where existing.mission_id = missions.id and existing.condition_id = conditions.id
    );

-- Challenge 9. Swap Butter for Olive Oil
-- Updates olive-oil-for-butter only while its instructions are still the untouched draft.
update public.missions
set
  instructions = $c9ins$Use olive oil where you usually use butter to help lower LDL cholesterol, the kind that can build up in artery walls.

Use olive oil in a meal where you would normally use butter.

In a trial of 47 healthy adults, each person ate bread rolls made with olive oil for five weeks and rolls made with butter for five weeks. Average LDL was about 111 milligrams per deciliter (mg/dL) after olive oil and 118 mg/dL after butter, a difference of about 7 mg/dL.

At a meal where you usually use butter, swap a generous tablespoon of butter (about 17 g) for 1 tablespoon of olive oil (about 13 g). Try it in the pan, on toast, or over cooked vegetables. If you normally use less butter, make a smaller swap.

Pick one meal you repeat, such as eggs for breakfast. That gives you a place to practice the swap most days.

Measure the oil before it goes into the pan. A pour from the bottle is hard to estimate.

If you prefer a mild flavor, try an olive oil labeled “light tasting.”

Log the teaspoons of butter you replaced and the olive oil you used. Mark days when you would not normally eat butter. Compare LDL before you start with your result near day 35, or use your next planned cholesterol test and record its date.

Avoid olive oil if you have an olive allergy. If fatty meals cause pain or loose stools, or you’ve been prescribed a low-fat diet, ask what portion fits your plan. If you take warfarin, a blood thinner, keep your oil portions consistent because olive oil contains vitamin K, which affects how warfarin works. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$c9ins$,
  how_it_works = case
    when how_it_works::text ilike '%DRAFT, needs review%' then $c9steps$["Use olive oil where you usually use butter to help lower LDL cholesterol, the kind that can build up in artery walls.","Use olive oil in a meal where you would normally use butter.","In a trial of 47 healthy adults, each person ate bread rolls made with olive oil for five weeks and rolls made with butter for five weeks. Average LDL was about 111 milligrams per deciliter (mg/dL) after olive oil and 118 mg/dL after butter, a difference of about 7 mg/dL.","At a meal where you usually use butter, swap a generous tablespoon of butter (about 17 g) for 1 tablespoon of olive oil (about 13 g). Try it in the pan, on toast, or over cooked vegetables. If you normally use less butter, make a smaller swap.","Pick one meal you repeat, such as eggs for breakfast. That gives you a place to practice the swap most days.","Measure the oil before it goes into the pan. A pour from the bottle is hard to estimate.","If you prefer a mild flavor, try an olive oil labeled “light tasting.”","Log the teaspoons of butter you replaced and the olive oil you used. Mark days when you would not normally eat butter. Compare LDL before you start with your result near day 35, or use your next planned cholesterol test and record its date.","Keep taking prescribed medicines. Do not stop or change them."]$c9steps$::jsonb
    else how_it_works
  end,
  doctor_warning = case
    when doctor_warning is null or doctor_warning ilike '%DRAFT, needs review%' then $c9warn$Avoid olive oil if you have an olive allergy. If fatty meals cause pain or loose stools, or you’ve been prescribed a low-fat diet, ask what portion fits your plan. If you take warfarin, a blood thinner, keep your oil portions consistent because olive oil contains vitamin K, which affects how warfarin works. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$c9warn$
    else doctor_warning
  end,
  duration_days = 35,
  sources = case
    when sources::text ilike '%DRAFT%' or sources = '[]'::jsonb then jsonb_build_array(
    jsonb_build_object('label', $c9srcl0$Engel S, Tholstrup T. 2015. PMID 26135349$c9srcl0$, 'url', $c9srcu0$https://pubmed.ncbi.nlm.nih.gov/26135349/$c9srcu0$),
    jsonb_build_object('label', $c9srcl1$Schwingshackl L, Bogensberger B, Benčič A, et al. 2018. PMID 30006369$c9srcl1$, 'url', $c9srcu1$https://pubmed.ncbi.nlm.nih.gov/30006369/$c9srcu1$)
  )
    else sources
  end
where slug = 'olive-oil-for-butter'
  and content_review_status = 'draft'
  and (
    instructions ilike '%placeholder%'
    or instructions = $c9seed$DRAFT, needs review. Use olive oil where you would have used butter. Keep taking prescribed medicines. Do not stop or change them.$c9seed$
  );

-- Challenge 10. Take an Alcohol Break
-- New draft. It is not listed and its instructions are not approved.
insert into public.missions (
  slug, name, type, category, browse_rows, target_metric, instructions, how_it_works,
  duration_days, doctor_warning, science_grade, science_note, sources, status,
  content_review_status, content_review_label
)
select
  'take-an-alcohol-break',
  $m10name$Take an Alcohol Break$m10name$,
  'science_backed',
  'lifestyle',
  '{}',
  'blood_pressure',
  $m10ins$If you already drink alcohol and can safely take a break, try a month without it and see what happens to your home blood pressure.

If it is safe for you, take a 30-day alcohol break. Get medical guidance before cutting back if withdrawal is possible.

A review of 36 trials found that the blood pressure change depended on how much people drank at the start. For people drinking roughly 2½ U.S. standard drinks a day, cutting back to nearly zero lowered the top number by about 1.2 millimeters of mercury (mmHg) and the bottom by 1.1 mmHg on average. The review found no clear drop in the lightest-drinking group.

If you drink heavily most days or have felt shaky or sweaty when alcohol wears off, get medical advice before trying an alcohol-free day. If it’s safe for you to take a break, aim for zero alcoholic drinks each day for 30 days. At the time you’d usually pour a drink, pour something you enjoy, such as iced tea with lemon or a drink labeled 0.0% alcohol.

Chill your favorite alcohol-free drink before dinner so it’s ready when you want it.

Decide on your order before meeting friends. “Soda with lime, please” is all you need to say.

If you have a drink one day, record it honestly. That entry still helps you understand your pattern.

Log how many U.S. standard drinks you have each day, including zero. One is about 12 oz of 5% beer, 5 oz of 12% wine, or 1½ oz of 40% spirits. Compare a seven-day home blood pressure average from before the challenge, if available, with the final seven days. Use an upper-arm cuff after five quiet minutes. Take two readings one minute apart each morning and evening.

Withdrawal is the body’s reaction when someone who depends on alcohol cuts back. It can be dangerous. If you have had withdrawal before or need a drink to steady yourself, get a medical plan before changing how much you drink. Get urgent medical advice for shaking or sweating after stopping. Call emergency services for a seizure, severe confusion, or seeing things that aren’t there. Alcohol can dangerously slow breathing when mixed with opioids or sedatives, such as some pain or sleep medicines. If you’re pregnant and need help stopping safely, contact your prenatal team promptly. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$m10ins$,
  $m10steps$["If you already drink alcohol and can safely take a break, try a month without it and see what happens to your home blood pressure.","If it is safe for you, take a 30-day alcohol break. Get medical guidance before cutting back if withdrawal is possible.","A review of 36 trials found that the blood pressure change depended on how much people drank at the start. For people drinking roughly 2½ U.S. standard drinks a day, cutting back to nearly zero lowered the top number by about 1.2 millimeters of mercury (mmHg) and the bottom by 1.1 mmHg on average. The review found no clear drop in the lightest-drinking group.","If you drink heavily most days or have felt shaky or sweaty when alcohol wears off, get medical advice before trying an alcohol-free day. If it’s safe for you to take a break, aim for zero alcoholic drinks each day for 30 days. At the time you’d usually pour a drink, pour something you enjoy, such as iced tea with lemon or a drink labeled 0.0% alcohol.","Chill your favorite alcohol-free drink before dinner so it’s ready when you want it.","Decide on your order before meeting friends. “Soda with lime, please” is all you need to say.","If you have a drink one day, record it honestly. That entry still helps you understand your pattern.","Log how many U.S. standard drinks you have each day, including zero. One is about 12 oz of 5% beer, 5 oz of 12% wine, or 1½ oz of 40% spirits. Compare a seven-day home blood pressure average from before the challenge, if available, with the final seven days. Use an upper-arm cuff after five quiet minutes. Take two readings one minute apart each morning and evening.","Keep taking prescribed medicines. Do not stop or change them."]$m10steps$::jsonb,
  30,
  $m10warn$Withdrawal is the body’s reaction when someone who depends on alcohol cuts back. It can be dangerous. If you have had withdrawal before or need a drink to steady yourself, get a medical plan before changing how much you drink. Get urgent medical advice for shaking or sweating after stopping. Call emergency services for a seizure, severe confusion, or seeing things that aren’t there. Alcohol can dangerously slow breathing when mixed with opioids or sedatives, such as some pain or sleep medicines. If you’re pregnant and need help stopping safely, contact your prenatal team promptly. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$m10warn$,
  'not_yet_studied',
  'DRAFT, needs review.',
  jsonb_build_array(
    jsonb_build_object('label', $m10srcl0$Roerecke M, Kaczorowski J, Tobe SW, et al. 2017. PMID 29253389$m10srcl0$, 'url', $m10srcu0$https://pubmed.ncbi.nlm.nih.gov/29253389/$m10srcu0$),
    jsonb_build_object('label', $m10srcl1$American Society of Addiction Medicine. 2020. PMID 32511109$m10srcl1$, 'url', $m10srcu1$https://pubmed.ncbi.nlm.nih.gov/32511109/$m10srcu1$)
  ),
  'draft',
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.missions where slug = 'take-an-alcohol-break'
);

update public.missions
set
  instructions = $m10insb$If you already drink alcohol and can safely take a break, try a month without it and see what happens to your home blood pressure.

If it is safe for you, take a 30-day alcohol break. Get medical guidance before cutting back if withdrawal is possible.

A review of 36 trials found that the blood pressure change depended on how much people drank at the start. For people drinking roughly 2½ U.S. standard drinks a day, cutting back to nearly zero lowered the top number by about 1.2 millimeters of mercury (mmHg) and the bottom by 1.1 mmHg on average. The review found no clear drop in the lightest-drinking group.

If you drink heavily most days or have felt shaky or sweaty when alcohol wears off, get medical advice before trying an alcohol-free day. If it’s safe for you to take a break, aim for zero alcoholic drinks each day for 30 days. At the time you’d usually pour a drink, pour something you enjoy, such as iced tea with lemon or a drink labeled 0.0% alcohol.

Chill your favorite alcohol-free drink before dinner so it’s ready when you want it.

Decide on your order before meeting friends. “Soda with lime, please” is all you need to say.

If you have a drink one day, record it honestly. That entry still helps you understand your pattern.

Log how many U.S. standard drinks you have each day, including zero. One is about 12 oz of 5% beer, 5 oz of 12% wine, or 1½ oz of 40% spirits. Compare a seven-day home blood pressure average from before the challenge, if available, with the final seven days. Use an upper-arm cuff after five quiet minutes. Take two readings one minute apart each morning and evening.

Withdrawal is the body’s reaction when someone who depends on alcohol cuts back. It can be dangerous. If you have had withdrawal before or need a drink to steady yourself, get a medical plan before changing how much you drink. Get urgent medical advice for shaking or sweating after stopping. Call emergency services for a seizure, severe confusion, or seeing things that aren’t there. Alcohol can dangerously slow breathing when mixed with opioids or sedatives, such as some pain or sleep medicines. If you’re pregnant and need help stopping safely, contact your prenatal team promptly. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$m10insb$,
  how_it_works = $m10stepsb$["If you already drink alcohol and can safely take a break, try a month without it and see what happens to your home blood pressure.","If it is safe for you, take a 30-day alcohol break. Get medical guidance before cutting back if withdrawal is possible.","A review of 36 trials found that the blood pressure change depended on how much people drank at the start. For people drinking roughly 2½ U.S. standard drinks a day, cutting back to nearly zero lowered the top number by about 1.2 millimeters of mercury (mmHg) and the bottom by 1.1 mmHg on average. The review found no clear drop in the lightest-drinking group.","If you drink heavily most days or have felt shaky or sweaty when alcohol wears off, get medical advice before trying an alcohol-free day. If it’s safe for you to take a break, aim for zero alcoholic drinks each day for 30 days. At the time you’d usually pour a drink, pour something you enjoy, such as iced tea with lemon or a drink labeled 0.0% alcohol.","Chill your favorite alcohol-free drink before dinner so it’s ready when you want it.","Decide on your order before meeting friends. “Soda with lime, please” is all you need to say.","If you have a drink one day, record it honestly. That entry still helps you understand your pattern.","Log how many U.S. standard drinks you have each day, including zero. One is about 12 oz of 5% beer, 5 oz of 12% wine, or 1½ oz of 40% spirits. Compare a seven-day home blood pressure average from before the challenge, if available, with the final seven days. Use an upper-arm cuff after five quiet minutes. Take two readings one minute apart each morning and evening.","Keep taking prescribed medicines. Do not stop or change them."]$m10stepsb$::jsonb,
  doctor_warning = $m10warnb$Withdrawal is the body’s reaction when someone who depends on alcohol cuts back. It can be dangerous. If you have had withdrawal before or need a drink to steady yourself, get a medical plan before changing how much you drink. Get urgent medical advice for shaking or sweating after stopping. Call emergency services for a seizure, severe confusion, or seeing things that aren’t there. Alcohol can dangerously slow breathing when mixed with opioids or sedatives, such as some pain or sleep medicines. If you’re pregnant and need help stopping safely, contact your prenatal team promptly. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$m10warnb$,
  duration_days = 30,
  sources = jsonb_build_array(
    jsonb_build_object('label', $m10srcbl0$Roerecke M, Kaczorowski J, Tobe SW, et al. 2017. PMID 29253389$m10srcbl0$, 'url', $m10srcbu0$https://pubmed.ncbi.nlm.nih.gov/29253389/$m10srcbu0$),
    jsonb_build_object('label', $m10srcbl1$American Society of Addiction Medicine. 2020. PMID 32511109$m10srcbl1$, 'url', $m10srcbu1$https://pubmed.ncbi.nlm.nih.gov/32511109/$m10srcbu1$)
  ),
  status = 'draft',
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'take-an-alcohol-break'
  and status = 'draft'
  and content_review_status = 'draft'
  and (instructions ilike '%placeholder%' or instructions ilike '%DRAFT, needs review%');

insert into public.mission_conditions (mission_id, condition_id)
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = 'blood_pressure'
  where missions.slug = 'take-an-alcohol-break'
    and not exists (
      select 1 from public.mission_conditions existing
      where existing.mission_id = missions.id and existing.condition_id = conditions.id
    );

-- Challenge 11. Switch Your Cooking Salt
-- New draft. It is not listed and its instructions are not approved.
insert into public.missions (
  slug, name, type, category, browse_rows, target_metric, instructions, how_it_works,
  duration_days, doctor_warning, science_grade, science_note, sources, status,
  content_review_status, content_review_label
)
select
  'switch-your-cooking-salt',
  $m11name$Switch Your Cooking Salt$m11name$,
  'science_backed',
  'lifestyle',
  array['food_swaps'],
  'blood_pressure',
  $m11ins$If you salt food at home, a blend with less sodium and more potassium, two minerals that affect blood pressure, may help lower your readings.

If safe for everyone eating, use a suitable potassium salt blend in place of your usual cooking salt. Review kidney conditions and medicines first.

Across 19 trials that measured blood pressure, salt substitutes lowered the top number by 4.6 mmHg and the bottom number by 1.6 mmHg on average compared with regular salt. The studies used several blends and ranged from one month to five years, so your six-week result may differ.

After checking the safety guidance below, choose a packaged blend made with about 75% sodium chloride (table salt) and 25% potassium chloride. Each time you would salt food during cooking or at the table, use the same measured amount of the blend or less. There’s no daily amount you need to use. Leave meals you already enjoy unsalted as they are.

Read the ingredients and percentages. Some products sold as “salt substitutes” are nearly all potassium chloride.

Try the blend in one familiar dish first. Lemon, garlic, or herbs can help if you notice a different taste.

Label the container. When cooking for someone who needs to avoid extra potassium, add the blend only to your own serving.

Log meals where you used the blend and roughly how much you used. Compare home blood pressure averages from the seven days before you start and the last seven days. Use an upper-arm cuff that fits. After resting for five minutes, take two readings one minute apart each morning and evening.

Potassium is a mineral that helps the heart beat. Too much in the blood can disturb heart rhythm, sometimes without warning symptoms. Skip this self-guided swap if you are pregnant, have kidney disease or high blood potassium, or have been told to limit potassium. If you take potassium pills or medicines such as lisinopril, losartan, or spironolactone, ask your prescriber to review your medicines and recent blood tests before using the blend. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$m11ins$,
  $m11steps$["If you salt food at home, a blend with less sodium and more potassium, two minerals that affect blood pressure, may help lower your readings.","If safe for everyone eating, use a suitable potassium salt blend in place of your usual cooking salt. Review kidney conditions and medicines first.","Across 19 trials that measured blood pressure, salt substitutes lowered the top number by 4.6 mmHg and the bottom number by 1.6 mmHg on average compared with regular salt. The studies used several blends and ranged from one month to five years, so your six-week result may differ.","After checking the safety guidance below, choose a packaged blend made with about 75% sodium chloride (table salt) and 25% potassium chloride. Each time you would salt food during cooking or at the table, use the same measured amount of the blend or less. There’s no daily amount you need to use. Leave meals you already enjoy unsalted as they are.","Read the ingredients and percentages. Some products sold as “salt substitutes” are nearly all potassium chloride.","Try the blend in one familiar dish first. Lemon, garlic, or herbs can help if you notice a different taste.","Label the container. When cooking for someone who needs to avoid extra potassium, add the blend only to your own serving.","Log meals where you used the blend and roughly how much you used. Compare home blood pressure averages from the seven days before you start and the last seven days. Use an upper-arm cuff that fits. After resting for five minutes, take two readings one minute apart each morning and evening.","Keep taking prescribed medicines. Do not stop or change them."]$m11steps$::jsonb,
  42,
  $m11warn$Potassium is a mineral that helps the heart beat. Too much in the blood can disturb heart rhythm, sometimes without warning symptoms. Skip this self-guided swap if you are pregnant, have kidney disease or high blood potassium, or have been told to limit potassium. If you take potassium pills or medicines such as lisinopril, losartan, or spironolactone, ask your prescriber to review your medicines and recent blood tests before using the blend. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$m11warn$,
  'not_yet_studied',
  'DRAFT, needs review.',
  jsonb_build_array(
    jsonb_build_object('label', $m11srcl0$Yin X, Rodgers A, Perkovic A, et al. 2022. PMID 35945000$m11srcl0$, 'url', $m11srcu0$https://pubmed.ncbi.nlm.nih.gov/35945000/$m11srcu0$),
    jsonb_build_object('label', $m11srcl1$Neal B, Wu Y, Feng X, et al. 2021. PMID 34459569$m11srcl1$, 'url', $m11srcu1$https://pubmed.ncbi.nlm.nih.gov/34459569/$m11srcu1$),
    jsonb_build_object('label', $m11srcl2$Xu X, Zeng L, Jha V, et al. 2024. PMID 38284271$m11srcl2$, 'url', $m11srcu2$https://pubmed.ncbi.nlm.nih.gov/38284271/$m11srcu2$)
  ),
  'draft',
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.missions where slug = 'switch-your-cooking-salt'
);

update public.missions
set
  instructions = $m11insb$If you salt food at home, a blend with less sodium and more potassium, two minerals that affect blood pressure, may help lower your readings.

If safe for everyone eating, use a suitable potassium salt blend in place of your usual cooking salt. Review kidney conditions and medicines first.

Across 19 trials that measured blood pressure, salt substitutes lowered the top number by 4.6 mmHg and the bottom number by 1.6 mmHg on average compared with regular salt. The studies used several blends and ranged from one month to five years, so your six-week result may differ.

After checking the safety guidance below, choose a packaged blend made with about 75% sodium chloride (table salt) and 25% potassium chloride. Each time you would salt food during cooking or at the table, use the same measured amount of the blend or less. There’s no daily amount you need to use. Leave meals you already enjoy unsalted as they are.

Read the ingredients and percentages. Some products sold as “salt substitutes” are nearly all potassium chloride.

Try the blend in one familiar dish first. Lemon, garlic, or herbs can help if you notice a different taste.

Label the container. When cooking for someone who needs to avoid extra potassium, add the blend only to your own serving.

Log meals where you used the blend and roughly how much you used. Compare home blood pressure averages from the seven days before you start and the last seven days. Use an upper-arm cuff that fits. After resting for five minutes, take two readings one minute apart each morning and evening.

Potassium is a mineral that helps the heart beat. Too much in the blood can disturb heart rhythm, sometimes without warning symptoms. Skip this self-guided swap if you are pregnant, have kidney disease or high blood potassium, or have been told to limit potassium. If you take potassium pills or medicines such as lisinopril, losartan, or spironolactone, ask your prescriber to review your medicines and recent blood tests before using the blend. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$m11insb$,
  how_it_works = $m11stepsb$["If you salt food at home, a blend with less sodium and more potassium, two minerals that affect blood pressure, may help lower your readings.","If safe for everyone eating, use a suitable potassium salt blend in place of your usual cooking salt. Review kidney conditions and medicines first.","Across 19 trials that measured blood pressure, salt substitutes lowered the top number by 4.6 mmHg and the bottom number by 1.6 mmHg on average compared with regular salt. The studies used several blends and ranged from one month to five years, so your six-week result may differ.","After checking the safety guidance below, choose a packaged blend made with about 75% sodium chloride (table salt) and 25% potassium chloride. Each time you would salt food during cooking or at the table, use the same measured amount of the blend or less. There’s no daily amount you need to use. Leave meals you already enjoy unsalted as they are.","Read the ingredients and percentages. Some products sold as “salt substitutes” are nearly all potassium chloride.","Try the blend in one familiar dish first. Lemon, garlic, or herbs can help if you notice a different taste.","Label the container. When cooking for someone who needs to avoid extra potassium, add the blend only to your own serving.","Log meals where you used the blend and roughly how much you used. Compare home blood pressure averages from the seven days before you start and the last seven days. Use an upper-arm cuff that fits. After resting for five minutes, take two readings one minute apart each morning and evening.","Keep taking prescribed medicines. Do not stop or change them."]$m11stepsb$::jsonb,
  doctor_warning = $m11warnb$Potassium is a mineral that helps the heart beat. Too much in the blood can disturb heart rhythm, sometimes without warning symptoms. Skip this self-guided swap if you are pregnant, have kidney disease or high blood potassium, or have been told to limit potassium. If you take potassium pills or medicines such as lisinopril, losartan, or spironolactone, ask your prescriber to review your medicines and recent blood tests before using the blend. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$m11warnb$,
  duration_days = 42,
  sources = jsonb_build_array(
    jsonb_build_object('label', $m11srcbl0$Yin X, Rodgers A, Perkovic A, et al. 2022. PMID 35945000$m11srcbl0$, 'url', $m11srcbu0$https://pubmed.ncbi.nlm.nih.gov/35945000/$m11srcbu0$),
    jsonb_build_object('label', $m11srcbl1$Neal B, Wu Y, Feng X, et al. 2021. PMID 34459569$m11srcbl1$, 'url', $m11srcbu1$https://pubmed.ncbi.nlm.nih.gov/34459569/$m11srcbu1$),
    jsonb_build_object('label', $m11srcbl2$Xu X, Zeng L, Jha V, et al. 2024. PMID 38284271$m11srcbl2$, 'url', $m11srcbu2$https://pubmed.ncbi.nlm.nih.gov/38284271/$m11srcbu2$)
  ),
  status = 'draft',
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'switch-your-cooking-salt'
  and status = 'draft'
  and content_review_status = 'draft'
  and (instructions ilike '%placeholder%' or instructions ilike '%DRAFT, needs review%');

insert into public.mission_conditions (mission_id, condition_id)
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = 'blood_pressure'
  where missions.slug = 'switch-your-cooking-salt'
    and not exists (
      select 1 from public.mission_conditions existing
      where existing.mission_id = missions.id and existing.condition_id = conditions.id
    );

-- Challenge 12. Try the Portfolio Diet
-- New draft. It is not listed and its instructions are not approved.
insert into public.missions (
  slug, name, type, category, browse_rows, target_metric, instructions, how_it_works,
  duration_days, doctor_warning, science_grade, science_note, sources, status,
  content_review_status, content_review_label
)
select
  'try-the-portfolio-diet',
  $m12name$Try the Portfolio Diet$m12name$,
  'science_backed',
  'lifestyle',
  array['food_swaps'],
  'ldl',
  $m12ins$The Portfolio diet combines four types of food to lower LDL cholesterol, the kind that can build up in artery walls, and may also lower blood pressure a little.

Combine gel-forming fiber, nuts, plant protein, and suitable plant sterol foods to work on LDL.

In seven study comparisons, LDL was about 17% lower with the Portfolio diet than with a comparison diet low in saturated fat, the kind found in butter and fatty meats. Blood pressure averaged about 1.8 mmHg lower on the top number and 1.4 mmHg lower on the bottom. In a six-month trial where people chose their own food, LDL fell about 13–14% from the start with Portfolio advice and 3% with standard low-fat advice.

Build toward these four daily targets across meals and snacks. The amounts are for someone eating about 2,000 calories a day. Use the foods to replace what you usually eat, such as butter or fatty meat.

45 g of nuts — About 1½ ounces of unsalted nuts. Split them between a snack and a meal.

45 g of plant protein — Try soy milk at breakfast and tofu at lunch or dinner. Beans and lentils can also contribute. Count the grams of protein on the label.

20 g of gel-forming fiber — This type of fiber thickens in water. Work up to the total across meals, using foods such as oats at breakfast and beans or barley later. If you already use psyllium, count its gel-forming fiber toward this total.

2 g of plant sterols — These plant compounds reduce how much cholesterol your gut absorbs. Choose a food with added sterols, such as a fortified spread. If a serving has 1 g, have one with lunch and one with dinner.

If you already do the oat or bean challenge, count those foods toward today’s targets.

For an easy lunch, combine leftover barley, beans, vegetables, and a handful of your measured nuts.

If your oats provide 3 g of beta-glucan, the gel-forming fiber in oats, log 3 g toward the 20 g fiber goal. If the label gives only total fiber, a dietitian can help estimate the gel-forming share.

Log each of the four amounts daily and mark estimates. Compare LDL before you start with your result near day 42 or at your next planned cholesterol test. Compare home blood pressure averages for the seven days before you start and the final seven days. After five quiet minutes, take two upper-arm readings one minute apart each morning and evening.

Add fiber slowly to ease gas or bloating. If using psyllium, follow the label dose and mix each dose with at least 8 ounces of water. Keep it at least two hours from medicines taken by mouth and ask your pharmacist if you need a longer gap. If you have a nut or soy allergy or a prescribed kidney diet, ask for safe substitutions. Avoid foods with added plant sterols during pregnancy or breastfeeding, or if you have sitosterolemia, a rare condition that causes plant sterols to build up. If you take the thyroid medicine levothyroxine, ask your pharmacist how to space it from soy and high-fiber meals. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$m12ins$,
  $m12steps$["The Portfolio diet combines four types of food to lower LDL cholesterol, the kind that can build up in artery walls, and may also lower blood pressure a little.","Combine gel-forming fiber, nuts, plant protein, and suitable plant sterol foods to work on LDL.","In seven study comparisons, LDL was about 17% lower with the Portfolio diet than with a comparison diet low in saturated fat, the kind found in butter and fatty meats. Blood pressure averaged about 1.8 mmHg lower on the top number and 1.4 mmHg lower on the bottom. In a six-month trial where people chose their own food, LDL fell about 13–14% from the start with Portfolio advice and 3% with standard low-fat advice.","Build toward these four daily targets across meals and snacks. The amounts are for someone eating about 2,000 calories a day. Use the foods to replace what you usually eat, such as butter or fatty meat.","45 g of nuts — About 1½ ounces of unsalted nuts. Split them between a snack and a meal.","45 g of plant protein — Try soy milk at breakfast and tofu at lunch or dinner. Beans and lentils can also contribute. Count the grams of protein on the label.","20 g of gel-forming fiber — This type of fiber thickens in water. Work up to the total across meals, using foods such as oats at breakfast and beans or barley later. If you already use psyllium, count its gel-forming fiber toward this total.","2 g of plant sterols — These plant compounds reduce how much cholesterol your gut absorbs. Choose a food with added sterols, such as a fortified spread. If a serving has 1 g, have one with lunch and one with dinner.","If you already do the oat or bean challenge, count those foods toward today’s targets.","For an easy lunch, combine leftover barley, beans, vegetables, and a handful of your measured nuts.","If your oats provide 3 g of beta-glucan, the gel-forming fiber in oats, log 3 g toward the 20 g fiber goal. If the label gives only total fiber, a dietitian can help estimate the gel-forming share.","Log each of the four amounts daily and mark estimates. Compare LDL before you start with your result near day 42 or at your next planned cholesterol test. Compare home blood pressure averages for the seven days before you start and the final seven days. After five quiet minutes, take two upper-arm readings one minute apart each morning and evening.","Keep taking prescribed medicines. Do not stop or change them."]$m12steps$::jsonb,
  42,
  $m12warn$Add fiber slowly to ease gas or bloating. If using psyllium, follow the label dose and mix each dose with at least 8 ounces of water. Keep it at least two hours from medicines taken by mouth and ask your pharmacist if you need a longer gap. If you have a nut or soy allergy or a prescribed kidney diet, ask for safe substitutions. Avoid foods with added plant sterols during pregnancy or breastfeeding, or if you have sitosterolemia, a rare condition that causes plant sterols to build up. If you take the thyroid medicine levothyroxine, ask your pharmacist how to space it from soy and high-fiber meals. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$m12warn$,
  'not_yet_studied',
  'DRAFT, needs review.',
  jsonb_build_array(
    jsonb_build_object('label', $m12srcl0$Chiavaroli L, Nishi SK, Khan TA, et al. 2018. PMID 29807048$m12srcl0$, 'url', $m12srcu0$https://pubmed.ncbi.nlm.nih.gov/29807048/$m12srcu0$),
    jsonb_build_object('label', $m12srcl1$Jenkins DJA, Jones PJH, Lamarche B, et al. 2011. PMID 21862744$m12srcl1$, 'url', $m12srcu1$https://pubmed.ncbi.nlm.nih.gov/21862744/$m12srcu1$),
    jsonb_build_object('label', $m12srcl2$Gylling H, Plat J, Turley S, et al. 2014. PMID 24468148$m12srcl2$, 'url', $m12srcu2$https://pubmed.ncbi.nlm.nih.gov/24468148/$m12srcu2$)
  ),
  'draft',
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.missions where slug = 'try-the-portfolio-diet'
);

update public.missions
set
  instructions = $m12insb$The Portfolio diet combines four types of food to lower LDL cholesterol, the kind that can build up in artery walls, and may also lower blood pressure a little.

Combine gel-forming fiber, nuts, plant protein, and suitable plant sterol foods to work on LDL.

In seven study comparisons, LDL was about 17% lower with the Portfolio diet than with a comparison diet low in saturated fat, the kind found in butter and fatty meats. Blood pressure averaged about 1.8 mmHg lower on the top number and 1.4 mmHg lower on the bottom. In a six-month trial where people chose their own food, LDL fell about 13–14% from the start with Portfolio advice and 3% with standard low-fat advice.

Build toward these four daily targets across meals and snacks. The amounts are for someone eating about 2,000 calories a day. Use the foods to replace what you usually eat, such as butter or fatty meat.

45 g of nuts — About 1½ ounces of unsalted nuts. Split them between a snack and a meal.

45 g of plant protein — Try soy milk at breakfast and tofu at lunch or dinner. Beans and lentils can also contribute. Count the grams of protein on the label.

20 g of gel-forming fiber — This type of fiber thickens in water. Work up to the total across meals, using foods such as oats at breakfast and beans or barley later. If you already use psyllium, count its gel-forming fiber toward this total.

2 g of plant sterols — These plant compounds reduce how much cholesterol your gut absorbs. Choose a food with added sterols, such as a fortified spread. If a serving has 1 g, have one with lunch and one with dinner.

If you already do the oat or bean challenge, count those foods toward today’s targets.

For an easy lunch, combine leftover barley, beans, vegetables, and a handful of your measured nuts.

If your oats provide 3 g of beta-glucan, the gel-forming fiber in oats, log 3 g toward the 20 g fiber goal. If the label gives only total fiber, a dietitian can help estimate the gel-forming share.

Log each of the four amounts daily and mark estimates. Compare LDL before you start with your result near day 42 or at your next planned cholesterol test. Compare home blood pressure averages for the seven days before you start and the final seven days. After five quiet minutes, take two upper-arm readings one minute apart each morning and evening.

Add fiber slowly to ease gas or bloating. If using psyllium, follow the label dose and mix each dose with at least 8 ounces of water. Keep it at least two hours from medicines taken by mouth and ask your pharmacist if you need a longer gap. If you have a nut or soy allergy or a prescribed kidney diet, ask for safe substitutions. Avoid foods with added plant sterols during pregnancy or breastfeeding, or if you have sitosterolemia, a rare condition that causes plant sterols to build up. If you take the thyroid medicine levothyroxine, ask your pharmacist how to space it from soy and high-fiber meals. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$m12insb$,
  how_it_works = $m12stepsb$["The Portfolio diet combines four types of food to lower LDL cholesterol, the kind that can build up in artery walls, and may also lower blood pressure a little.","Combine gel-forming fiber, nuts, plant protein, and suitable plant sterol foods to work on LDL.","In seven study comparisons, LDL was about 17% lower with the Portfolio diet than with a comparison diet low in saturated fat, the kind found in butter and fatty meats. Blood pressure averaged about 1.8 mmHg lower on the top number and 1.4 mmHg lower on the bottom. In a six-month trial where people chose their own food, LDL fell about 13–14% from the start with Portfolio advice and 3% with standard low-fat advice.","Build toward these four daily targets across meals and snacks. The amounts are for someone eating about 2,000 calories a day. Use the foods to replace what you usually eat, such as butter or fatty meat.","45 g of nuts — About 1½ ounces of unsalted nuts. Split them between a snack and a meal.","45 g of plant protein — Try soy milk at breakfast and tofu at lunch or dinner. Beans and lentils can also contribute. Count the grams of protein on the label.","20 g of gel-forming fiber — This type of fiber thickens in water. Work up to the total across meals, using foods such as oats at breakfast and beans or barley later. If you already use psyllium, count its gel-forming fiber toward this total.","2 g of plant sterols — These plant compounds reduce how much cholesterol your gut absorbs. Choose a food with added sterols, such as a fortified spread. If a serving has 1 g, have one with lunch and one with dinner.","If you already do the oat or bean challenge, count those foods toward today’s targets.","For an easy lunch, combine leftover barley, beans, vegetables, and a handful of your measured nuts.","If your oats provide 3 g of beta-glucan, the gel-forming fiber in oats, log 3 g toward the 20 g fiber goal. If the label gives only total fiber, a dietitian can help estimate the gel-forming share.","Log each of the four amounts daily and mark estimates. Compare LDL before you start with your result near day 42 or at your next planned cholesterol test. Compare home blood pressure averages for the seven days before you start and the final seven days. After five quiet minutes, take two upper-arm readings one minute apart each morning and evening.","Keep taking prescribed medicines. Do not stop or change them."]$m12stepsb$::jsonb,
  doctor_warning = $m12warnb$Add fiber slowly to ease gas or bloating. If using psyllium, follow the label dose and mix each dose with at least 8 ounces of water. Keep it at least two hours from medicines taken by mouth and ask your pharmacist if you need a longer gap. If you have a nut or soy allergy or a prescribed kidney diet, ask for safe substitutions. Avoid foods with added plant sterols during pregnancy or breastfeeding, or if you have sitosterolemia, a rare condition that causes plant sterols to build up. If you take the thyroid medicine levothyroxine, ask your pharmacist how to space it from soy and high-fiber meals. Check with your doctor before starting if you take medication or have a chronic condition. Keep taking prescribed medicines. Do not stop or change them.$m12warnb$,
  duration_days = 42,
  sources = jsonb_build_array(
    jsonb_build_object('label', $m12srcbl0$Chiavaroli L, Nishi SK, Khan TA, et al. 2018. PMID 29807048$m12srcbl0$, 'url', $m12srcbu0$https://pubmed.ncbi.nlm.nih.gov/29807048/$m12srcbu0$),
    jsonb_build_object('label', $m12srcbl1$Jenkins DJA, Jones PJH, Lamarche B, et al. 2011. PMID 21862744$m12srcbl1$, 'url', $m12srcbu1$https://pubmed.ncbi.nlm.nih.gov/21862744/$m12srcbu1$),
    jsonb_build_object('label', $m12srcbl2$Gylling H, Plat J, Turley S, et al. 2014. PMID 24468148$m12srcbl2$, 'url', $m12srcbu2$https://pubmed.ncbi.nlm.nih.gov/24468148/$m12srcbu2$)
  ),
  status = 'draft',
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = 'try-the-portfolio-diet'
  and status = 'draft'
  and content_review_status = 'draft'
  and (instructions ilike '%placeholder%' or instructions ilike '%DRAFT, needs review%');

insert into public.mission_conditions (mission_id, condition_id)
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = 'blood_pressure'
  where missions.slug = 'try-the-portfolio-diet'
    and not exists (
      select 1 from public.mission_conditions existing
      where existing.mission_id = missions.id and existing.condition_id = conditions.id
    )
  union all
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = 'cholesterol'
  where missions.slug = 'try-the-portfolio-diet'
    and not exists (
      select 1 from public.mission_conditions existing
      where existing.mission_id = missions.id and existing.condition_id = conditions.id
    );

notify pgrst, 'reload schema';

select slug, published, content_review_status
from public.articles
where slug in (
  'how-ldl-leads-to-plaque-in-your-arteries',
  'your-lipid-panel-decoded',
  'what-blood-pressure-numbers-mean',
  'measuring-bp-at-home',
  'how-to-average-a-week-of-blood-pressure-readings',
  'sodium-and-blood-pressure',
  'how-to-spot-the-lower-sodium-choice-on-a-label',
  'is-potassium-salt-a-good-fit-for-your-kitchen',
  'dash-style-eating',
  'order-a-lower-sodium-meal-you-still-look-forward-to',
  'walking-for-blood-pressure',
  'strength-training-for-blood-pressure-one-set-at-a-time',
  'alcohol-and-blood-pressure-what-changes-when-you-cut-back',
  'soluble-fiber-and-ldl',
  'taking-psyllium-for-ldl-dose-water-and-timing',
  'do-your-oats-have-enough-beta-glucan',
  'a-scoop-of-beans-for-ldl-without-rushing-your-gut',
  'lowering-saturated-fat-what-takes-its-place',
  'olive-canola-or-coconut-pick-a-cooking-fat-for-the-job',
  'why-french-press-coffee-raises-ldl',
  'nuts-and-soy-two-practical-swaps-for-ldl',
  'plant-sterols-and-ldl',
  'the-portfolio-diet-four-ways-to-work-on-ldl',
  'did-your-challenge-work-read-your-own-results-fairly'
)
order by slug;

select slug, status, content_review_status
from public.missions
where slug in (
  'psyllium-10g-a-day',
  'build-a-dash-plate',
  '30-minute-daily-walk',
  'switch-to-filtered-coffee',
  'cut-sodium',
  'oats-every-morning',
  'lift-twice-a-week',
  'add-a-scoop-of-beans',
  'olive-oil-for-butter',
  'take-an-alcohol-break',
  'switch-your-cooking-salt',
  'try-the-portfolio-diet'
)
order by slug;
