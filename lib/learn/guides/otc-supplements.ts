import { CIR_2025_URL, CIR_2026_LIPIDS_URL, REDUCE_IT_NEJM_URL, STRENGTH_URL, VITAL_OMEGA_URL } from "./common.ts";
import { supplementGuide, type SupplementSeed } from "./make-supplement.ts";
import type { GuideSpec } from "./types.ts";

const GARLIC_BP_URL = "https://doi.org/10.1186/s12872-016-0257-8";
const BERBERINE_URL = "https://doi.org/10.1016/j.phymed.2018.09.212";
const RYR_URL = "https://doi.org/10.1016/j.amjcard.2008.02.056";
const RYR_REVIEW_URL = "https://doi.org/10.1016/j.atherosclerosis.2015.04.017";
const HAWTHORN_URL = "https://doi.org/10.1002/14651858.CD005312.pub2";
const COCOA_URL = "https://doi.org/10.1002/14651858.CD008893.pub3";
const COSMOS_URL = "https://doi.org/10.1093/ajcn/nqac055";
const COQ10_URL = "https://doi.org/10.1038/sj.jhh.1002138";
const MAGNESIUM_URL = "https://doi.org/10.1161/HYPERTENSIONAHA.116.07664";
const BEETROOT_URL = "https://doi.org/10.3945/jn.113.175778";
const HIBISCUS_URL = "https://doi.org/10.1097/HJH.0000000000000585";
const GREEN_TEA_URL = "https://doi.org/10.3945/ajcn.110.010926";
const BERGAMOT_URL = "https://doi.org/10.3389/fendo.2019.00702";
const OLIVE_LEAF_URL = "https://doi.org/10.1016/j.phymed.2010.08.016";
const GLUCOMANNAN_URL = "https://doi.org/10.1093/ajcn/88.4.1167";
const CURCUMIN_URL = "https://doi.org/10.1002/ptr.6324";
const CINNAMON_URL = "https://doi.org/10.1016/j.jacl.2017.03.007";
const GINGER_URL = "https://doi.org/10.1002/ptr.6321";
const ARGININE_URL = "https://doi.org/10.1016/j.ahj.2011.07.021";
const FDA_RYR_URL =
  "https://www.fda.gov/food/dietary-supplements/dietary-supplement-ingredient-directory";

const guideline = (extra: { label: string; url: string }[]): SupplementSeed["sources"] => [
  {
    label: "2025 AHA/ACC Guideline for High Blood Pressure, Circulation 2025",
    url: CIR_2025_URL,
  },
  {
    label: "2026 ACC/AHA Guideline on the Management of Dyslipidemia, Circulation 2026",
    url: CIR_2026_LIPIDS_URL,
  },
  ...extra,
];

function otc(
  slug: string,
  title: string,
  conditions: SupplementSeed["conditions"],
  hero: [string, string, string],
  meaningTitle: string,
  meaning: string[],
  cards: SupplementSeed["cards"],
  extra: { label: string; url: string }[],
): GuideSpec {
  return supplementGuide({
    slug,
    title,
    conditions,
    heroValue: hero[0],
    heroUnit: hero[1],
    heroSide: hero[2],
    meaningTitle,
    meaning,
    cards,
    sources: guideline(extra),
  });
}

export const otcSupplementGuides: GuideSpec[] = [
  otc(
    "garlic",
    "Garlic",
    ["blood_pressure", "cholesterol"],
    ["Modest", "", "average systolic drop in some garlic-powder trials; lipid effects are smaller and mixed"],
    "Aged garlic and garlic powder have the trial pile. Cooking garlic in dinner is not the same dose.",
    [
      `A 2016 meta-analysis of garlic powder found a modest systolic drop versus placebo in people with hypertension ([Ried, BMC Cardiovasc Disord 2016](${GARLIC_BP_URL})). LDL changes, when present, are smaller than a statin. Breath and gut upset are common.`,
      `This is not a reason to skip a prescribed blood-pressure tablet or a statin. Standardized aged-garlic products were used in many trials — supermarket cloves vary.`,
    ],
    [
      { title: "Powder is the trial form", body: "Food garlic still belongs on the plate. It is not the milligram amount in the papers.", graphic: "produce" },
      { title: "Bleeding and surgery", body: "Tell the surgeon and the prescriber. Garlic can thin clotting a little.", graphic: "office" },
      { title: "Breath and stomach", body: "The everyday reasons people stop.", graphic: "snapshot" },
      { title: "Not a statin", body: "If LDL needs a 30–50% drop, this bottle will not do that job.", graphic: "plaque" },
    ],
    [{ label: "Ried, BMC Cardiovasc Disord 2016", url: GARLIC_BP_URL }],
  ),
  otc(
    "turmeric",
    "Turmeric (curcumin)",
    ["blood_pressure", "cholesterol"],
    ["Mixed", "", "some curcumin trials report small pressure or triglyceride shifts; quality and dose vary widely"],
    "The yellow spice is not the same as a high-dose curcumin extract with piperine.",
    [
      `Curcumin extracts have mixed, usually small effects on blood pressure and lipids in short trials ([Hadi et al., Phytother Res 2019](${CURCUMIN_URL})). Bioavailability tricks (piperine, phytosomes) change blood levels and interaction lists.`,
      `Turmeric in food is a cooking choice. Capsules at trial doses can affect liver enzymes and blood thinners. Collective Proof does not treat curry as a prescription.`,
    ],
    [
      { title: "Food versus extract", body: "A pinch in lentils is not 1,000 mg of curcumin twice a day.", graphic: "produce" },
      { title: "Liver", body: "Rare enzyme rises. Call for dark urine or yellow eyes.", graphic: "organ" },
      { title: "Piperine", body: "Black-pepper extract raises levels of other drugs too. Show the bottle.", graphic: "office" },
      { title: "Stains and stomach", body: "Reflux is common. It is not an allergy by itself.", graphic: "snapshot" },
    ],
    [{ label: "Hadi et al., Phytother Res 2019", url: CURCUMIN_URL }],
  ),
  otc(
    "berberine",
    "Berberine",
    ["cholesterol", "blood_pressure"],
    ["LDL", "", "some randomized trials report LDL and glucose drops; quality is uneven and drug interactions are real"],
    "A plant alkaloid that acts a bit like a metabolic drug, not a vitamin.",
    [
      `Berberine has randomized data for LDL and fasting glucose, with heterogeneous quality ([Ju et al., Phytomedicine 2018](${BERBERINE_URL})). It can inhibit CYP3A4 and P-glycoprotein — that is a pharmacist problem next to many heart and transplant medicines.`,
      `Gut upset is common. It is not a high-intensity statin. Do not stack it quietly next to a new prescription list.`,
    ],
    [
      { title: "Show every bottle", body: "CYP3A4 and transporter fights are the safety story.", graphic: "office" },
      { title: "Glucose", body: "If you use insulin or a sulfonylurea, lows are possible. Recheck.", graphic: "snapshot" },
      { title: "Gut", body: "Cramp and diarrhea stop many people.", graphic: "produce" },
      { title: "Pregnancy", body: "Avoid. This is not a casual prenatal capsule.", graphic: "organ" },
    ],
    [{ label: "Ju et al., Phytomedicine 2018", url: BERBERINE_URL }],
  ),
  otc(
    "red-yeast-rice",
    "Red yeast rice",
    ["cholesterol"],
    ["Statin-like", "", "monacolin K is chemically lovastatin. Amounts in bottles vary, and some products have been contaminated"],
    "This is closer to a low-dose statin than to a vitamin. Treat it that way.",
    [
      `Red yeast rice that contains monacolin K lowers LDL because monacolin K is lovastatin. A Chinese coronary trial used a concentrated extract ([Lu et al., Am J Cardiol 2008](${RYR_URL})). A systematic review found LDL drops with the same muscle and liver cautions as statins ([Gerards et al., Atherosclerosis 2015](${RYR_REVIEW_URL})).`,
      `U.S. bottles are poorly standardized. Some have little monacolin K. Some have citrinin, a kidney toxin. Do not combine with a prescribed statin. FDA has warned manufacturers about undeclared lovastatin.`,
    ],
    [
      { title: "Do not pair with a statin", body: "That is two lovastatin-family drugs. Muscle injury risk stacks.", graphic: "organ" },
      { title: "Brand is not a dose", body: "Ask before copying a milligram from a forum.", graphic: "snapshot" },
      { title: "Citrinin", body: "Contamination is why some clinicians prefer a regulated statin you can actually measure.", graphic: "office" },
      { title: "Pregnancy", body: "Same rule as a statin. Do not use.", graphic: "systolic" },
    ],
    [
      { label: "Lu et al., Am J Cardiol 2008", url: RYR_URL },
      { label: "Gerards et al., Atherosclerosis 2015", url: RYR_REVIEW_URL },
      { label: "FDA dietary supplement ingredient directory", url: FDA_RYR_URL },
    ],
  ),
  otc(
    "hawthorn",
    "Hawthorn",
    ["blood_pressure"],
    ["Mixed", "", "older heart-failure extracts are not the same as a blood-pressure capsule on a drugstore shelf"],
    "A traditional Crataegus leaf-and-flower extract. Evidence is stronger in some heart-failure protocols than in ordinary hypertension.",
    [
      `Hawthorn (Crataegus) has mixed blood-pressure data. Cochrane-level reviews of heart-failure extracts did not give a clean hypertension indication ([Pittler et al., Cochrane](${HAWTHORN_URL})). Drops, when seen, are modest.`,
      `It can potentiate blood-pressure medicines and digoxin. Dizziness and gut upset occur. Do not use it as a substitute for a heart-failure plan.`,
    ],
    [
      { title: "Ask which job it is doing", body: "Heart-failure extract versus a BP blog post are different products.", graphic: "office" },
      { title: "Dizziness", body: "Stacking with a pressure tablet can drop you too far.", graphic: "systolic" },
      { title: "Digoxin and antiarrhythmics", body: "Pharmacist check.", graphic: "organ" },
      { title: "Not first-line HTN", body: "ACE/ARB, CCB, and thiazide-like diuretics have the modern outcome pile.", graphic: "snapshot" },
    ],
    [{ label: "Pittler et al., Cochrane Review, hawthorn extract", url: HAWTHORN_URL }],
  ),
  otc(
    "cocoa-flavanols",
    "Cocoa flavanols",
    ["blood_pressure"],
    ["2–3", "mm Hg", "typical systolic drop in flavanol trials; a candy bar is not the protocol"],
    "Flavanol-rich cocoa is the trial ingredient. Sugar-heavy chocolate is not.",
    [
      `A Cochrane review of flavanol-rich cocoa found a small systolic drop versus control ([Ried et al., 2017](${COCOA_URL})). COSMOS tested a cocoa-extract capsule for cardiovascular events in older adults and did not show a clear primary-event win ([Sesso et al., Am J Clin Nutr 2022](${COSMOS_URL})).`,
      `Dark chocolate still carries calories, sugar, and saturated fat. A flavanol capsule is a different product from a dessert.`,
    ],
    [
      { title: "Read flavanol milligrams", body: "Percent cacao is not a dose.", graphic: "snapshot" },
      { title: "Calories still count", body: "A nightly chocolate bar is a food pattern, not a trial arm.", graphic: "produce" },
      { title: "Caffeine and reflux", body: "Cocoa can bother sleep and the gullet.", graphic: "rest" },
      { title: "Small millimetres", body: "Useful as a food swap. Not a replacement for a pressure tablet.", graphic: "systolic" },
    ],
    [
      { label: "Ried et al., Cochrane Review, cocoa flavanols 2017", url: COCOA_URL },
      { label: "Sesso et al., COSMOS, Am J Clin Nutr 2022", url: COSMOS_URL },
    ],
  ),
  otc(
    "fish-oil",
    "Fish oil",
    ["cholesterol", "blood_pressure"],
    ["TG", "", "over-the-counter mixed EPA/DHA mainly lowers triglycerides. It is not icosapent ethyl"],
    "Grocery fish oil is not the REDUCE-IT capsule. Dose is grams, not a 1,000 mg ‘once a day’ gummy.",
    [
      `Mixed EPA/DHA supplements lower triglycerides. STRENGTH did not show an event win for a mixed omega-3 versus corn oil ([Nicholls et al., JAMA 2020](${STRENGTH_URL})). VITAL’s prescription-strength omega-3 arm was mixed for first events ([Manson et al., NEJM 2019](${VITAL_OMEGA_URL})). REDUCE-IT used purified EPA 4 g daily — a prescription product ([Bhatt et al., NEJM 2019](${REDUCE_IT_NEJM_URL})).`,
      `Burps, fish taste, and a small atrial-fibrillation signal at high dose are the practical limits. Bleeding risk rises a little with anticoagulants.`,
    ],
    [
      { title: "Read EPA versus mix", body: "The bottle name is not trivia. See [Icosapent ethyl](/learn/icosapent-ethyl).", graphic: "snapshot" },
      { title: "Grams, not one gummy", body: "Trial doses are grams a day.", graphic: "office" },
      { title: "Palpitations", body: "High-dose omega-3s can raise atrial fibrillation. Call.", graphic: "organ" },
      { title: "On a statin already", body: "Fish oil is not an LDL replacement.", graphic: "plaque" },
    ],
    [
      { label: "Nicholls et al., STRENGTH, JAMA 2020", url: STRENGTH_URL },
      { label: "Manson et al., VITAL, N Engl J Med 2019", url: VITAL_OMEGA_URL },
      { label: "Bhatt et al., REDUCE-IT, N Engl J Med 2019", url: REDUCE_IT_NEJM_URL },
    ],
  ),
  otc(
    "coq10",
    "Coenzyme Q10",
    ["blood_pressure"],
    ["Small", "", "some meta-analyses report a modest systolic drop; it is not an LDL drug"],
    "A mitochondrial cofactor often sold next to statins for muscle complaints. Evidence for pressure is modest.",
    [
      `CoQ10 (ubiquinone or ubiquinol) has small, mixed blood-pressure trials ([Rosenfeldt et al., J Hum Hypertens 2007](${COQ10_URL})). It does not lower LDL. Statin-associated muscle symptoms are a separate, still-debated use — see [Statin muscle aches](/learn/statin-muscle-aches).`,
      `It is usually well tolerated. It can interact with warfarin. This is not a reason to stop a statin you tolerate.`,
    ],
    [
      { title: "Not an LDL tool", body: "If the panel is the question, this is the wrong aisle.", graphic: "plaque" },
      { title: "Warfarin", body: "INR can shift. Recheck if you start or stop it.", graphic: "office" },
      { title: "Ubiquinone vs ubiquinol", body: "Marketing more than a reason to skip the prescriber.", graphic: "snapshot" },
      { title: "Statin muscle", body: "Ask before treating muscle pain with a capsule alone.", graphic: "organ" },
    ],
    [{ label: "Rosenfeldt et al., J Hum Hypertens 2007", url: COQ10_URL }],
  ),
  otc(
    "magnesium",
    "Magnesium",
    ["blood_pressure"],
    ["Modest", "", "elemental magnesium in some trials lowers systolic pressure a little; diarrhea is the dose limiter"],
    "A mineral. Oxide, citrate, glycinate, and oxide-in-a-multivitamin are not interchangeable milligrams.",
    [
      `A 2016 dose-response meta-analysis found a small systolic drop with magnesium supplementation ([Zhang et al., Hypertension 2016](${MAGNESIUM_URL})). People with reduced kidney function can raise serum magnesium too far.`,
      `Food magnesium (beans, greens, nuts) is the safer default. Oxide often loosens stool before it fixes a pressure reading.`,
    ],
    [
      { title: "Kidney first", body: "Do not start a high-dose magnesium tablet on a falling eGFR without a plan.", graphic: "organ" },
      { title: "Elemental milligrams", body: "400 mg oxide is not 400 mg elemental.", graphic: "snapshot" },
      { title: "Diarrhea", body: "The usual stop reason. Citrate and oxide are the loosest.", graphic: "produce" },
      { title: "Food still counts", body: "DASH-style plates already carry magnesium.", graphic: "office" },
    ],
    [{ label: "Zhang et al., Hypertension 2016", url: MAGNESIUM_URL }],
  ),
  otc(
    "beetroot",
    "Beetroot",
    ["blood_pressure"],
    ["Nitrate", "", "beet juice trials show short-term systolic drops from dietary nitrate; capsules are less consistent"],
    "Inorganic nitrate becomes nitric oxide. The trial drink is not a candy-red gummy.",
    [
      `Beetroot juice rich in nitrate can lower systolic pressure in the hours after a dose, with meta-analytic support ([Siervo et al., J Nutr 2013](${BEETROOT_URL})). Pink urine and stool are expected. Kidney-stone formers and people on organic nitrates should ask first.`,
      `Powder and capsules vary in nitrate content. A one-off juice is not a replacement for a daily pressure tablet.`,
    ],
    [
      { title: "Pink pee is expected", body: "Beeturia is not blood.", graphic: "snapshot" },
      { title: "Nitrate drugs", body: "Ask before stacking with nitroglycerin or similar.", graphic: "office" },
      { title: "Stones", body: "Oxalate load matters for some people.", graphic: "organ" },
      { title: "Juice versus gummy", body: "If the label has no nitrate milligrams, it is not the trial.", graphic: "produce" },
    ],
    [{ label: "Siervo et al., J Nutr 2013", url: BEETROOT_URL }],
  ),
  otc(
    "hibiscus",
    "Hibiscus",
    ["blood_pressure"],
    ["Tea", "", "sour tea trials report modest systolic drops; extracts are less standardized"],
    "Hibiscus sabdariffa tea (sour tea) is the usual studied form.",
    [
      `A meta-analysis of hibiscus found a modest systolic drop versus control ([Serban et al., J Hypertens 2015](${HIBISCUS_URL})). Many trials used tea, not a 500 mg capsule. It can potentiate pressure medicines and may affect some liver-metabolized drugs.`,
      `Sour taste and a diuretic feel are common. This is a beverage experiment more than a miracle capsule.`,
    ],
    [
      { title: "Tea was the trial", body: "Ask how many cups the paper used before copying a pill.", graphic: "snapshot" },
      { title: "Pressure can fall further", body: "If you already take a tablet, recheck home readings.", graphic: "systolic" },
      { title: "Pregnancy", body: "Skip concentrated extracts unless a clinician says otherwise.", graphic: "office" },
      { title: "Not a DASH replacement", body: "The plate still matters more.", graphic: "produce" },
    ],
    [{ label: "Serban et al., J Hypertens 2015", url: HIBISCUS_URL }],
  ),
  otc(
    "green-tea-extract",
    "Green tea extract",
    ["cholesterol"],
    ["Modest LDL", "", "catechin extracts can lower LDL a little; concentrated pills have a rare liver-injury signal"],
    "Brewed tea is a drink. EGCG capsules are a drug-like dose.",
    [
      `Catechin-rich green tea extracts have small LDL effects in some trials ([Zheng et al., Am J Clin Nutr 2011](${GREEN_TEA_URL})). Concentrated EGCG pills have a documented, uncommon liver-injury risk. Brewed tea is the lower-risk way to take the same plant.`,
      `Caffeine still counts. This is not a statin.`,
    ],
    [
      { title: "Prefer the cup", body: "Liver reports cluster on extracts, not ordinary tea.", graphic: "produce" },
      { title: "Dark urine or yellow eyes", body: "Stop and call.", graphic: "organ" },
      { title: "Caffeine", body: "Sleep and pulse can shift.", graphic: "rest" },
      { title: "Small LDL", body: "Useful as a drink swap. Not a 50% drop.", graphic: "plaque" },
    ],
    [{ label: "Zheng et al., Am J Clin Nutr 2011", url: GREEN_TEA_URL }],
  ),
  otc(
    "bergamot",
    "Bergamot",
    ["cholesterol"],
    ["Small LDL", "", "citrus bergamot extracts have small lipid trials; brands and flavonoid doses vary"],
    "A Mediterranean citrus extract sold for LDL. The pile is smaller than for statins, ezetimibe, or psyllium.",
    [
      `Bergamot polyphenol extracts have randomized lipid data of modest size and mixed quality ([Lamiquiz-Moneo / reviews](${BERGAMOT_URL})). LDL drops, when reported, are smaller than a moderate-intensity statin.`,
      `Heartburn and muscle complaints appear in some reports. Do not treat it as red-yeast-rice-without-the-warning.`,
    ],
    [
      { title: "Small trials", body: "Ask how we will know it worked on the next panel.", graphic: "snapshot" },
      { title: "Not a statin substitute", body: "If the goal is a 50% LDL drop, this is the wrong tool.", graphic: "plaque" },
      { title: "Gut", body: "Citrus extracts can burn.", graphic: "produce" },
      { title: "Show the bottle", body: "Flavonoid milligrams differ by brand.", graphic: "office" },
    ],
    [{ label: "Lamiquiz-Moneo et al., Front Endocrinol 2019", url: BERGAMOT_URL }],
  ),
  otc(
    "olive-leaf",
    "Olive leaf",
    ["blood_pressure"],
    ["Small", "", "one well-known oleuropein trial reported a drop similar to a low-dose captopril arm; replication is thin"],
    "Oleuropein-rich olive-leaf extract is not the same as cooking with olive oil.",
    [
      `A 2011 randomized trial of olive-leaf extract found a blood-pressure drop versus captopril 12.5–25 mg in stage-1 hypertension ([Susalit et al., Phytomedicine 2011](${OLIVE_LEAF_URL})). That is one trial, not a guideline class.`,
      `Using extra-virgin olive oil in food is the better-supported pattern — see [Use olive or canola oil](/learn/olive-canola-or-coconut-pick-a-cooking-fat-for-the-job). The leaf capsule is extra.`,
    ],
    [
      { title: "Oil on the plate first", body: "PREDIMED used oil as food, not a leaf pill.", graphic: "produce" },
      { title: "One headline trial", body: "Replication is thinner than for DASH or a thiazide.", graphic: "snapshot" },
      { title: "Gut and dizziness", body: "Recheck home numbers if you already take a tablet.", graphic: "systolic" },
      { title: "Allergy", body: "Olive-family sensitivity is uncommon and still real.", graphic: "office" },
    ],
    [{ label: "Susalit et al., Phytomedicine 2011", url: OLIVE_LEAF_URL }],
  ),
  otc(
    "glucomannan",
    "Glucomannan",
    ["cholesterol"],
    ["Fiber", "", "konjac fiber can lower LDL a little and help satiety; choking risk if it is not taken with enough water"],
    "A gel-forming soluble fiber from konjac root. Swallowing dry powder is dangerous.",
    [
      `Glucomannan has randomized data for a modest LDL drop and some weight effects ([Sood et al., Am J Clin Nutr 2008](${GLUCOMANNAN_URL})). It must be taken with a full glass of water. Capsules have caused choking and obstruction.`,
      `Psyllium has a larger lipid-trial pile — see [Taking psyllium for LDL](/learn/taking-psyllium-for-ldl-dose-water-and-timing). Space other oral medicines.`,
    ],
    [
      { title: "Full glass of water", body: "Never swallow the powder or tablet dry.", graphic: "snapshot" },
      { title: "Choking", body: "People with swallowing trouble should skip it.", graphic: "organ" },
      { title: "Space medicines", body: "Gel-forming fiber binds other pills.", graphic: "office" },
      { title: "Psyllium may be simpler", body: "The labeled husk grams are easier to match to trials.", graphic: "produce" },
    ],
    [{ label: "Sood et al., Am J Clin Nutr 2008", url: GLUCOMANNAN_URL }],
  ),
  otc(
    "cinnamon",
    "Cinnamon",
    ["cholesterol"],
    ["Small", "", "some cassia-cinnamon trials report triglyceride or glucose shifts; coumarin in cassia is a liver issue at high dose"],
    "A baking spice. Cassia (common grocery cinnamon) is not Ceylon, and the coumarin content differs.",
    [
      `Cinnamon capsules have mixed, usually small lipid and glucose findings ([Maierean et al., J Clin Lipidol 2017](${CINNAMON_URL})). Cassia cinnamon contains coumarin, which can stress the liver at supplement doses.`,
      `A sprinkle on oats is food. Grams of cassia in a capsule are a different exposure.`,
    ],
    [
      { title: "Cassia versus Ceylon", body: "Grocery cinnamon is usually cassia. Coumarin is the catch.", graphic: "produce" },
      { title: "Liver", body: "High-dose cassia is a reason to stop and call if enzymes rise.", graphic: "organ" },
      { title: "Glucose", body: "Not a diabetes drug. Recheck if you use insulin.", graphic: "office" },
      { title: "Tiny lipid effect", body: "Do not skip a statin for cinnamon toast.", graphic: "plaque" },
    ],
    [{ label: "Maierean et al., J Clin Lipidol 2017", url: CINNAMON_URL }],
  ),
  otc(
    "ginger",
    "Ginger",
    ["blood_pressure", "cholesterol"],
    ["Small", "", "some trials report modest pressure or triglyceride changes; food ginger is not a 2 g extract"],
    "A kitchen rhizome. Extracts used in papers are concentrated.",
    [
      `Ginger extracts have small, mixed blood-pressure and triglyceride findings ([Hasani et al., Phytother Res 2019](${GINGER_URL})). Heartburn and, at high dose, a bleeding nudge with anticoagulants are the practical limits.`,
      `Ginger tea for nausea is not a hypertension protocol.`,
    ],
    [
      { title: "Food versus grams", body: "Trial capsules are not a slice in stir-fry.", graphic: "produce" },
      { title: "Heartburn", body: "The usual stop.", graphic: "snapshot" },
      { title: "Blood thinners", body: "Tell the prescriber.", graphic: "office" },
      { title: "Gallbladder", body: "High-dose extracts can bother some people with stones.", graphic: "organ" },
    ],
    [{ label: "Hasani et al., Phytother Res 2019", url: GINGER_URL }],
  ),
  otc(
    "l-arginine",
    "L-arginine",
    ["blood_pressure"],
    ["NO", "", "an amino-acid precursor of nitric oxide. Some trials show a small systolic drop; herpes flares and gut upset occur"],
    "A conditionally essential amino acid sold for ‘circulation.’ It is not a first-line pressure tablet.",
    [
      `L-arginine can lower systolic pressure a little in some randomized work ([Dong et al., Am Heart J 2011](${ARGININE_URL})). Post-heart-attack arginine has a cautionary history in one older trial. People with active herpes sometimes report flares.`,
      `Citrulline is a related product. Neither replaces ACE/ARB, CCB, or thiazide-like therapy.`,
    ],
    [
      { title: "Gut and flushing", body: "Common at gram doses.", graphic: "snapshot" },
      { title: "After a heart attack", body: "Do not start this from a forum. Ask the cardiology clinic.", graphic: "plaque" },
      { title: "Herpes", body: "Some people flare. Say so if that is your history.", graphic: "office" },
      { title: "Blood pressure tablets first", body: "This is an add-on question, not a foundation.", graphic: "systolic" },
    ],
    [{ label: "Dong et al., Am Heart J 2011", url: ARGININE_URL }],
  ),
];
