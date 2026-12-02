-- Challenge instructions from collective-proof-learn-site/challenges.md.
-- Testing project id starts with mwxc and ends with kiyv.
-- Paste this whole file into the SQL editor and click Run with nothing highlighted.
-- Safe to re-run. It does not publish and it does not approve.
--
-- Replaces a challenge script only while content_review_status is still draft
-- and the instructions are still the original placeholder or the earlier
-- learn-site draft from 20261130210000_learn_site_copy.sql.
-- An admin-approved instruction is left as it is.
-- New challenges are inserted as drafts (status draft, review draft), so they
-- stay off the challenge list.
-- Existing challenges keep their current status. This file does not list them
-- and does not approve them.
--
-- The challenge page reads the instructions text. An admin or moderator can
-- read the filled script on the challenge page. Other members see it after
-- the copy is approved. Placeholder sentences that still start with
-- "DRAFT, needs review" stay hidden. This file does not approve the copy.

-- Stir In Psyllium -> psyllium-10g-a-day
-- 42 days. Source target: Cholesterol.
do $cp1_block$
declare
  parts text[] := array[
      $cp1_p0$Add psyllium, a plant fiber that forms a gel in water, to your routine to help lower LDL cholesterol, the kind that can build up in artery walls.$cp1_p0$,
      $cp1_p1$The evidence. A review of 28 trials found that people taking psyllium had LDL levels about 13 milligrams per deciliter (mg/dL) lower on average than people in the comparison groups. The typical dose was about 10 grams a day, and each trial lasted at least three weeks.$cp1_p1$,
      $cp1_p2$Daily instructions. Start with 3.4 grams of psyllium husk at breakfast. After three comfortable days, add a lunch dose. Once two doses feel comfortable, add a dinner dose for a total of 10.2 grams a day. For each dose, stir the powder into at least 8 ounces of water, or more if the label directs. Drink it right away.$cp1_p2$,
      $cp1_p3$Tips for success. Check the label for grams of psyllium husk. A 5-gram scoop of flavored powder may contain less than 5 grams of husk.$cp1_p3$,
      $cp1_p4$Keep a glass and measuring scoop together where you eat.$cp1_p4$,
      $cp1_p5$If you feel bloated, give yourself a few extra days at the dose you tolerate before increasing it.$cp1_p5$,
      $cp1_p6$How to track it. Log grams taken and any stomach symptoms each day. Compare LDL on a cholesterol blood test before you start and near day 42, if that fits your care plan. Otherwise, use your next planned test and record its date.$cp1_p6$,
      $cp1_p7$Safety. Dry psyllium can cause choking. Avoid it if you have trouble swallowing, a bowel blockage, or a psyllium allergy. Gas or bloating can occur. If you're pregnant or have a fluid limit, ask whether this plan fits. Keep psyllium at least two hours away from medicines you take by mouth. Ask your pharmacist if yours needs a longer gap. Check with your doctor before starting if you take medication or have a chronic condition.$cp1_p7$,
      $cp1_p8$Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp1_p8$,
      $cp1_p9$Sources. Jovanovski E, Yashpal S, Komishon A, et al. Effect of psyllium (Plantago ovata) fiber on LDL cholesterol and alternative lipid targets, non-HDL cholesterol and apolipoprotein B: a systematic review and meta-analysis of randomized controlled trials. American Journal of Clinical Nutrition. 2018. PMID 30239559. https://pubmed.ncbi.nlm.nih.gov/30239559/$cp1_p9$,
      $cp1_p10$Anderson JW, Zettwoch N, Feldman T, et al. Cholesterol-lowering effects of psyllium hydrophilic mucilloid for hypercholesterolemic men. Archives of Internal Medicine. 1988. PMID 3277558. https://pubmed.ncbi.nlm.nih.gov/3277558/$cp1_p10$
  ];
  new_instructions text;
  new_steps jsonb;
  new_warning text := $cp1_warn$Dry psyllium can cause choking. Avoid it if you have trouble swallowing, a bowel blockage, or a psyllium allergy. Gas or bloating can occur. If you're pregnant or have a fluid limit, ask whether this plan fits. Keep psyllium at least two hours away from medicines you take by mouth. Ask your pharmacist if yours needs a longer gap. Check with your doctor before starting if you take medication or have a chronic condition. Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp1_warn$;
  new_sources jsonb := jsonb_build_array(
      jsonb_build_object('label', $cp1_sl0$Jovanovski E, Yashpal S, Komishon A, et al. Effect of psyllium (Plantago ovata) fiber on LDL cholesterol and alternative lipid targets, non-HDL cholesterol and apolipoprotein B: a systematic review and meta-analysis of randomized controlled trials. American Journal of Clinical Nutrition. 2018. PMID 30239559$cp1_sl0$, 'url', $cp1_su0$https://pubmed.ncbi.nlm.nih.gov/30239559/$cp1_su0$),
      jsonb_build_object('label', $cp1_sl1$Anderson JW, Zettwoch N, Feldman T, et al. Cholesterol-lowering effects of psyllium hydrophilic mucilloid for hypercholesterolemic men. Archives of Internal Medicine. 1988. PMID 3277558$cp1_sl1$, 'url', $cp1_su1$https://pubmed.ncbi.nlm.nih.gov/3277558/$cp1_su1$)
  );
begin
  new_instructions := array_to_string(parts, E'\n\n');
  new_steps := to_jsonb(parts);

  update public.missions
  set
    instructions = new_instructions,
    how_it_works = new_steps,
    doctor_warning = new_warning,
    duration_days = 42,
    sources = new_sources
  where missions.slug = $cp1_where_slug$psyllium-10g-a-day$cp1_where_slug$
    and missions.content_review_status = 'draft'
    and (
      
missions.instructions ilike '%placeholder%'      or missions.instructions = $cp1_seed$DRAFT, needs review. Take 10 g of psyllium a day with water, often split across meals. Take other medicines a couple of hours apart. Keep taking prescribed medicines. Do not stop or change them.$cp1_seed$      or missions.instructions = $cp1_prev0$Add psyllium, a plant fiber that forms a gel in water, to your routine to help lower LDL cholesterol, the kind that can build up in artery walls.

Use labeled doses of psyllium husk with a full glass of liquid. Check swallowing safety and medicine timing first.

A review of 28 trials found that people taking psyllium had LDL levels about 13 milligrams per deciliter (mg/dL) lower on average than people in the comparison groups. The typical dose was about 10 grams a day, and each trial lasted at least three weeks.

Start with 3.4 grams of psyllium husk at breakfast. After three comfortable days, add a lunch dose. Once two doses feel comfortable, add a dinner dose for a total of 10.2 grams a day. For each dose, stir the powder into at least 8 ounces of water, or more if the label directs. Drink it right away.

Check the label for grams of psyllium husk. A 5-gram scoop of flavored powder may contain less than 5 grams of husk.

Keep a glass and measuring scoop together where you eat.

If you feel bloated, give yourself a few extra days at the dose you tolerate before increasing it.

Log grams taken and any stomach symptoms each day. Compare LDL on a cholesterol blood test before you start and near day 42, if that fits your care plan. Otherwise, use your next planned test and record its date.

Dry psyllium can cause choking. Avoid it if you have trouble swallowing, a bowel blockage, or a psyllium allergy. Gas or bloating can occur. If you're pregnant or have a fluid limit, ask whether this plan fits. Keep psyllium at least two hours away from medicines you take by mouth. Ask your pharmacist if yours needs a longer gap. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$cp1_prev0$
    );
end
$cp1_block$;

-- Build a DASH Plate -> build-a-dash-plate
-- 42 days. Source target: Both.
do $cp2_block$
declare
  parts text[] := array[
      $cp2_p0$Try DASH (Dietary Approaches to Stop Hypertension), an eating plan for high blood pressure built around vegetables, fruit, whole grains, and low-fat dairy.$cp2_p0$,
      $cp2_p1$The evidence. In an eight-week trial that supplied people's meals, DASH lowered the top blood pressure number by 5.5 millimeters of mercury (mmHg) and the bottom number by 3 mmHg more than the comparison diet. In the same trial, LDL cholesterol, the kind that can build up in artery walls, was about 11 mg/dL lower with DASH. Participants kept their weight steady.$cp2_p1$,
      $cp2_p2$Daily instructions. For someone eating about 2,000 calories a day, aim for 4–5 servings of vegetables, 4–5 of fruit, and 2–3 of low-fat dairy across meals and snacks. A serving can be ½ cup of cooked vegetables, one medium fruit, or 1 cup of milk or yogurt. Choose whole grains most often, use olive oil in place of butter, and try beans or fish in place of fatty meat.$cp2_p2$,
      $cp2_p3$Tips for success. Frozen berries and plain frozen vegetables let you use a little at a time.$cp2_p3$,
      $cp2_p4$A cup of raw leafy greens counts as one vegetable serving.$cp2_p4$,
      $cp2_p5$For a quick lunch, top leftover brown rice with no-salt-added beans, frozen peppers, and olive oil.$cp2_p5$,
      $cp2_p6$How to track it. Log daily servings of fruit, vegetables, and dairy. Compare home blood pressure averages from the seven days before you start and the final seven days. Use an upper-arm cuff that fits, sit quietly for five minutes, and take two readings one minute apart each morning and evening. Record your starting LDL and your result near day 42 or at your next planned cholesterol test.$cp2_p6$,
      $cp2_p7$Safety. Adding fiber quickly can cause gas. Potassium is a mineral in many fruits and vegetables. If you have kidney disease, high potassium, or a prescribed potassium limit, get a plan tailored to you first. Ask about safe portions if you take a medicine that can raise potassium, such as spironolactone. If you take warfarin, a blood thinner, keep leafy greens consistent and tell your care team before a big change. Check with your doctor before starting if you take medication or have a chronic condition.$cp2_p7$,
      $cp2_p8$Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp2_p8$,
      $cp2_p9$Sources. Appel LJ, Moore TJ, Obarzanek E, et al. A clinical trial of the effects of dietary patterns on blood pressure. New England Journal of Medicine. 1997. PMID 9099655. https://pubmed.ncbi.nlm.nih.gov/9099655/$cp2_p9$,
      $cp2_p10$Obarzanek E, Sacks FM, Vollmer WM, et al. Effects on blood lipids of a blood pressure-lowering diet: the Dietary Approaches to Stop Hypertension (DASH) Trial. American Journal of Clinical Nutrition. 2001. PMID 11451721. https://pubmed.ncbi.nlm.nih.gov/11451721/$cp2_p10$,
      $cp2_p11$Muntner P, Shimbo D, Carey RM, et al. Measurement of blood pressure in humans: a scientific statement from the American Heart Association. Hypertension. 2019. PMID 30827125. https://pubmed.ncbi.nlm.nih.gov/30827125/$cp2_p11$
  ];
  new_instructions text;
  new_steps jsonb;
  new_warning text := $cp2_warn$Adding fiber quickly can cause gas. Potassium is a mineral in many fruits and vegetables. If you have kidney disease, high potassium, or a prescribed potassium limit, get a plan tailored to you first. Ask about safe portions if you take a medicine that can raise potassium, such as spironolactone. If you take warfarin, a blood thinner, keep leafy greens consistent and tell your care team before a big change. Check with your doctor before starting if you take medication or have a chronic condition. Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp2_warn$;
  new_sources jsonb := jsonb_build_array(
      jsonb_build_object('label', $cp2_sl0$Appel LJ, Moore TJ, Obarzanek E, et al. A clinical trial of the effects of dietary patterns on blood pressure. New England Journal of Medicine. 1997. PMID 9099655$cp2_sl0$, 'url', $cp2_su0$https://pubmed.ncbi.nlm.nih.gov/9099655/$cp2_su0$),
      jsonb_build_object('label', $cp2_sl1$Obarzanek E, Sacks FM, Vollmer WM, et al. Effects on blood lipids of a blood pressure-lowering diet: the Dietary Approaches to Stop Hypertension (DASH) Trial. American Journal of Clinical Nutrition. 2001. PMID 11451721$cp2_sl1$, 'url', $cp2_su1$https://pubmed.ncbi.nlm.nih.gov/11451721/$cp2_su1$),
      jsonb_build_object('label', $cp2_sl2$Muntner P, Shimbo D, Carey RM, et al. Measurement of blood pressure in humans: a scientific statement from the American Heart Association. Hypertension. 2019. PMID 30827125$cp2_sl2$, 'url', $cp2_su2$https://pubmed.ncbi.nlm.nih.gov/30827125/$cp2_su2$)
  );
begin
  new_instructions := array_to_string(parts, E'\n\n');
  new_steps := to_jsonb(parts);

  update public.missions
  set
    instructions = new_instructions,
    how_it_works = new_steps,
    doctor_warning = new_warning,
    duration_days = 42,
    sources = new_sources
  where missions.slug = $cp2_where_slug$build-a-dash-plate$cp2_where_slug$
    and missions.content_review_status = 'draft'
    and (
      
missions.instructions ilike '%placeholder%'      or missions.instructions = $cp2_prev0$Try DASH (Dietary Approaches to Stop Hypertension), an eating plan for high blood pressure built around vegetables, fruit, whole grains, and low-fat dairy.

Build meals around vegetables, fruit, whole grains, and low-fat dairy or suitable alternatives.

In an eight-week trial that supplied people's meals, DASH lowered the top blood pressure number by 5.5 millimeters of mercury (mmHg) and the bottom number by 3 mmHg more than the comparison diet. In the same trial, LDL cholesterol, the kind that can build up in artery walls, was about 11 mg/dL lower with DASH. Participants kept their weight steady.

For someone eating about 2,000 calories a day, aim for 4–5 servings of vegetables, 4–5 of fruit, and 2–3 of low-fat dairy across meals and snacks. A serving can be ½ cup of cooked vegetables, one medium fruit, or 1 cup of milk or yogurt. Choose whole grains most often, use olive oil in place of butter, and try beans or fish in place of fatty meat.

Frozen berries and plain frozen vegetables let you use a little at a time.

A cup of raw leafy greens counts as one vegetable serving.

For a quick lunch, top leftover brown rice with no-salt-added beans, frozen peppers, and olive oil.

Log daily servings of fruit, vegetables, and dairy. Compare home blood pressure averages from the seven days before you start and the final seven days. Use an upper-arm cuff that fits, sit quietly for five minutes, and take two readings one minute apart each morning and evening. Record your starting LDL and your result near day 42 or at your next planned cholesterol test.

Adding fiber quickly can cause gas. Potassium is a mineral in many fruits and vegetables. If you have kidney disease, high potassium, or a prescribed potassium limit, get a plan tailored to you first. Ask about safe portions if you take a medicine that can raise potassium, such as spironolactone. If you take warfarin, a blood thinner, keep leafy greens consistent and tell your care team before a big change. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$cp2_prev0$
    );

  insert into public.missions (
    slug, name, type, category, browse_rows, target_metric, instructions, how_it_works,
    duration_days, doctor_warning, science_grade, science_note, sources, status,
    content_review_status, content_review_label
  )
  select
    $cp2_slug$build-a-dash-plate$cp2_slug$,
    $cp2_name$Build a DASH Plate$cp2_name$,
    'science_backed',
    $cp2_category$lifestyle$cp2_category$,
    array[$cp2_browse_row_0$food_swaps$cp2_browse_row_0$],
    $cp2_metric$blood_pressure$cp2_metric$,
    new_instructions,
    new_steps,
    42,
    new_warning,
    'not_yet_studied',
    $cp2_note$DRAFT, needs review.$cp2_note$,
    new_sources,
    'draft',
    'draft',
    $cp2_label$DRAFT, needs review$cp2_label$
  where not exists (
    select 1 from public.missions where slug = $cp2_slug_exists$build-a-dash-plate$cp2_slug_exists$
  );

  insert into public.mission_conditions (mission_id, condition_id)
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = $cp2_cond_0$blood_pressure$cp2_cond_0$
  where missions.slug = $cp2_slug_cond_0$build-a-dash-plate$cp2_slug_cond_0$
    and not exists (
      select 1
      from public.mission_conditions existing
      where existing.mission_id = missions.id
        and existing.condition_id = conditions.id
    );

  insert into public.mission_conditions (mission_id, condition_id)
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = $cp2_cond_1$cholesterol$cp2_cond_1$
  where missions.slug = $cp2_slug_cond_1$build-a-dash-plate$cp2_slug_cond_1$
    and not exists (
      select 1
      from public.mission_conditions existing
      where existing.mission_id = missions.id
        and existing.condition_id = conditions.id
    );
end
$cp2_block$;

-- Take a Brisk Walk -> 30-minute-daily-walk
-- 42 days. Source target: Blood pressure.
do $cp3_block$
declare
  parts text[] := array[
      $cp3_p0$Turn a short walk after lunch or dinner into a regular habit that can lower your resting blood pressure.$cp3_p0$,
      $cp3_p1$The evidence. A review of 73 trials found that walking lowered blood pressure by an average of 4 mmHg on the top number and 2 mmHg on the bottom, compared with no walking program. People walked about 150 minutes a week, and programs averaged 15 weeks, so six weeks is an early check on your progress.$cp3_p1$,
      $cp3_p2$Daily instructions. Pick five days each week. Start with 10 comfortable minutes per walk. As that gets easier, add about five minutes at a time and work up to 30 brisk minutes on each walking day. Choose a pace where you can talk but singing is hard. Add a few easy minutes at the start and finish. Use the other two days for rest or easy movement.$cp3_p2$,
      $cp3_p3$Tips for success. Two 15-minute walks can fit around a busy day.$cp3_p3$,
      $cp3_p4$Pick an indoor route for days when it is too hot or wet outside.$cp3_p4$,
      $cp3_p5$Invite someone along. Conversation can help you find a pace you can keep.$cp3_p5$,
      $cp3_p6$How to track it. Log minutes walked and how many felt brisk. Mark planned rest days. Compare home blood pressure averages for the week before day 1 and the final week. Use an upper-arm cuff after five minutes of quiet sitting. Take two readings one minute apart each morning and evening, before exercise or caffeine, or at least 30 minutes afterward.$cp3_p6$,
      $cp3_p7$Safety. Knee soreness can happen as you build up. If you get chest discomfort with activity, recently had a heart attack, or have been told to limit exercise, get a walking plan from your care team first. Stop and seek emergency help for new chest pressure. If you use insulin, walking can lower blood sugar. Follow your usual exercise plan for checking it and carry fast-acting sugar, such as glucose tablets. Check with your doctor before starting if you take medication or have a chronic condition.$cp3_p7$,
      $cp3_p8$Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp3_p8$,
      $cp3_p9$Sources. Lee LL, Mulvaney CA, Wong YK, et al. Walking for hypertension. Cochrane Database of Systematic Reviews. 2021. PMID 33630309. https://pubmed.ncbi.nlm.nih.gov/33630309/$cp3_p9$,
      $cp3_p10$Colberg SR, Sigal RJ, Yardley JE, et al. Physical activity/exercise and diabetes: a position statement of the American Diabetes Association. Diabetes Care. 2016. PMID 27926890. https://pubmed.ncbi.nlm.nih.gov/27926890/$cp3_p10$,
      $cp3_p11$Muntner P, Shimbo D, Carey RM, et al. Measurement of blood pressure in humans: a scientific statement from the American Heart Association. Hypertension. 2019. PMID 30827125. https://pubmed.ncbi.nlm.nih.gov/30827125/$cp3_p11$
  ];
  new_instructions text;
  new_steps jsonb;
  new_warning text := $cp3_warn$Knee soreness can happen as you build up. If you get chest discomfort with activity, recently had a heart attack, or have been told to limit exercise, get a walking plan from your care team first. Stop and seek emergency help for new chest pressure. If you use insulin, walking can lower blood sugar. Follow your usual exercise plan for checking it and carry fast-acting sugar, such as glucose tablets. Check with your doctor before starting if you take medication or have a chronic condition. Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp3_warn$;
  new_sources jsonb := jsonb_build_array(
      jsonb_build_object('label', $cp3_sl0$Lee LL, Mulvaney CA, Wong YK, et al. Walking for hypertension. Cochrane Database of Systematic Reviews. 2021. PMID 33630309$cp3_sl0$, 'url', $cp3_su0$https://pubmed.ncbi.nlm.nih.gov/33630309/$cp3_su0$),
      jsonb_build_object('label', $cp3_sl1$Colberg SR, Sigal RJ, Yardley JE, et al. Physical activity/exercise and diabetes: a position statement of the American Diabetes Association. Diabetes Care. 2016. PMID 27926890$cp3_sl1$, 'url', $cp3_su1$https://pubmed.ncbi.nlm.nih.gov/27926890/$cp3_su1$),
      jsonb_build_object('label', $cp3_sl2$Muntner P, Shimbo D, Carey RM, et al. Measurement of blood pressure in humans: a scientific statement from the American Heart Association. Hypertension. 2019. PMID 30827125$cp3_sl2$, 'url', $cp3_su2$https://pubmed.ncbi.nlm.nih.gov/30827125/$cp3_su2$)
  );
begin
  new_instructions := array_to_string(parts, E'\n\n');
  new_steps := to_jsonb(parts);

  update public.missions
  set
    instructions = new_instructions,
    how_it_works = new_steps,
    doctor_warning = new_warning,
    duration_days = 42,
    sources = new_sources
  where missions.slug = $cp3_where_slug$30-minute-daily-walk$cp3_where_slug$
    and missions.content_review_status = 'draft'
    and (
      
missions.instructions ilike '%placeholder%'      or missions.instructions = $cp3_seed$DRAFT, needs review. Walk for 30 minutes on most days at a pace where you can talk but not sing. Keep taking prescribed medicines. Do not stop or change them.$cp3_seed$      or missions.instructions = $cp3_prev0$Turn a short walk after lunch or dinner into a regular habit that can lower your resting blood pressure.

Build up to 30 minutes of brisk walking on five days a week, at an effort that fits your health.

A review of 73 trials found that walking lowered blood pressure by an average of 4 mmHg on the top number and 2 mmHg on the bottom, compared with no walking program. People walked about 150 minutes a week, and programs averaged 15 weeks, so six weeks is an early check on your progress.

Pick five days each week. Start with 10 comfortable minutes per walk. As that gets easier, add about five minutes at a time and work up to 30 brisk minutes on each walking day. Choose a pace where you can talk but singing is hard. Add a few easy minutes at the start and finish. Use the other two days for rest or easy movement.

Two 15-minute walks can fit around a busy day.

Pick an indoor route for days when it is too hot or wet outside.

Invite someone along. Conversation can help you find a pace you can keep.

Log minutes walked and how many felt brisk. Mark planned rest days. Compare home blood pressure averages for the week before day 1 and the final week. Use an upper-arm cuff after five minutes of quiet sitting. Take two readings one minute apart each morning and evening, before exercise or caffeine, or at least 30 minutes afterward.

Knee soreness can happen as you build up. If you get chest discomfort with activity, recently had a heart attack, or have been told to limit exercise, get a walking plan from your care team first. Stop and seek emergency help for new chest pressure. If you use insulin, walking can lower blood sugar. Follow your usual exercise plan for checking it and carry fast-acting sugar, such as glucose tablets. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$cp3_prev0$
    );
end
$cp3_block$;

-- Filter Your Daily Coffee -> switch-to-filtered-coffee
-- 35 days. Source target: Cholesterol.
do $cp4_block$
declare
  parts text[] := array[
      $cp4_p0$If you already drink French press or boiled coffee, a paper filter can catch oils that raise LDL cholesterol, the kind that can build up in artery walls.$cp4_p0$,
      $cp4_p1$The evidence. In a trial, people drank six small cups of boiled coffee a day, about 30 ounces total. Over about 11 weeks, LDL rose 16 mg/dL more on average with unfiltered coffee than with the same coffee passed through paper. A difference was visible by week four, and people who drink less may see a smaller change.$cp4_p1$,
      $cp4_p2$Daily instructions. Each time you make coffee, use a paper-lined drip machine or pour-over cone. You can also pour finished French press coffee through a paper-lined cone. Keep your usual cup size and daily amount.$cp4_p2$,
      $cp4_p3$Tips for success. Set the paper filters next to your beans so the morning step is easy to remember.$cp4_p3$,
      $cp4_p4$At a café, ask which drip coffee is brewed through paper.$cp4_p4$,
      $cp4_p5$If you like iced coffee, brew it through paper first, then chill it.$cp4_p5$,
      $cp4_p6$How to track it. Log the number and size of paper-filtered and unfiltered cups each day. Mark coffee-free days separately. Compare LDL before the switch and near day 35, or at your next planned cholesterol test.$cp4_p6$,
      $cp4_p7$Safety. Paper filters leave caffeine in your cup. If caffeine gives you jitters or disrupts sleep, try paper-filtered decaf, which has much less caffeine. If you're pregnant, keep total caffeine under 200 mg a day. Coffee taken with a thyroid hormone tablet called levothyroxine can reduce how much medicine you absorb. Ask your pharmacist how to space them. Check with your doctor before starting if you take medication or have a chronic condition.$cp4_p7$,
      $cp4_p8$Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp4_p8$,
      $cp4_p9$Sources. van Dusseldorp M, Katan MB, van Vliet T, et al. Cholesterol-raising factor from boiled coffee does not pass a paper filter. Arteriosclerosis and Thrombosis. 1991. PMID 2029499. https://pubmed.ncbi.nlm.nih.gov/2029499/$cp4_p9$,
      $cp4_p10$van Dam RM, Hu FB, Willett WC. Coffee, caffeine, and health. New England Journal of Medicine. 2020. PMID 32706535. https://pubmed.ncbi.nlm.nih.gov/32706535/$cp4_p10$,
      $cp4_p11$Benvenga S, Bartolone L, Pappalardo MA, et al. Altered intestinal absorption of L-thyroxine caused by coffee. Thyroid. 2008. PMID 18341376. https://pubmed.ncbi.nlm.nih.gov/18341376/$cp4_p11$
  ];
  new_instructions text;
  new_steps jsonb;
  new_warning text := $cp4_warn$Paper filters leave caffeine in your cup. If caffeine gives you jitters or disrupts sleep, try paper-filtered decaf, which has much less caffeine. If you're pregnant, keep total caffeine under 200 mg a day. Coffee taken with a thyroid hormone tablet called levothyroxine can reduce how much medicine you absorb. Ask your pharmacist how to space them. Check with your doctor before starting if you take medication or have a chronic condition. Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp4_warn$;
  new_sources jsonb := jsonb_build_array(
      jsonb_build_object('label', $cp4_sl0$van Dusseldorp M, Katan MB, van Vliet T, et al. Cholesterol-raising factor from boiled coffee does not pass a paper filter. Arteriosclerosis and Thrombosis. 1991. PMID 2029499$cp4_sl0$, 'url', $cp4_su0$https://pubmed.ncbi.nlm.nih.gov/2029499/$cp4_su0$),
      jsonb_build_object('label', $cp4_sl1$van Dam RM, Hu FB, Willett WC. Coffee, caffeine, and health. New England Journal of Medicine. 2020. PMID 32706535$cp4_sl1$, 'url', $cp4_su1$https://pubmed.ncbi.nlm.nih.gov/32706535/$cp4_su1$),
      jsonb_build_object('label', $cp4_sl2$Benvenga S, Bartolone L, Pappalardo MA, et al. Altered intestinal absorption of L-thyroxine caused by coffee. Thyroid. 2008. PMID 18341376$cp4_sl2$, 'url', $cp4_su2$https://pubmed.ncbi.nlm.nih.gov/18341376/$cp4_su2$)
  );
begin
  new_instructions := array_to_string(parts, E'\n\n');
  new_steps := to_jsonb(parts);

  update public.missions
  set
    instructions = new_instructions,
    how_it_works = new_steps,
    doctor_warning = new_warning,
    duration_days = 35,
    sources = new_sources
  where missions.slug = $cp4_where_slug$switch-to-filtered-coffee$cp4_where_slug$
    and missions.content_review_status = 'draft'
    and (
      
missions.instructions ilike '%placeholder%'      or missions.instructions = $cp4_seed$DRAFT, needs review. If you drink French press, boiled, or other unfiltered coffee, switch to coffee made through a paper filter. Keep taking prescribed medicines. Do not stop or change them.$cp4_seed$      or missions.instructions = $cp4_prev0$If you already drink French press or boiled coffee, a paper filter can catch oils that raise LDL cholesterol, the kind that can build up in artery walls.

Switch regularly consumed unfiltered coffee to a paper-filtered brew.

In a trial, people drank six small cups of boiled coffee a day, about 30 ounces total. Over about 11 weeks, LDL rose 16 mg/dL more on average with unfiltered coffee than with the same coffee passed through paper. A difference was visible by week four, and people who drink less may see a smaller change.

Each time you make coffee, use a paper-lined drip machine or pour-over cone. You can also pour finished French press coffee through a paper-lined cone. Keep your usual cup size and daily amount.

Set the paper filters next to your beans so the morning step is easy to remember.

At a café, ask which drip coffee is brewed through paper.

If you like iced coffee, brew it through paper first, then chill it.

Log the number and size of paper-filtered and unfiltered cups each day. Mark coffee-free days separately. Compare LDL before the switch and near day 35, or at your next planned cholesterol test.

Paper filters leave caffeine in your cup. If caffeine gives you jitters or disrupts sleep, try paper-filtered decaf, which has much less caffeine. If you're pregnant, keep total caffeine under 200 mg a day. Coffee taken with a thyroid hormone tablet called levothyroxine can reduce how much medicine you absorb. Ask your pharmacist how to space them. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$cp4_prev0$
    );
end
$cp4_block$;

-- Make Two Sodium Swaps -> cut-sodium
-- 30 days. Source target: Blood pressure.
do $cp5_block$
declare
  parts text[] := array[
      $cp5_p0$Swap two salty foods you eat often to cut sodium, the part of salt that can raise blood pressure.$cp5_p0$,
      $cp5_p1$The evidence. In a trial that supplied meals, people tried each sodium level for 30 days. On a typical U.S. diet, cutting the daily sodium target from about 3,450 to 2,300 milligrams (mg) lowered the top blood pressure number by an average of 2.1 millimeters of mercury (mmHg). On DASH, an eating plan rich in fruit and vegetables, the same cut lowered it by 1.3 mmHg.$cp5_p1$,
      $cp5_p2$Daily instructions. If you usually eat more than 2,300 mg of sodium a day, aim for 2,300 mg or less unless your care team gave you a different goal. At lunch and dinner, replace one salty item, such as deli meat, canned soup, or bottled sauce, with a lower-sodium choice. Use the amount you actually eat when comparing labels.$cp5_p2$,
      $cp5_p3$Tips for success. Swapping a soup with 700 mg per cup for one with 300 mg saves 400 mg for each cup you eat.$cp5_p3$,
      $cp5_p4$If a package holds two servings and you eat both, double the sodium listed per serving.$cp5_p4$,
      $cp5_p5$At restaurants, ask for the sauce or dressing on the side so you can choose how much to use.$cp5_p5$,
      $cp5_p6$How to track it. Log your two swaps and estimated daily sodium in mg. Compare your average home blood pressure during the seven days before you start and the final seven days. Use an upper-arm cuff that fits. After five quiet minutes, take two readings one minute apart each morning and evening.$cp5_p6$,
      $cp5_p7$Safety. If you’ve been prescribed extra salt, get a personal goal before starting. A sudden salt cut can raise the level of lithium, a medicine used for mood disorders. If you take lithium, talk to your prescriber first. Tell your care team if you feel light-headed. Many salt substitutes contain potassium, a mineral your kidneys help clear. Ask before using one if you have kidney disease or take medicines that raise potassium. Check with your doctor before starting if you take medication or have a chronic condition.$cp5_p7$,
      $cp5_p8$Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp5_p8$,
      $cp5_p9$Sources. Sacks FM, Svetkey LP, Vollmer WM, et al. Effects on blood pressure of reduced dietary sodium and the Dietary Approaches to Stop Hypertension (DASH) diet. New England Journal of Medicine. 2001. PMID 11136953. https://pubmed.ncbi.nlm.nih.gov/11136953/$cp5_p9$,
      $cp5_p10$Muntner P, Shimbo D, Carey RM, et al. Measurement of blood pressure in humans: a scientific statement from the American Heart Association. Hypertension. 2019. PMID 30827125. https://pubmed.ncbi.nlm.nih.gov/30827125/$cp5_p10$
  ];
  new_instructions text;
  new_steps jsonb;
  new_warning text := $cp5_warn$If you’ve been prescribed extra salt, get a personal goal before starting. A sudden salt cut can raise the level of lithium, a medicine used for mood disorders. If you take lithium, talk to your prescriber first. Tell your care team if you feel light-headed. Many salt substitutes contain potassium, a mineral your kidneys help clear. Ask before using one if you have kidney disease or take medicines that raise potassium. Check with your doctor before starting if you take medication or have a chronic condition. Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp5_warn$;
  new_sources jsonb := jsonb_build_array(
      jsonb_build_object('label', $cp5_sl0$Sacks FM, Svetkey LP, Vollmer WM, et al. Effects on blood pressure of reduced dietary sodium and the Dietary Approaches to Stop Hypertension (DASH) diet. New England Journal of Medicine. 2001. PMID 11136953$cp5_sl0$, 'url', $cp5_su0$https://pubmed.ncbi.nlm.nih.gov/11136953/$cp5_su0$),
      jsonb_build_object('label', $cp5_sl1$Muntner P, Shimbo D, Carey RM, et al. Measurement of blood pressure in humans: a scientific statement from the American Heart Association. Hypertension. 2019. PMID 30827125$cp5_sl1$, 'url', $cp5_su1$https://pubmed.ncbi.nlm.nih.gov/30827125/$cp5_su1$)
  );
begin
  new_instructions := array_to_string(parts, E'\n\n');
  new_steps := to_jsonb(parts);

  update public.missions
  set
    instructions = new_instructions,
    how_it_works = new_steps,
    doctor_warning = new_warning,
    duration_days = 30,
    sources = new_sources
  where missions.slug = $cp5_where_slug$cut-sodium$cp5_where_slug$
    and missions.content_review_status = 'draft'
    and (
      
missions.instructions ilike '%placeholder%'      or missions.instructions = $cp5_seed$DRAFT, needs review. Cut back on salty packaged food and restaurant meals, and taste food before you add salt. Do not change a sodium limit your doctor already set. Keep taking prescribed medicines. Do not stop or change them.$cp5_seed$      or missions.instructions = $cp5_prev0$Swap two salty foods you eat often to cut sodium, the part of salt that can raise blood pressure.

Replace a higher-sodium item at lunch and dinner with a lower-sodium option you like.

In a trial that supplied meals, people tried each sodium level for 30 days. On a typical U.S. diet, cutting the daily sodium target from about 3,450 to 2,300 milligrams (mg) lowered the top blood pressure number by an average of 2.1 millimeters of mercury (mmHg). On DASH, an eating plan rich in fruit and vegetables, the same cut lowered it by 1.3 mmHg.

If you usually eat more than 2,300 mg of sodium a day, aim for 2,300 mg or less unless your care team gave you a different goal. At lunch and dinner, replace one salty item, such as deli meat, canned soup, or bottled sauce, with a lower-sodium choice. Use the amount you actually eat when comparing labels.

Swapping a soup with 700 mg per cup for one with 300 mg saves 400 mg for each cup you eat.

If a package holds two servings and you eat both, double the sodium listed per serving.

At restaurants, ask for the sauce or dressing on the side so you can choose how much to use.

Log your two swaps and estimated daily sodium in mg. Compare your average home blood pressure during the seven days before you start and the final seven days. Use an upper-arm cuff that fits. After five quiet minutes, take two readings one minute apart each morning and evening.

If you’ve been prescribed extra salt, get a personal goal before starting. A sudden salt cut can raise the level of lithium, a medicine used for mood disorders. If you take lithium, talk to your prescriber first. Tell your care team if you feel light-headed. Many salt substitutes contain potassium, a mineral your kidneys help clear. Ask before using one if you have kidney disease or take medicines that raise potassium. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$cp5_prev0$
    );
end
$cp5_block$;

-- Oats for Lower LDL -> oats-every-morning
-- 42 days. Source target: Cholesterol.
do $cp6_block$
declare
  parts text[] := array[
      $cp6_p0$Oats contain beta-glucan, a fiber that helps lower LDL cholesterol, the kind that can build up in artery walls.$cp6_p0$,
      $cp6_p1$The evidence. Researchers combined 28 trials lasting 2–12 weeks. People who ate at least 3 grams of oat beta-glucan daily lowered LDL by about 10 milligrams per deciliter (mg/dL) more on average than people eating the comparison foods. People who started with higher LDL generally saw a larger drop.$cp6_p1$,
      $cp6_p2$Daily instructions. Aim for 3 grams of oat beta-glucan each day. One way to get about that amount is to cook 60 grams of dry rolled oats for breakfast and stir 1–2 tablespoons of oat bran into yogurt or soup later. Amounts vary by product. Use the beta-glucan amount on the package when it’s listed.$cp6_p2$,
      $cp6_p3$Tips for success. Weigh your dry oats once, then mark the fill line on a scoop.$cp6_p3$,
      $cp6_p4$Prepare overnight oats on evenings when you know the next morning will be busy.$cp6_p4$,
      $cp6_p5$Prefer savory food? Cook your oats plain and top them with mushrooms and black pepper.$cp6_p5$,
      $cp6_p6$How to track it. Log the dry oats and oat bran you eat, or grams of beta-glucan if the label lists them. Compare LDL on a cholesterol blood test before day 1 and near day 42, or use your next planned test and record its date.$cp6_p6$,
      $cp6_p7$Safety. Extra fiber can cause gas. Start with half a portion if needed. Avoid oats if you have an oat allergy. If you have celiac disease, an immune reaction to gluten, choose oats labeled gluten-free and tell your care team if symptoms return. If you take the thyroid medicine levothyroxine, ask your pharmacist how to time a high-fiber breakfast with your tablet. Check with your doctor before starting if you take medication or have a chronic condition.$cp6_p7$,
      $cp6_p8$Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp6_p8$,
      $cp6_p9$Sources. Whitehead A, Beck EJ, Tosh S, Wolever TMS. Cholesterol-lowering effects of oat β-glucan: a meta-analysis of randomized controlled trials. American Journal of Clinical Nutrition. 2014. PMID 25411276. https://pubmed.ncbi.nlm.nih.gov/25411276/$cp6_p9$,
      $cp6_p10$Rubio-Tapia A, Hill ID, Semrad C, et al. American College of Gastroenterology guidelines update: diagnosis and management of celiac disease. American Journal of Gastroenterology. 2023. PMID 36602836. https://pubmed.ncbi.nlm.nih.gov/36602836/$cp6_p10$
  ];
  new_instructions text;
  new_steps jsonb;
  new_warning text := $cp6_warn$Extra fiber can cause gas. Start with half a portion if needed. Avoid oats if you have an oat allergy. If you have celiac disease, an immune reaction to gluten, choose oats labeled gluten-free and tell your care team if symptoms return. If you take the thyroid medicine levothyroxine, ask your pharmacist how to time a high-fiber breakfast with your tablet. Check with your doctor before starting if you take medication or have a chronic condition. Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp6_warn$;
  new_sources jsonb := jsonb_build_array(
      jsonb_build_object('label', $cp6_sl0$Whitehead A, Beck EJ, Tosh S, Wolever TMS. Cholesterol-lowering effects of oat β-glucan: a meta-analysis of randomized controlled trials. American Journal of Clinical Nutrition. 2014. PMID 25411276$cp6_sl0$, 'url', $cp6_su0$https://pubmed.ncbi.nlm.nih.gov/25411276/$cp6_su0$),
      jsonb_build_object('label', $cp6_sl1$Rubio-Tapia A, Hill ID, Semrad C, et al. American College of Gastroenterology guidelines update: diagnosis and management of celiac disease. American Journal of Gastroenterology. 2023. PMID 36602836$cp6_sl1$, 'url', $cp6_su1$https://pubmed.ncbi.nlm.nih.gov/36602836/$cp6_su1$)
  );
begin
  new_instructions := array_to_string(parts, E'\n\n');
  new_steps := to_jsonb(parts);

  update public.missions
  set
    instructions = new_instructions,
    how_it_works = new_steps,
    doctor_warning = new_warning,
    duration_days = 42,
    sources = new_sources
  where missions.slug = $cp6_where_slug$oats-every-morning$cp6_where_slug$
    and missions.content_review_status = 'draft'
    and (
      
missions.instructions ilike '%placeholder%'      or missions.instructions = $cp6_seed$DRAFT, needs review. Eat a bowl of oats most mornings. Keep taking prescribed medicines. Do not stop or change them.$cp6_seed$      or missions.instructions = $cp6_prev0$Oats contain beta-glucan, a fiber that helps lower LDL cholesterol, the kind that can build up in artery walls.

Work toward 3 grams of oat beta-glucan a day, using a product’s stated amount when available.

Researchers combined 28 trials lasting 2–12 weeks. People who ate at least 3 grams of oat beta-glucan daily lowered LDL by about 10 milligrams per deciliter (mg/dL) more on average than people eating the comparison foods. People who started with higher LDL generally saw a larger drop.

Aim for 3 grams of oat beta-glucan each day. One way to get about that amount is to cook 60 grams of dry rolled oats for breakfast and stir 1–2 tablespoons of oat bran into yogurt or soup later. Amounts vary by product. Use the beta-glucan amount on the package when it’s listed.

Weigh your dry oats once, then mark the fill line on a scoop.

Prepare overnight oats on evenings when you know the next morning will be busy.

Prefer savory food? Cook your oats plain and top them with mushrooms and black pepper.

Log the dry oats and oat bran you eat, or grams of beta-glucan if the label lists them. Compare LDL on a cholesterol blood test before day 1 and near day 42, or use your next planned test and record its date.

Extra fiber can cause gas. Start with half a portion if needed. Avoid oats if you have an oat allergy. If you have celiac disease, an immune reaction to gluten, choose oats labeled gluten-free and tell your care team if symptoms return. If you take the thyroid medicine levothyroxine, ask your pharmacist how to time a high-fiber breakfast with your tablet. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$cp6_prev0$
    );
end
$cp6_block$;

-- Lift Twice a Week -> lift-twice-a-week
-- 42 days. Source target: Blood pressure.
do $cp7_block$
declare
  parts text[] := array[
      $cp7_p0$Use your body weight, a band, or light weights twice a week to build strength and help lower resting blood pressure.$cp7_p0$,
      $cp7_p1$The evidence. In a review of exercise trials, strength training lowered resting blood pressure by about 4.6 mmHg on the top number and 3.0 mmHg on the bottom on average, compared with no exercise program. The studies used different exercises and training schedules, so your six-week result may differ.$cp7_p1$,
      $cp7_p2$Daily instructions. Pick two days with at least one rest day between them, such as Monday and Thursday. Warm up with five minutes of easy walking. Do one round of 8–12 slow repetitions of each move. Try chair stands, wall push-ups, band rows (pull the band toward your ribs), arm curls, side arm raises, heel raises, side leg lifts, and standing knee curls. Breathe out as you lift, push, or pull. Avoid holding your breath. Rest a minute or two between moves and finish with an easy walk.$cp7_p2$,
      $cp7_p3$Tips for success. Use a sturdy chair without wheels for chair stands and balance.$cp7_p3$,
      $cp7_p4$Water bottles make handy starter weights for arm curls.$cp7_p4$,
      $cp7_p5$Pick a weight that lets you finish with steady breathing and enough strength for two more repetitions.$cp7_p5$,
      $cp7_p6$How to track it. Record the exercises, repetitions, and weight or band used. Mark planned rest days. Compare average home blood pressure for the seven days before you start and the final seven days. Sit quietly for five minutes, then take two upper-arm readings one minute apart each morning and evening. Measure before exercise or at least 30 minutes afterward.$cp7_p6$,
      $cp7_p7$Safety. Mild muscle soreness can happen. If your resting blood pressure is very high or you’ve been given a lifting limit, get a safe plan before starting. Stop and seek emergency help for new chest pressure. Blood pressure medicine can leave you light-headed after exercise, so cool down gradually. Check with your doctor before starting if you take medication or have a chronic condition.$cp7_p7$,
      $cp7_p8$Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp7_p8$,
      $cp7_p9$Sources. Edwards JJ, Deenmamode AHP, Griffiths M, et al. Exercise training and resting blood pressure: a large-scale pairwise and network meta-analysis of randomised controlled trials. British Journal of Sports Medicine. 2023. PMID 37491419. https://pubmed.ncbi.nlm.nih.gov/37491419/$cp7_p9$,
      $cp7_p10$Paluch AE, Boyer WR, Franklin BA, et al. Resistance exercise training in individuals with and without cardiovascular disease: 2023 update: a scientific statement from the American Heart Association. Circulation. 2024. PMID 38059362. https://pubmed.ncbi.nlm.nih.gov/38059362/$cp7_p10$
  ];
  new_instructions text;
  new_steps jsonb;
  new_warning text := $cp7_warn$Mild muscle soreness can happen. If your resting blood pressure is very high or you’ve been given a lifting limit, get a safe plan before starting. Stop and seek emergency help for new chest pressure. Blood pressure medicine can leave you light-headed after exercise, so cool down gradually. Check with your doctor before starting if you take medication or have a chronic condition. Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp7_warn$;
  new_sources jsonb := jsonb_build_array(
      jsonb_build_object('label', $cp7_sl0$Edwards JJ, Deenmamode AHP, Griffiths M, et al. Exercise training and resting blood pressure: a large-scale pairwise and network meta-analysis of randomised controlled trials. British Journal of Sports Medicine. 2023. PMID 37491419$cp7_sl0$, 'url', $cp7_su0$https://pubmed.ncbi.nlm.nih.gov/37491419/$cp7_su0$),
      jsonb_build_object('label', $cp7_sl1$Paluch AE, Boyer WR, Franklin BA, et al. Resistance exercise training in individuals with and without cardiovascular disease: 2023 update: a scientific statement from the American Heart Association. Circulation. 2024. PMID 38059362$cp7_sl1$, 'url', $cp7_su1$https://pubmed.ncbi.nlm.nih.gov/38059362/$cp7_su1$)
  );
begin
  new_instructions := array_to_string(parts, E'\n\n');
  new_steps := to_jsonb(parts);

  update public.missions
  set
    instructions = new_instructions,
    how_it_works = new_steps,
    doctor_warning = new_warning,
    duration_days = 42,
    sources = new_sources
  where missions.slug = $cp7_where_slug$lift-twice-a-week$cp7_where_slug$
    and missions.content_review_status = 'draft'
    and (
      
missions.instructions ilike '%placeholder%'      or missions.instructions = $cp7_prev0$Use your body weight, a band, or light weights twice a week to build strength and help lower resting blood pressure.

Practice controlled strength exercises on two nonconsecutive days each week.

In a review of exercise trials, strength training lowered resting blood pressure by about 4.6 mmHg on the top number and 3.0 mmHg on the bottom on average, compared with no exercise program. The studies used different exercises and training schedules, so your six-week result may differ.

Pick two days with at least one rest day between them, such as Monday and Thursday. Warm up with five minutes of easy walking. Do one round of 8–12 slow repetitions of each move. Try chair stands, wall push-ups, band rows (pull the band toward your ribs), arm curls, side arm raises, heel raises, side leg lifts, and standing knee curls. Breathe out as you lift, push, or pull. Avoid holding your breath. Rest a minute or two between moves and finish with an easy walk.

Use a sturdy chair without wheels for chair stands and balance.

Water bottles make handy starter weights for arm curls.

Pick a weight that lets you finish with steady breathing and enough strength for two more repetitions.

Record the exercises, repetitions, and weight or band used. Mark planned rest days. Compare average home blood pressure for the seven days before you start and the final seven days. Sit quietly for five minutes, then take two upper-arm readings one minute apart each morning and evening. Measure before exercise or at least 30 minutes afterward.

Mild muscle soreness can happen. If your resting blood pressure is very high or you’ve been given a lifting limit, get a safe plan before starting. Stop and seek emergency help for new chest pressure. Blood pressure medicine can leave you light-headed after exercise, so cool down gradually. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$cp7_prev0$
    );

  insert into public.missions (
    slug, name, type, category, browse_rows, target_metric, instructions, how_it_works,
    duration_days, doctor_warning, science_grade, science_note, sources, status,
    content_review_status, content_review_label
  )
  select
    $cp7_slug$lift-twice-a-week$cp7_slug$,
    $cp7_name$Lift Twice a Week$cp7_name$,
    'science_backed',
    $cp7_category$lifestyle$cp7_category$,
    array[$cp7_browse_row_0$movement$cp7_browse_row_0$],
    $cp7_metric$blood_pressure$cp7_metric$,
    new_instructions,
    new_steps,
    42,
    new_warning,
    'not_yet_studied',
    $cp7_note$DRAFT, needs review.$cp7_note$,
    new_sources,
    'draft',
    'draft',
    $cp7_label$DRAFT, needs review$cp7_label$
  where not exists (
    select 1 from public.missions where slug = $cp7_slug_exists$lift-twice-a-week$cp7_slug_exists$
  );

  insert into public.mission_conditions (mission_id, condition_id)
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = $cp7_cond_0$blood_pressure$cp7_cond_0$
  where missions.slug = $cp7_slug_cond_0$lift-twice-a-week$cp7_slug_cond_0$
    and not exists (
      select 1
      from public.mission_conditions existing
      where existing.mission_id = missions.id
        and existing.condition_id = conditions.id
    );
end
$cp7_block$;

-- Add a Scoop of Beans -> add-a-scoop-of-beans
-- 42 days. Source target: Cholesterol.
do $cp8_block$
declare
  parts text[] := array[
      $cp8_p0$Make cooked beans, chickpeas, lentils, or split peas part of a daily meal to help lower LDL cholesterol, the kind that can build up in artery walls.$cp8_p0$,
      $cp8_p1$The evidence. A review of 38 trials found that people eating these foods lowered LDL by about 5 mg/dL more on average than people eating comparison diets. The typical trial lasted six weeks and used about 130 grams of cooked beans, lentils, chickpeas, or peas a day.$cp8_p1$,
      $cp8_p2$Daily instructions. At lunch or dinner, replace part of your usual rice or meat with 130 grams of cooked beans, chickpeas, lentils, or split peas (roughly ⅔ cup, depending on the type). If you rarely eat beans, start with ¼ cup and work up as your stomach feels comfortable.$cp8_p2$,
      $cp8_p3$Tips for success. Drain and rinse canned beans for a serving you can add straight to a meal.$cp8_p3$,
      $cp8_p4$Stir lentils into tomato sauce or mash black beans into taco filling.$cp8_p4$,
      $cp8_p5$Freeze leftover cooked beans in single portions for days when you don’t feel like cooking.$cp8_p5$,
      $cp8_p6$How to track it. Log the type and cooked amount each day. Note any bloating. Compare your starting LDL with your result near day 42, or use your next planned cholesterol test and record its date.$cp8_p6$,
      $cp8_p7$Safety. Gas and bloating can occur as you add beans. Avoid any variety you’re allergic to. If you have a prescribed potassium limit, ask your kidney care team how this portion fits. If you take insulin with meals, include beans and lentils in your usual carbohydrate count. Check with your doctor before starting if you take medication or have a chronic condition.$cp8_p7$,
      $cp8_p8$Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp8_p8$,
      $cp8_p9$Sources. Back S, Yang S, Rossi A, et al. Effect of different types of whole dietary pulses on established therapeutic lipid targets for cardiovascular risk reduction: an updated systematic review and dose-response meta-analysis of randomized controlled trials. Journal of the American Heart Association. 2026. PMID 42132198. https://pubmed.ncbi.nlm.nih.gov/42132198/$cp8_p9$,
      $cp8_p10$Winham DM, Hutchins AM. Perceptions of flatulence from bean consumption among adults in 3 feeding studies. Nutrition Journal. 2011. PMID 22104320. https://pubmed.ncbi.nlm.nih.gov/22104320/$cp8_p10$
  ];
  new_instructions text;
  new_steps jsonb;
  new_warning text := $cp8_warn$Gas and bloating can occur as you add beans. Avoid any variety you’re allergic to. If you have a prescribed potassium limit, ask your kidney care team how this portion fits. If you take insulin with meals, include beans and lentils in your usual carbohydrate count. Check with your doctor before starting if you take medication or have a chronic condition. Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp8_warn$;
  new_sources jsonb := jsonb_build_array(
      jsonb_build_object('label', $cp8_sl0$Back S, Yang S, Rossi A, et al. Effect of different types of whole dietary pulses on established therapeutic lipid targets for cardiovascular risk reduction: an updated systematic review and dose-response meta-analysis of randomized controlled trials. Journal of the American Heart Association. 2026. PMID 42132198$cp8_sl0$, 'url', $cp8_su0$https://pubmed.ncbi.nlm.nih.gov/42132198/$cp8_su0$),
      jsonb_build_object('label', $cp8_sl1$Winham DM, Hutchins AM. Perceptions of flatulence from bean consumption among adults in 3 feeding studies. Nutrition Journal. 2011. PMID 22104320$cp8_sl1$, 'url', $cp8_su1$https://pubmed.ncbi.nlm.nih.gov/22104320/$cp8_su1$)
  );
begin
  new_instructions := array_to_string(parts, E'\n\n');
  new_steps := to_jsonb(parts);

  update public.missions
  set
    instructions = new_instructions,
    how_it_works = new_steps,
    doctor_warning = new_warning,
    duration_days = 42,
    sources = new_sources
  where missions.slug = $cp8_where_slug$add-a-scoop-of-beans$cp8_where_slug$
    and missions.content_review_status = 'draft'
    and (
      
missions.instructions ilike '%placeholder%'      or missions.instructions = $cp8_prev0$Make cooked beans, chickpeas, lentils, or split peas part of a daily meal to help lower LDL cholesterol, the kind that can build up in artery walls.

Build toward about 130 grams of cooked beans, chickpeas, lentils, or split peas as tolerated.

A review of 38 trials found that people eating these foods lowered LDL by about 5 mg/dL more on average than people eating comparison diets. The typical trial lasted six weeks and used about 130 grams of cooked beans, lentils, chickpeas, or peas a day.

At lunch or dinner, replace part of your usual rice or meat with 130 grams of cooked beans, chickpeas, lentils, or split peas (roughly ⅔ cup, depending on the type). If you rarely eat beans, start with ¼ cup and work up as your stomach feels comfortable.

Drain and rinse canned beans for a serving you can add straight to a meal.

Stir lentils into tomato sauce or mash black beans into taco filling.

Freeze leftover cooked beans in single portions for days when you don’t feel like cooking.

Log the type and cooked amount each day. Note any bloating. Compare your starting LDL with your result near day 42, or use your next planned cholesterol test and record its date.

Gas and bloating can occur as you add beans. Avoid any variety you’re allergic to. If you have a prescribed potassium limit, ask your kidney care team how this portion fits. If you take insulin with meals, include beans and lentils in your usual carbohydrate count. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$cp8_prev0$
    );

  insert into public.missions (
    slug, name, type, category, browse_rows, target_metric, instructions, how_it_works,
    duration_days, doctor_warning, science_grade, science_note, sources, status,
    content_review_status, content_review_label
  )
  select
    $cp8_slug$add-a-scoop-of-beans$cp8_slug$,
    $cp8_name$Add a Scoop of Beans$cp8_name$,
    'science_backed',
    $cp8_category$lifestyle$cp8_category$,
    array[$cp8_browse_row_0$food_swaps$cp8_browse_row_0$],
    $cp8_metric$ldl$cp8_metric$,
    new_instructions,
    new_steps,
    42,
    new_warning,
    'not_yet_studied',
    $cp8_note$DRAFT, needs review.$cp8_note$,
    new_sources,
    'draft',
    'draft',
    $cp8_label$DRAFT, needs review$cp8_label$
  where not exists (
    select 1 from public.missions where slug = $cp8_slug_exists$add-a-scoop-of-beans$cp8_slug_exists$
  );

  insert into public.mission_conditions (mission_id, condition_id)
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = $cp8_cond_0$cholesterol$cp8_cond_0$
  where missions.slug = $cp8_slug_cond_0$add-a-scoop-of-beans$cp8_slug_cond_0$
    and not exists (
      select 1
      from public.mission_conditions existing
      where existing.mission_id = missions.id
        and existing.condition_id = conditions.id
    );
end
$cp8_block$;

-- Swap Butter for Olive Oil -> olive-oil-for-butter
-- 35 days. Source target: Cholesterol.
do $cp9_block$
declare
  parts text[] := array[
      $cp9_p0$Use olive oil where you usually use butter to help lower LDL cholesterol, the kind that can build up in artery walls.$cp9_p0$,
      $cp9_p1$The evidence. In a trial of 47 healthy adults, each person ate bread rolls made with olive oil for five weeks and rolls made with butter for five weeks. Average LDL was about 111 milligrams per deciliter (mg/dL) after olive oil and 118 mg/dL after butter, a difference of about 7 mg/dL.$cp9_p1$,
      $cp9_p2$Daily instructions. At a meal where you usually use butter, swap a generous tablespoon of butter (about 17 g) for 1 tablespoon of olive oil (about 13 g). Try it in the pan, on toast, or over cooked vegetables. If you normally use less butter, make a smaller swap.$cp9_p2$,
      $cp9_p3$Tips for success. Pick one meal you repeat, such as eggs for breakfast. That gives you a place to practice the swap most days.$cp9_p3$,
      $cp9_p4$Measure the oil before it goes into the pan. A pour from the bottle is hard to estimate.$cp9_p4$,
      $cp9_p5$If you prefer a mild flavor, try an olive oil labeled “light tasting.”$cp9_p5$,
      $cp9_p6$How to track it. Log the teaspoons of butter you replaced and the olive oil you used. Mark days when you would not normally eat butter. Compare LDL before you start with your result near day 35, or use your next planned cholesterol test and record its date.$cp9_p6$,
      $cp9_p7$Safety. Avoid olive oil if you have an olive allergy. If fatty meals cause pain or loose stools, or you’ve been prescribed a low-fat diet, ask what portion fits your plan. If you take warfarin, a blood thinner, keep your oil portions consistent because olive oil contains vitamin K, which affects how warfarin works. Check with your doctor before starting if you take medication or have a chronic condition.$cp9_p7$,
      $cp9_p8$Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp9_p8$,
      $cp9_p9$Sources. Engel S, Tholstrup T. Butter increased total and LDL cholesterol compared with olive oil but resulted in higher HDL cholesterol compared with a habitual diet. American Journal of Clinical Nutrition. 2015. PMID 26135349. https://pubmed.ncbi.nlm.nih.gov/26135349/$cp9_p9$,
      $cp9_p10$Schwingshackl L, Bogensberger B, Benčič A, et al. Effects of oils and solid fats on blood lipids: a systematic review and network meta-analysis. Journal of Lipid Research. 2018. PMID 30006369. https://pubmed.ncbi.nlm.nih.gov/30006369/$cp9_p10$
  ];
  new_instructions text;
  new_steps jsonb;
  new_warning text := $cp9_warn$Avoid olive oil if you have an olive allergy. If fatty meals cause pain or loose stools, or you’ve been prescribed a low-fat diet, ask what portion fits your plan. If you take warfarin, a blood thinner, keep your oil portions consistent because olive oil contains vitamin K, which affects how warfarin works. Check with your doctor before starting if you take medication or have a chronic condition. Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp9_warn$;
  new_sources jsonb := jsonb_build_array(
      jsonb_build_object('label', $cp9_sl0$Engel S, Tholstrup T. Butter increased total and LDL cholesterol compared with olive oil but resulted in higher HDL cholesterol compared with a habitual diet. American Journal of Clinical Nutrition. 2015. PMID 26135349$cp9_sl0$, 'url', $cp9_su0$https://pubmed.ncbi.nlm.nih.gov/26135349/$cp9_su0$),
      jsonb_build_object('label', $cp9_sl1$Schwingshackl L, Bogensberger B, Benčič A, et al. Effects of oils and solid fats on blood lipids: a systematic review and network meta-analysis. Journal of Lipid Research. 2018. PMID 30006369$cp9_sl1$, 'url', $cp9_su1$https://pubmed.ncbi.nlm.nih.gov/30006369/$cp9_su1$)
  );
begin
  new_instructions := array_to_string(parts, E'\n\n');
  new_steps := to_jsonb(parts);

  update public.missions
  set
    instructions = new_instructions,
    how_it_works = new_steps,
    doctor_warning = new_warning,
    duration_days = 35,
    sources = new_sources
  where missions.slug = $cp9_where_slug$olive-oil-for-butter$cp9_where_slug$
    and missions.content_review_status = 'draft'
    and (
      
missions.instructions ilike '%placeholder%'      or missions.instructions = $cp9_seed$DRAFT, needs review. Use olive oil where you would have used butter. Keep taking prescribed medicines. Do not stop or change them.$cp9_seed$      or missions.instructions = $cp9_prev0$Use olive oil where you usually use butter to help lower LDL cholesterol, the kind that can build up in artery walls.

Use olive oil in a meal where you would normally use butter.

In a trial of 47 healthy adults, each person ate bread rolls made with olive oil for five weeks and rolls made with butter for five weeks. Average LDL was about 111 milligrams per deciliter (mg/dL) after olive oil and 118 mg/dL after butter, a difference of about 7 mg/dL.

At a meal where you usually use butter, swap a generous tablespoon of butter (about 17 g) for 1 tablespoon of olive oil (about 13 g). Try it in the pan, on toast, or over cooked vegetables. If you normally use less butter, make a smaller swap.

Pick one meal you repeat, such as eggs for breakfast. That gives you a place to practice the swap most days.

Measure the oil before it goes into the pan. A pour from the bottle is hard to estimate.

If you prefer a mild flavor, try an olive oil labeled “light tasting.”

Log the teaspoons of butter you replaced and the olive oil you used. Mark days when you would not normally eat butter. Compare LDL before you start with your result near day 35, or use your next planned cholesterol test and record its date.

Avoid olive oil if you have an olive allergy. If fatty meals cause pain or loose stools, or you’ve been prescribed a low-fat diet, ask what portion fits your plan. If you take warfarin, a blood thinner, keep your oil portions consistent because olive oil contains vitamin K, which affects how warfarin works. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$cp9_prev0$
    );
end
$cp9_block$;

-- Take an Alcohol Break -> take-an-alcohol-break
-- 30 days. Source target: Blood pressure.
do $cp10_block$
declare
  parts text[] := array[
      $cp10_p0$If you already drink alcohol and can safely take a break, try a month without it and see what happens to your home blood pressure.$cp10_p0$,
      $cp10_p1$The evidence. A review of 36 trials found that the blood pressure change depended on how much people drank at the start. For people drinking roughly 2½ U.S. standard drinks a day, cutting back to nearly zero lowered the top number by about 1.2 millimeters of mercury (mmHg) and the bottom by 1.1 mmHg on average. The review found no clear drop in the lightest-drinking group.$cp10_p1$,
      $cp10_p2$Daily instructions. If you drink heavily most days or have felt shaky or sweaty when alcohol wears off, get medical advice before trying an alcohol-free day. If it’s safe for you to take a break, aim for zero alcoholic drinks each day for 30 days. At the time you’d usually pour a drink, pour something you enjoy, such as iced tea with lemon or a drink labeled 0.0% alcohol.$cp10_p2$,
      $cp10_p3$Tips for success. Chill your favorite alcohol-free drink before dinner so it’s ready when you want it.$cp10_p3$,
      $cp10_p4$Decide on your order before meeting friends. “Soda with lime, please” is all you need to say.$cp10_p4$,
      $cp10_p5$If you have a drink one day, record it honestly. That entry still helps you understand your pattern.$cp10_p5$,
      $cp10_p6$How to track it. Log how many U.S. standard drinks you have each day, including zero. One is about 12 oz of 5% beer, 5 oz of 12% wine, or 1½ oz of 40% spirits. Compare a seven-day home blood pressure average from before the challenge, if available, with the final seven days. Use an upper-arm cuff after five quiet minutes. Take two readings one minute apart each morning and evening.$cp10_p6$,
      $cp10_p7$Safety. Withdrawal is the body’s reaction when someone who depends on alcohol cuts back. It can be dangerous. If you have had withdrawal before or need a drink to steady yourself, get a medical plan before changing how much you drink. Get urgent medical advice for shaking or sweating after stopping. Call emergency services for a seizure, severe confusion, or seeing things that aren’t there. Alcohol can dangerously slow breathing when mixed with opioids or sedatives, such as some pain or sleep medicines. If you’re pregnant and need help stopping safely, contact your prenatal team promptly. Check with your doctor before starting if you take medication or have a chronic condition.$cp10_p7$,
      $cp10_p8$Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp10_p8$,
      $cp10_p9$Sources. Roerecke M, Kaczorowski J, Tobe SW, et al. The effect of a reduction in alcohol consumption on blood pressure: a systematic review and meta-analysis. The Lancet Public Health. 2017. PMID 29253389. https://pubmed.ncbi.nlm.nih.gov/29253389/$cp10_p9$,
      $cp10_p10$American Society of Addiction Medicine. The ASAM clinical practice guideline on alcohol withdrawal management. Journal of Addiction Medicine. 2020. PMID 32511109. https://pubmed.ncbi.nlm.nih.gov/32511109/$cp10_p10$
  ];
  new_instructions text;
  new_steps jsonb;
  new_warning text := $cp10_warn$Withdrawal is the body’s reaction when someone who depends on alcohol cuts back. It can be dangerous. If you have had withdrawal before or need a drink to steady yourself, get a medical plan before changing how much you drink. Get urgent medical advice for shaking or sweating after stopping. Call emergency services for a seizure, severe confusion, or seeing things that aren’t there. Alcohol can dangerously slow breathing when mixed with opioids or sedatives, such as some pain or sleep medicines. If you’re pregnant and need help stopping safely, contact your prenatal team promptly. Check with your doctor before starting if you take medication or have a chronic condition. Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp10_warn$;
  new_sources jsonb := jsonb_build_array(
      jsonb_build_object('label', $cp10_sl0$Roerecke M, Kaczorowski J, Tobe SW, et al. The effect of a reduction in alcohol consumption on blood pressure: a systematic review and meta-analysis. The Lancet Public Health. 2017. PMID 29253389$cp10_sl0$, 'url', $cp10_su0$https://pubmed.ncbi.nlm.nih.gov/29253389/$cp10_su0$),
      jsonb_build_object('label', $cp10_sl1$American Society of Addiction Medicine. The ASAM clinical practice guideline on alcohol withdrawal management. Journal of Addiction Medicine. 2020. PMID 32511109$cp10_sl1$, 'url', $cp10_su1$https://pubmed.ncbi.nlm.nih.gov/32511109/$cp10_su1$)
  );
begin
  new_instructions := array_to_string(parts, E'\n\n');
  new_steps := to_jsonb(parts);

  update public.missions
  set
    instructions = new_instructions,
    how_it_works = new_steps,
    doctor_warning = new_warning,
    duration_days = 30,
    sources = new_sources
  where missions.slug = $cp10_where_slug$take-an-alcohol-break$cp10_where_slug$
    and missions.content_review_status = 'draft'
    and (
      
missions.instructions ilike '%placeholder%'      or missions.instructions = $cp10_prev0$If you already drink alcohol and can safely take a break, try a month without it and see what happens to your home blood pressure.

If it is safe for you, take a 30-day alcohol break. Get medical guidance before cutting back if withdrawal is possible.

A review of 36 trials found that the blood pressure change depended on how much people drank at the start. For people drinking roughly 2½ U.S. standard drinks a day, cutting back to nearly zero lowered the top number by about 1.2 millimeters of mercury (mmHg) and the bottom by 1.1 mmHg on average. The review found no clear drop in the lightest-drinking group.

If you drink heavily most days or have felt shaky or sweaty when alcohol wears off, get medical advice before trying an alcohol-free day. If it’s safe for you to take a break, aim for zero alcoholic drinks each day for 30 days. At the time you’d usually pour a drink, pour something you enjoy, such as iced tea with lemon or a drink labeled 0.0% alcohol.

Chill your favorite alcohol-free drink before dinner so it’s ready when you want it.

Decide on your order before meeting friends. “Soda with lime, please” is all you need to say.

If you have a drink one day, record it honestly. That entry still helps you understand your pattern.

Log how many U.S. standard drinks you have each day, including zero. One is about 12 oz of 5% beer, 5 oz of 12% wine, or 1½ oz of 40% spirits. Compare a seven-day home blood pressure average from before the challenge, if available, with the final seven days. Use an upper-arm cuff after five quiet minutes. Take two readings one minute apart each morning and evening.

Withdrawal is the body’s reaction when someone who depends on alcohol cuts back. It can be dangerous. If you have had withdrawal before or need a drink to steady yourself, get a medical plan before changing how much you drink. Get urgent medical advice for shaking or sweating after stopping. Call emergency services for a seizure, severe confusion, or seeing things that aren’t there. Alcohol can dangerously slow breathing when mixed with opioids or sedatives, such as some pain or sleep medicines. If you’re pregnant and need help stopping safely, contact your prenatal team promptly. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$cp10_prev0$
    );

  insert into public.missions (
    slug, name, type, category, browse_rows, target_metric, instructions, how_it_works,
    duration_days, doctor_warning, science_grade, science_note, sources, status,
    content_review_status, content_review_label
  )
  select
    $cp10_slug$take-an-alcohol-break$cp10_slug$,
    $cp10_name$Take an Alcohol Break$cp10_name$,
    'science_backed',
    $cp10_category$lifestyle$cp10_category$,
    '{}'::text[],
    $cp10_metric$blood_pressure$cp10_metric$,
    new_instructions,
    new_steps,
    30,
    new_warning,
    'not_yet_studied',
    $cp10_note$DRAFT, needs review.$cp10_note$,
    new_sources,
    'draft',
    'draft',
    $cp10_label$DRAFT, needs review$cp10_label$
  where not exists (
    select 1 from public.missions where slug = $cp10_slug_exists$take-an-alcohol-break$cp10_slug_exists$
  );

  insert into public.mission_conditions (mission_id, condition_id)
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = $cp10_cond_0$blood_pressure$cp10_cond_0$
  where missions.slug = $cp10_slug_cond_0$take-an-alcohol-break$cp10_slug_cond_0$
    and not exists (
      select 1
      from public.mission_conditions existing
      where existing.mission_id = missions.id
        and existing.condition_id = conditions.id
    );
end
$cp10_block$;

-- Switch Your Cooking Salt -> switch-your-cooking-salt
-- 42 days. Source target: Blood pressure.
do $cp11_block$
declare
  parts text[] := array[
      $cp11_p0$If you salt food at home, a blend with less sodium and more potassium, two minerals that affect blood pressure, may help lower your readings.$cp11_p0$,
      $cp11_p1$The evidence. Across 19 trials that measured blood pressure, salt substitutes lowered the top number by 4.6 mmHg and the bottom number by 1.6 mmHg on average compared with regular salt. The studies used several blends and ranged from one month to five years, so your six-week result may differ.$cp11_p1$,
      $cp11_p2$Daily instructions. After checking the safety guidance below, choose a packaged blend made with about 75% sodium chloride (table salt) and 25% potassium chloride. Each time you would salt food during cooking or at the table, use the same measured amount of the blend or less. There’s no daily amount you need to use. Leave meals you already enjoy unsalted as they are.$cp11_p2$,
      $cp11_p3$Tips for success. Read the ingredients and percentages. Some products sold as “salt substitutes” are nearly all potassium chloride.$cp11_p3$,
      $cp11_p4$Try the blend in one familiar dish first. Lemon, garlic, or herbs can help if you notice a different taste.$cp11_p4$,
      $cp11_p5$Label the container. When cooking for someone who needs to avoid extra potassium, add the blend only to your own serving.$cp11_p5$,
      $cp11_p6$How to track it. Log meals where you used the blend and roughly how much you used. Compare home blood pressure averages from the seven days before you start and the last seven days. Use an upper-arm cuff that fits. After resting for five minutes, take two readings one minute apart each morning and evening.$cp11_p6$,
      $cp11_p7$Safety. Potassium is a mineral that helps the heart beat. Too much in the blood can disturb heart rhythm, sometimes without warning symptoms. Skip this self-guided swap if you are pregnant, have kidney disease or high blood potassium, or have been told to limit potassium. If you take potassium pills or medicines such as lisinopril, losartan, or spironolactone, ask your prescriber to review your medicines and recent blood tests before using the blend. Check with your doctor before starting if you take medication or have a chronic condition.$cp11_p7$,
      $cp11_p8$Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp11_p8$,
      $cp11_p9$Sources. Yin X, Rodgers A, Perkovic A, et al. Effects of salt substitutes on clinical outcomes: a systematic review and meta-analysis. Heart. 2022. PMID 35945000. https://pubmed.ncbi.nlm.nih.gov/35945000/$cp11_p9$,
      $cp11_p10$Neal B, Wu Y, Feng X, et al. Effect of salt substitution on cardiovascular events and death. New England Journal of Medicine. 2021. PMID 34459569. https://pubmed.ncbi.nlm.nih.gov/34459569/$cp11_p10$,
      $cp11_p11$Xu X, Zeng L, Jha V, et al. Potassium-enriched salt substitutes: a review of recommendations in clinical management guidelines. Hypertension. 2024. PMID 38284271. https://pubmed.ncbi.nlm.nih.gov/38284271/$cp11_p11$
  ];
  new_instructions text;
  new_steps jsonb;
  new_warning text := $cp11_warn$Potassium is a mineral that helps the heart beat. Too much in the blood can disturb heart rhythm, sometimes without warning symptoms. Skip this self-guided swap if you are pregnant, have kidney disease or high blood potassium, or have been told to limit potassium. If you take potassium pills or medicines such as lisinopril, losartan, or spironolactone, ask your prescriber to review your medicines and recent blood tests before using the blend. Check with your doctor before starting if you take medication or have a chronic condition. Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp11_warn$;
  new_sources jsonb := jsonb_build_array(
      jsonb_build_object('label', $cp11_sl0$Yin X, Rodgers A, Perkovic A, et al. Effects of salt substitutes on clinical outcomes: a systematic review and meta-analysis. Heart. 2022. PMID 35945000$cp11_sl0$, 'url', $cp11_su0$https://pubmed.ncbi.nlm.nih.gov/35945000/$cp11_su0$),
      jsonb_build_object('label', $cp11_sl1$Neal B, Wu Y, Feng X, et al. Effect of salt substitution on cardiovascular events and death. New England Journal of Medicine. 2021. PMID 34459569$cp11_sl1$, 'url', $cp11_su1$https://pubmed.ncbi.nlm.nih.gov/34459569/$cp11_su1$),
      jsonb_build_object('label', $cp11_sl2$Xu X, Zeng L, Jha V, et al. Potassium-enriched salt substitutes: a review of recommendations in clinical management guidelines. Hypertension. 2024. PMID 38284271$cp11_sl2$, 'url', $cp11_su2$https://pubmed.ncbi.nlm.nih.gov/38284271/$cp11_su2$)
  );
begin
  new_instructions := array_to_string(parts, E'\n\n');
  new_steps := to_jsonb(parts);

  update public.missions
  set
    instructions = new_instructions,
    how_it_works = new_steps,
    doctor_warning = new_warning,
    duration_days = 42,
    sources = new_sources
  where missions.slug = $cp11_where_slug$switch-your-cooking-salt$cp11_where_slug$
    and missions.content_review_status = 'draft'
    and (
      
missions.instructions ilike '%placeholder%'      or missions.instructions = $cp11_prev0$If you salt food at home, a blend with less sodium and more potassium, two minerals that affect blood pressure, may help lower your readings.

If safe for everyone eating, use a suitable potassium salt blend in place of your usual cooking salt. Review kidney conditions and medicines first.

Across 19 trials that measured blood pressure, salt substitutes lowered the top number by 4.6 mmHg and the bottom number by 1.6 mmHg on average compared with regular salt. The studies used several blends and ranged from one month to five years, so your six-week result may differ.

After checking the safety guidance below, choose a packaged blend made with about 75% sodium chloride (table salt) and 25% potassium chloride. Each time you would salt food during cooking or at the table, use the same measured amount of the blend or less. There’s no daily amount you need to use. Leave meals you already enjoy unsalted as they are.

Read the ingredients and percentages. Some products sold as “salt substitutes” are nearly all potassium chloride.

Try the blend in one familiar dish first. Lemon, garlic, or herbs can help if you notice a different taste.

Label the container. When cooking for someone who needs to avoid extra potassium, add the blend only to your own serving.

Log meals where you used the blend and roughly how much you used. Compare home blood pressure averages from the seven days before you start and the last seven days. Use an upper-arm cuff that fits. After resting for five minutes, take two readings one minute apart each morning and evening.

Potassium is a mineral that helps the heart beat. Too much in the blood can disturb heart rhythm, sometimes without warning symptoms. Skip this self-guided swap if you are pregnant, have kidney disease or high blood potassium, or have been told to limit potassium. If you take potassium pills or medicines such as lisinopril, losartan, or spironolactone, ask your prescriber to review your medicines and recent blood tests before using the blend. Check with your doctor before starting if you take medication or have a chronic condition.

Keep taking prescribed medicines. Do not stop or change them.$cp11_prev0$
    );

  insert into public.missions (
    slug, name, type, category, browse_rows, target_metric, instructions, how_it_works,
    duration_days, doctor_warning, science_grade, science_note, sources, status,
    content_review_status, content_review_label
  )
  select
    $cp11_slug$switch-your-cooking-salt$cp11_slug$,
    $cp11_name$Switch Your Cooking Salt$cp11_name$,
    'science_backed',
    $cp11_category$lifestyle$cp11_category$,
    array[$cp11_browse_row_0$food_swaps$cp11_browse_row_0$],
    $cp11_metric$blood_pressure$cp11_metric$,
    new_instructions,
    new_steps,
    42,
    new_warning,
    'not_yet_studied',
    $cp11_note$DRAFT, needs review.$cp11_note$,
    new_sources,
    'draft',
    'draft',
    $cp11_label$DRAFT, needs review$cp11_label$
  where not exists (
    select 1 from public.missions where slug = $cp11_slug_exists$switch-your-cooking-salt$cp11_slug_exists$
  );

  insert into public.mission_conditions (mission_id, condition_id)
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = $cp11_cond_0$blood_pressure$cp11_cond_0$
  where missions.slug = $cp11_slug_cond_0$switch-your-cooking-salt$cp11_slug_cond_0$
    and not exists (
      select 1
      from public.mission_conditions existing
      where existing.mission_id = missions.id
        and existing.condition_id = conditions.id
    );
end
$cp11_block$;

-- Try the Portfolio Diet -> try-the-portfolio-diet
-- 42 days. Source target: Both.
do $cp12_block$
declare
  parts text[] := array[
      $cp12_p0$The Portfolio diet combines four types of food to lower LDL cholesterol, the kind that can build up in artery walls, and may also lower blood pressure a little.$cp12_p0$,
      $cp12_p1$The evidence. In seven study comparisons, LDL was about 17% lower with the Portfolio diet than with a comparison diet low in saturated fat, the kind found in butter and fatty meats. Blood pressure averaged about 1.8 mmHg lower on the top number and 1.4 mmHg lower on the bottom. In a six-month trial where people chose their own food, LDL fell about 13–14% from the start with Portfolio advice and 3% with standard low-fat advice.$cp12_p1$,
      $cp12_p2$Daily instructions. Build toward these four daily targets across meals and snacks. The amounts are for someone eating about 2,000 calories a day. Use the foods to replace what you usually eat, such as butter or fatty meat.$cp12_p2$,
      $cp12_p3$45 g of nuts — About 1½ ounces of unsalted nuts. Split them between a snack and a meal.$cp12_p3$,
      $cp12_p4$45 g of plant protein — Try soy milk at breakfast and tofu at lunch or dinner. Beans and lentils can also contribute. Count the grams of protein on the label.$cp12_p4$,
      $cp12_p5$20 g of gel-forming fiber — This type of fiber thickens in water. Work up to the total across meals, using foods such as oats at breakfast and beans or barley later. If you already use psyllium, count its gel-forming fiber toward this total.$cp12_p5$,
      $cp12_p6$2 g of plant sterols — These plant compounds reduce how much cholesterol your gut absorbs. Choose a food with added sterols, such as a fortified spread. If a serving has 1 g, have one with lunch and one with dinner.$cp12_p6$,
      $cp12_p7$Tips for success. If you already do the oat or bean challenge, count those foods toward today’s targets.$cp12_p7$,
      $cp12_p8$For an easy lunch, combine leftover barley, beans, vegetables, and a handful of your measured nuts.$cp12_p8$,
      $cp12_p9$If your oats provide 3 g of beta-glucan, the gel-forming fiber in oats, log 3 g toward the 20 g fiber goal. If the label gives only total fiber, a dietitian can help estimate the gel-forming share.$cp12_p9$,
      $cp12_p10$How to track it. Log each of the four amounts daily and mark estimates. Compare LDL before you start with your result near day 42 or at your next planned cholesterol test. Compare home blood pressure averages for the seven days before you start and the final seven days. After five quiet minutes, take two upper-arm readings one minute apart each morning and evening.$cp12_p10$,
      $cp12_p11$Safety. Add fiber slowly to ease gas or bloating. If using psyllium, follow the label dose and mix each dose with at least 8 ounces of water. Keep it at least two hours from medicines taken by mouth and ask your pharmacist if you need a longer gap. If you have a nut or soy allergy or a prescribed kidney diet, ask for safe substitutions. Avoid foods with added plant sterols during pregnancy or breastfeeding, or if you have sitosterolemia, a rare condition that causes plant sterols to build up. If you take the thyroid medicine levothyroxine, ask your pharmacist how to space it from soy and high-fiber meals. Check with your doctor before starting if you take medication or have a chronic condition.$cp12_p11$,
      $cp12_p12$Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp12_p12$,
      $cp12_p13$Sources. Chiavaroli L, Nishi SK, Khan TA, et al. Portfolio dietary pattern and cardiovascular disease: a systematic review and meta-analysis of controlled trials. Progress in Cardiovascular Diseases. 2018. PMID 29807048. https://pubmed.ncbi.nlm.nih.gov/29807048/$cp12_p13$,
      $cp12_p14$Jenkins DJA, Jones PJH, Lamarche B, et al. Effect of a dietary portfolio of cholesterol-lowering foods given at 2 levels of intensity of dietary advice on serum lipids in hyperlipidemia: a randomized controlled trial. JAMA. 2011. PMID 21862744. https://pubmed.ncbi.nlm.nih.gov/21862744/$cp12_p14$,
      $cp12_p15$Gylling H, Plat J, Turley S, et al. Plant sterols and plant stanols in the management of dyslipidaemia and prevention of cardiovascular disease. Atherosclerosis. 2014. PMID 24468148. https://pubmed.ncbi.nlm.nih.gov/24468148/$cp12_p15$
  ];
  new_instructions text;
  new_steps jsonb;
  new_warning text := $cp12_warn$Add fiber slowly to ease gas or bloating. If using psyllium, follow the label dose and mix each dose with at least 8 ounces of water. Keep it at least two hours from medicines taken by mouth and ask your pharmacist if you need a longer gap. If you have a nut or soy allergy or a prescribed kidney diet, ask for safe substitutions. Avoid foods with added plant sterols during pregnancy or breastfeeding, or if you have sitosterolemia, a rare condition that causes plant sterols to build up. If you take the thyroid medicine levothyroxine, ask your pharmacist how to space it from soy and high-fiber meals. Check with your doctor before starting if you take medication or have a chronic condition. Not medical advice. Keep taking prescribed medicines. Do not stop or change them.$cp12_warn$;
  new_sources jsonb := jsonb_build_array(
      jsonb_build_object('label', $cp12_sl0$Chiavaroli L, Nishi SK, Khan TA, et al. Portfolio dietary pattern and cardiovascular disease: a systematic review and meta-analysis of controlled trials. Progress in Cardiovascular Diseases. 2018. PMID 29807048$cp12_sl0$, 'url', $cp12_su0$https://pubmed.ncbi.nlm.nih.gov/29807048/$cp12_su0$),
      jsonb_build_object('label', $cp12_sl1$Jenkins DJA, Jones PJH, Lamarche B, et al. Effect of a dietary portfolio of cholesterol-lowering foods given at 2 levels of intensity of dietary advice on serum lipids in hyperlipidemia: a randomized controlled trial. JAMA. 2011. PMID 21862744$cp12_sl1$, 'url', $cp12_su1$https://pubmed.ncbi.nlm.nih.gov/21862744/$cp12_su1$),
      jsonb_build_object('label', $cp12_sl2$Gylling H, Plat J, Turley S, et al. Plant sterols and plant stanols in the management of dyslipidaemia and prevention of cardiovascular disease. Atherosclerosis. 2014. PMID 24468148$cp12_sl2$, 'url', $cp12_su2$https://pubmed.ncbi.nlm.nih.gov/24468148/$cp12_su2$)
  );
begin
  new_instructions := array_to_string(parts, E'\n\n');
  new_steps := to_jsonb(parts);

  update public.missions
  set
    instructions = new_instructions,
    how_it_works = new_steps,
    doctor_warning = new_warning,
    duration_days = 42,
    sources = new_sources
  where missions.slug = $cp12_where_slug$try-the-portfolio-diet$cp12_where_slug$
    and missions.content_review_status = 'draft'
    and (
      
missions.instructions ilike '%placeholder%'      or missions.instructions = $cp12_prev0$The Portfolio diet combines four types of food to lower LDL cholesterol, the kind that can build up in artery walls, and may also lower blood pressure a little.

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

Keep taking prescribed medicines. Do not stop or change them.$cp12_prev0$
    );

  insert into public.missions (
    slug, name, type, category, browse_rows, target_metric, instructions, how_it_works,
    duration_days, doctor_warning, science_grade, science_note, sources, status,
    content_review_status, content_review_label
  )
  select
    $cp12_slug$try-the-portfolio-diet$cp12_slug$,
    $cp12_name$Try the Portfolio Diet$cp12_name$,
    'science_backed',
    $cp12_category$lifestyle$cp12_category$,
    array[$cp12_browse_row_0$food_swaps$cp12_browse_row_0$],
    $cp12_metric$ldl$cp12_metric$,
    new_instructions,
    new_steps,
    42,
    new_warning,
    'not_yet_studied',
    $cp12_note$DRAFT, needs review.$cp12_note$,
    new_sources,
    'draft',
    'draft',
    $cp12_label$DRAFT, needs review$cp12_label$
  where not exists (
    select 1 from public.missions where slug = $cp12_slug_exists$try-the-portfolio-diet$cp12_slug_exists$
  );

  insert into public.mission_conditions (mission_id, condition_id)
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = $cp12_cond_0$blood_pressure$cp12_cond_0$
  where missions.slug = $cp12_slug_cond_0$try-the-portfolio-diet$cp12_slug_cond_0$
    and not exists (
      select 1
      from public.mission_conditions existing
      where existing.mission_id = missions.id
        and existing.condition_id = conditions.id
    );

  insert into public.mission_conditions (mission_id, condition_id)
  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = $cp12_cond_1$cholesterol$cp12_cond_1$
  where missions.slug = $cp12_slug_cond_1$try-the-portfolio-diet$cp12_slug_cond_1$
    and not exists (
      select 1
      from public.mission_conditions existing
      where existing.mission_id = missions.id
        and existing.condition_id = conditions.id
    );
end
$cp12_block$;

-- Return the filled script on the challenge page for an admin or moderator,
-- and for every member once the copy is approved. Placeholder drafts stay
-- hidden. This does not approve the copy and does not change who can open
-- a challenge.
create or replace function public.mission_detail(p_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  mission public.missions%rowtype;
  enrollment public.enrollments%rowtype;
  has_enrollment boolean := false;
  approved boolean;
  show_note boolean;
  reminder time;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  select * into mission
  from public.missions
  where slug = p_slug
    and (
      status in ('live', 'unlisted')
      or proposer_id = uid
      or public.is_moderator()
      or exists (
        select 1
        from public.enrollments
        where enrollments.member_id = uid
          and enrollments.mission_id = missions.id
      )
    );

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing');
  end if;

  approved := mission.content_review_status = 'approved';
  show_note := mission.grade_public
    and coalesce(mission.science_note, '') not ilike '%draft%'
    and coalesce(mission.science_note, '') not ilike '%sample%';

  select reminder_time into reminder
  from public.profiles
  where id = uid;

  select * into enrollment
  from public.enrollments
  where member_id = uid
    and mission_id = mission.id
  order by (status = 'active') desc, started_at desc
  limit 1;

  has_enrollment := found;

  return jsonb_build_object(
    'ok', true,
    'reminder', to_char(reminder, 'HH24:MI'),
    'mission', jsonb_build_object(
      'id', mission.id,
      'slug', mission.slug,
      'name', mission.name,
      'type', mission.type,
      'category', mission.category,
      'target', mission.target_metric,
      'days', mission.duration_days,
      'difficulty', mission.difficulty,
      'conditions', public.condition_slugs(mission.id),
      'copyApproved', approved,
      'status', mission.status,
      'instructions', case
        when mission.instructions ilike 'DRAFT, needs review.%' then null
        when mission.instructions ilike '%placeholder%' then null
        when approved or public.is_moderator() then mission.instructions
        else null
      end,
      'steps', case
        when mission.type = 'community' then mission.how_it_works
        when approved then mission.how_it_works
        else '[]'::jsonb
      end,
      'doctorWarning', case when approved then mission.doctor_warning else null end,
      'scienceGrade', case
        when mission.grade_public then mission.science_grade::text
        when approved then mission.science_grade::text
        else null
      end,
      'scienceNote', case
        when show_note then mission.science_note
        when approved then mission.science_note
        else null
      end,
      'cost', case when approved then mission.estimated_cost else null end,
      'proposer', case
        when mission.type = 'community' then (
          select profiles.username from public.profiles where profiles.id = mission.proposer_id
        )
        else null
      end,
      'amount', case when mission.type = 'community' then mission.amount_note else null end,
      'ideaSource', case when mission.type = 'community' then mission.idea_source else null end,
      'memberCount', (
        select count(distinct enrollments.member_id)::integer
        from public.enrollments
        where enrollments.mission_id = mission.id
      ),
      'flaggedByMe', exists (
        select 1
        from public.flags
        where flags.member_id = uid
          and flags.target_type = 'mission'
          and flags.target_id = mission.id
      )
    ),
    'enrollment', case when has_enrollment then jsonb_build_object(
      'id', enrollment.id,
      'status', enrollment.status,
      'startedAt', enrollment.started_at,
      'endedAt', enrollment.ended_at,
      'share', enrollment.share_results,
      'resultTag', enrollment.result_tag,
      'logDates', coalesce((
        select jsonb_agg(daily_logs.log_date order by daily_logs.log_date)
        from public.daily_logs
        where daily_logs.enrollment_id = enrollment.id
      ), '[]'::jsonb),
      'checkInWeeks', coalesce((
        select jsonb_agg(check_ins.week_number order by check_ins.week_number)
        from public.check_ins
        where check_ins.enrollment_id = enrollment.id
      ), '[]'::jsonb)
    ) else null end,
    'readings', case when has_enrollment then coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'metric', readings.metric,
          'value', readings.value,
          'unit', readings.unit,
          'measuredAt', readings.measured_at,
          'enteredAt', readings.entered_at
        )
        order by readings.measured_at desc
      )
      from public.readings
      where readings.member_id = uid
        and (
          readings.enrollment_id = enrollment.id
          or exists (
            select 1
            from public.reading_enrollments linked
            where linked.reading_id = readings.id
              and linked.enrollment_id = enrollment.id
          )
          or (
            readings.enrollment_id is null
            and readings.link_mode = 'window'
            and readings.measured_at >= enrollment.started_at - interval '30 days'
            and readings.measured_at <= coalesce(enrollment.ended_at, now())
          )
        )
    ), '[]'::jsonb) else '[]'::jsonb end
  );
end;
$$;


select
  slug,
  status,
  content_review_status,
  duration_days,
  (instructions like '%Daily instructions.%') as has_daily_instructions,
  (instructions like '%Not medical advice.%') as has_disclaimer,
  (instructions like '%Sources.%') as has_sources
from public.missions
where slug in (
  $check_1$psyllium-10g-a-day$check_1$,
  $check_2$build-a-dash-plate$check_2$,
  $check_3$30-minute-daily-walk$check_3$,
  $check_4$switch-to-filtered-coffee$check_4$,
  $check_5$cut-sodium$check_5$,
  $check_6$oats-every-morning$check_6$,
  $check_7$lift-twice-a-week$check_7$,
  $check_8$add-a-scoop-of-beans$check_8$,
  $check_9$olive-oil-for-butter$check_9$,
  $check_10$take-an-alcohol-break$check_10$,
  $check_11$switch-your-cooking-salt$check_11$,
  $check_12$try-the-portfolio-diet$check_12$
)
order by slug;
