import { GUIDELINE_URL } from "../../ldl/evidence.ts";
import { cttFewerPercent } from "./math.ts";
import {
  FOUR_S_URL,
  AIM_HIGH_URL,
  CLEAR_NEJM_URL,
  ELIPSE_GOFH_URL,
  FIELD_URL,
  FOURIER_NEJM_URL,
  HPS_URL,
  HPS2_THRIVE_URL,
  IMPROVE_IT_NEJM_URL,
  JUPITER_URL,
  ODYSSEY_NEJM_URL,
  ORION_NEJM_URL,
  PROVE_IT_URL,
  REDUCE_IT_NEJM_URL,
  STOMP_JAMA_URL,
  STRENGTH_URL,
  TNT_URL,
} from "./common.ts";
import { medicationGuide, type MedicationSeed } from "./make-medication.ts";
import type { GuideSpec } from "./types.ts";

const g = GUIDELINE_URL;
const lipidSources = (extra: { label: string; url: string }[]) => [
  { label: "2026 ACC/AHA Guideline on the Management of Dyslipidemia, Circulation 2026", url: g },
  ...extra,
];

const q = [
  "Is my LDL still above the goal that would justify this drug?",
  "How will we know it worked on the next panel?",
  "What side effects should send me in versus which can wait for a call?",
  "How does this sit next to my statin or other lipid medicines?",
];

function drug(
  slug: string,
  title: string,
  action: string,
  hero: [string, string, string],
  meaningTitle: string,
  meaning: string[],
  cards: MedicationSeed["cards"],
  related: { href: string; label: string },
  sources: { label: string; url: string }[],
  extra?: Partial<MedicationSeed>,
) {
  return medicationGuide({
    slug,
    title,
    condition: "cholesterol",
    actionTarget: action,
    heroValue: hero[0],
    heroUnit: hero[1],
    heroSide: hero[2],
    meaningTitle,
    meaning,
    cards,
    related,
    questions: q,
    sources: lipidSources(sources),
    ...extra,
  });
}

const statinRel = { href: "/learn/statin-muscle-aches", label: "Statin muscle aches: what the research says" };
const ezeRel = { href: "/learn/ezetimibe-explained", label: "Ezetimibe, explained" };

export const lipidMedicationGuides: GuideSpec[] = [
  drug(
    "statins-explained",
    "Statins, explained",
    "item/atorvastatin",
    [`${cttFewerPercent(1)}%`, "", "fewer major vascular events (heart attack, coronary death, stroke, or coronary revascularization) per 38.67 mg/dL (1 mmol/L) lower LDL in the Cholesterol Treatment Trialists’ statin analysis"],
    "They block HMG-CoA reductase in the liver so the liver pulls more LDL out of blood.",
    [
      `Statins (atorvastatin, rosuvastatin, simvastatin, pravastatin, lovastatin, fluvastatin, pitavastatin) are first-line LDL drugs in the 2026 US lipid guideline. High-intensity regimens (atorvastatin 40–80 mg, rosuvastatin 20–40 mg) typically cut LDL about **50% or more**. Moderate-intensity cuts about **30–49%**.`,
      `CTT found about **${cttFewerPercent(1)}%** fewer major vascular events per 1 mmol/L lower LDL. 4S, HPS, TNT, PROVE-IT, CARDS, and JUPITER are among the named trials. Muscle symptoms are real and smaller versus placebo in blinded work — see [Statin muscle aches](/learn/statin-muscle-aches) and STOMP ([Parker et al., 2013](${STOMP_JAMA_URL})).`,
    ],
    [
      { title: "Intensity is a percent, not a brand", body: "Atorvastatin 20 mg is moderate. Atorvastatin 80 mg is high. The name on the bottle is not the intensity.", graphic: "snapshot" },
      { title: "Night versus morning", body: "Short-acting simvastatin is often at night. Atorvastatin and rosuvastatin can be any consistent time.", graphic: "rest" },
      { title: "Grapefruit and simvastatin", body: "Simvastatin has more food and drug interactions than pravastatin or rosuvastatin.", graphic: "produce" },
      { title: "Do not stop after the panel looks pretty", body: "The prevention is the years of lower LDL, not a single goal-post photo.", graphic: "plaque" },
    ],
    statinRel,
    [
      { label: "Cholesterol Treatment Trialists’ Collaboration, Lancet 2010", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2988224" },
      { label: "Parker et al., STOMP, JAMA Intern Med 2013", url: STOMP_JAMA_URL },
      { label: "Scandinavian Simvastatin Survival Study (4S), Lancet 1994", url: FOUR_S_URL },
    ],
  ),
  drug(
    "pcsk9-inhibitors-explained",
    "PCSK9 inhibitors, explained",
    "item/pcsk9-inhibitor",
    ["59%", "", "LDL drop with evolocumab on top of a statin in FOURIER (about 59% at 48 weeks)"],
    "Antibodies that let the liver keep more LDL receptors.",
    [
      `PCSK9 is a protein that destroys LDL receptors. **Evolocumab** and **alirocumab** are monoclonal antibodies given as shots every 2–4 weeks. They lower LDL about **50–60%** on top of a statin. FOURIER (evolocumab) and ODYSSEY OUTCOMES (alirocumab) showed fewer cardiovascular events in high-risk people already on statins ([Sabatine et al., NEJM 2017](${FOURIER_NEJM_URL}); [Schwartz et al., NEJM 2018](${ODYSSEY_NEJM_URL})).`,
      `Inclisiran is a related idea (siRNA that turns PCSK9 production down) with two shots a year after the start. See [Inclisiran](/learn/inclisiran). These shots do not replace a statin you can take.`,
    ],
    [
      { title: "A shot, not a tablet", body: "Injection-site reactions are the everyday nuisance. The pen technique matters.", graphic: "snapshot" },
      { title: "On top of a statin", body: "FOURIER and ODYSSEY OUTCOMES were add-on trials.", graphic: "plaque" },
      { title: "Very low LDL", body: "Trials reached LDL well below 40 mg/dL without a new safety signal that stopped the class. Report new symptoms anyway.", graphic: "office" },
      { title: "Cost and prior authorization", body: "A clinic problem, not a reason to invent a DIY dose.", graphic: "office" },
    ],
    { href: "/learn/statins-explained", label: "Statins, explained" },
    [
      { label: "Sabatine et al., FOURIER, N Engl J Med 2017", url: FOURIER_NEJM_URL },
      { label: "Schwartz et al., ODYSSEY OUTCOMES, N Engl J Med 2018", url: ODYSSEY_NEJM_URL },
    ],
  ),
  drug(
    "inclisiran",
    "Inclisiran",
    "item/pcsk9-inhibitor",
    ["51%", "", "LDL drop in pooled ORION-9, -10, and -11, added to a statin"],
    "A small interfering RNA shot that tells the liver to make less PCSK9.",
    [
      `Inclisiran is given at the start, at 3 months, then every 6 months. Pooled ORION-9/10/11 showed about **50%** LDL lowering on top of background therapy ([Ray / Wright et al., NEJM 2020](${ORION_NEJM_URL})). Cardiovascular outcome trials were still maturing after those lipid papers.`,
      `It is not a statin replacement. Injection-site reactions occur. It is given in clinic, which is a feature if remembering pens is hard.`,
    ],
    [
      { title: "Twice a year after the load", body: "Missing the clinic appointment is how the LDL climbs.", graphic: "rest" },
      { title: "On a statin if you can take one", body: "Background therapy in ORION was a statin ± ezetimibe.", graphic: "plaque" },
      { title: "Not a PCSK9 antibody", body: "Different molecule, similar pathway. You do not take both without a specialist plan.", graphic: "snapshot" },
      { title: "Pregnancy", body: "Ask. Long-acting RNA drugs are not casual in pregnancy.", graphic: "organ" },
    ],
    { href: "/learn/pcsk9-inhibitors-explained", label: "PCSK9 inhibitors, explained" },
    [{ label: "Ray et al., ORION-10 and ORION-11, N Engl J Med 2020", url: ORION_NEJM_URL }],
  ),
  drug(
    "bempedoic-acid",
    "Bempedoic acid",
    "item/atorvastatin",
    ["13%", "", "relative drop in major adverse cardiovascular events in CLEAR Outcomes among statin-intolerant people"],
    "It blocks ATP-citrate lyase, a step before the statin enzyme, and is activated in the liver, not in muscle.",
    [
      `Bempedoic acid is a daily tablet. CLEAR Outcomes enrolled people who could not or would not take a recommended statin dose and found a hazard ratio of **0.87** for the primary MACE end point (about a **13%** relative reduction) ([Nissen et al., NEJM 2023](${CLEAR_NEJM_URL})). LDL fell about **20–25%**.`,
      `Uric acid and gout can rise. Tendon rupture is an uncommon labeled risk. It is often paired with ezetimibe in a combination tablet.`,
    ],
    [
      { title: "Statin-intolerant trials", body: "CLEAR Outcomes is the outcome story. It is not a reason to skip a statin you tolerate.", graphic: "snapshot" },
      { title: "Gout", body: "Tell the prescriber about prior gout. Recheck uric acid if joints flare.", graphic: "organ" },
      { title: "Tendon pain", body: "New tendon pain or rupture needs a call.", graphic: "office" },
      { title: "With ezetimibe", body: "A common pairing. See [Ezetimibe](/learn/ezetimibe-explained).", graphic: "plaque" },
    ],
    ezeRel,
    [{ label: "Nissen et al., CLEAR Outcomes, N Engl J Med 2023", url: CLEAR_NEJM_URL }],
  ),
  drug(
    "bile-acid-sequestrants-explained",
    "Bile-acid sequestrants",
    "item/atorvastatin",
    ["BAS", "", "bind bile acids in the gut so the liver uses cholesterol to make more. They can raise triglycerides."],
    "Cholestyramine, colesevelam, and colestipol. Powders and tablets that stay in the gut.",
    [
      `Bile-acid sequestrants bind bile acids so they leave in stool. The liver converts cholesterol into replacement bile acids and LDL can fall. They can **raise triglycerides** and are a poor fit when triglycerides are already high.`,
      `They bind other medicines. Space other oral drugs by several hours. Constipation is common. Colesevelam has extra glucose-lowering evidence in type 2 diabetes. They are older LDL tools, often behind statins, ezetimibe, and PCSK9 drugs.`,
    ],
    [
      { title: "Space other pills", body: "These resins grab medicines. Ask a pharmacist for a schedule.", graphic: "office" },
      { title: "Triglycerides", body: "Skip this class if triglycerides are high. See [Understanding triglycerides](/learn/understanding-triglycerides).", graphic: "snapshot" },
      { title: "Constipation", body: "Water and a plan. This is not mystery belly pain until proven otherwise.", graphic: "produce" },
      { title: "Powder grit", body: "Mix as labeled. Tablets (colesevelam) are easier for some people.", graphic: "salt" },
    ],
    { href: "/learn/statins-explained", label: "Statins, explained" },
    [{ label: "Cannon et al., IMPROVE-IT, N Engl J Med 2015", url: IMPROVE_IT_NEJM_URL }],
  ),
  drug(
    "fibrates-explained",
    "Fibrates",
    "item/atorvastatin",
    ["TG", "", "fibrates (fenofibrate, gemfibrozil) mainly lower triglycerides. They are not first-line LDL drugs."],
    "PPAR-α agonists. Useful for very high triglycerides. Mixed for heart-attack prevention on top of a statin.",
    [
      `Fenofibrate and gemfibrozil activate PPAR-α and lower triglycerides. FIELD and ACCORD Lipid did not show a clear overall heart-attack win when fenofibrate was added to a statin in mixed populations ([FIELD, Lancet 2005](${FIELD_URL})). They still matter when triglycerides are in a pancreatitis range.`,
      `Gemfibrozil plus a statin raises muscle-injury risk. Fenofibrate is the usual pairing if a statin is also needed. Gallstones and creatinine bumps occur.`,
    ],
    [
      { title: "Pancreatitis-range triglycerides", body: "This is a medical problem. See [Understanding triglycerides](/learn/understanding-triglycerides).", graphic: "organ" },
      { title: "Do not pair gemfibrozil with a statin", body: "Fenofibrate is the safer combination partner.", graphic: "office" },
      { title: "Gallbladder", body: "Right-upper-quadrant pain needs a call.", graphic: "snapshot" },
      { title: "Not an LDL hero", body: "Statins, ezetimibe, and PCSK9 drugs do that job.", graphic: "plaque" },
    ],
    { href: "/learn/understanding-triglycerides", label: "Understanding triglycerides" },
    [{ label: "FIELD study investigators, Lancet 2005", url: FIELD_URL }],
  ),
  drug(
    "niacin-explained",
    "Niacin (nicotinic acid)",
    "item/atorvastatin",
    ["No", "", "extra event reduction on a statin in AIM-HIGH or HPS2-THRIVE, despite better-looking HDL and triglycerides"],
    "It lowers triglycerides and raises HDL. Outcome trials on modern statins did not reward that.",
    [
      `Prescription niacin can lower triglycerides and LDL a little and raise HDL. Flushing is expected. AIM-HIGH and HPS2-THRIVE found **no cardiovascular benefit** adding niacin (with or without laropiprant) on top of a statin ([AIM-HIGH, NEJM 2011](${AIM_HIGH_URL}); [HPS2-THRIVE, NEJM 2014](${HPS2_THRIVE_URL})).`,
      `Over-the-counter “flush-free” niacin is not the trial product. Glucose can rise. This is not first-line lipid care in the 2026 US guideline.`,
    ],
    [
      { title: "Flushing", body: "Warmth and redness after a dose are common on immediate-release niacin. They are not an allergy by themselves.", graphic: "snapshot" },
      { title: "No add-on win on a statin", body: "AIM-HIGH and HPS2-THRIVE are why niacin fell out of routine prevention.", graphic: "office" },
      { title: "Glucose", body: "Diabetes can worsen. Recheck.", graphic: "organ" },
      { title: "Not a vitamin swap", body: "A B-complex gummy is not prescription niacin and not a lipid trial.", graphic: "produce" },
    ],
    { href: "/learn/statins-explained", label: "Statins, explained" },
    [
      { label: "AIM-HIGH Investigators, N Engl J Med 2011", url: AIM_HIGH_URL },
      { label: "HPS2-THRIVE Collaborative Group, N Engl J Med 2014", url: HPS2_THRIVE_URL },
    ],
  ),
  drug(
    "icosapent-ethyl",
    "Icosapent ethyl",
    "item/atorvastatin",
    ["25%", "", "relative drop in the REDUCE-IT primary composite with 4 g daily versus mineral oil placebo, on a statin, with high triglycerides"],
    "A purified EPA ethyl ester. Not a grocery-store fish-oil gummy.",
    [
      `Icosapent ethyl 4 g daily cut the REDUCE-IT primary composite by **25%** (hazard ratio 0.75) in people with cardiovascular disease or diabetes plus other risk factors, on a statin, with triglycerides 135–499 mg/dL ([Bhatt et al., NEJM 2019](${REDUCE_IT_NEJM_URL})).`,
      `STRENGTH used a mixed EPA/DHA carboxylic acid versus corn oil and did not show benefit ([Nicholls et al., JAMA 2020](${STRENGTH_URL})). Atrial fibrillation and bleeding were more common on icosapent ethyl in REDUCE-IT. Do not substitute an over-the-counter omega-3.`,
    ],
    [
      { title: "4 g is the trial dose", body: "Two capsules twice daily of the prescription product, with food, is a common schedule — your label governs.", graphic: "snapshot" },
      { title: "Not mixed fish oil", body: "STRENGTH is why we do not treat all omega-3 bottles as REDUCE-IT.", graphic: "office" },
      { title: "Atrial fibrillation", body: "New palpitations need a call.", graphic: "organ" },
      { title: "On a statin", body: "REDUCE-IT was add-on prevention, not an LDL replacement.", graphic: "plaque" },
    ],
    { href: "/learn/understanding-triglycerides", label: "Understanding triglycerides" },
    [
      { label: "Bhatt et al., REDUCE-IT, N Engl J Med 2019", url: REDUCE_IT_NEJM_URL },
      { label: "Nicholls et al., STRENGTH, JAMA 2020", url: STRENGTH_URL },
    ],
  ),
  drug(
    "lomitapide",
    "Lomitapide",
    "item/pcsk9-inhibitor",
    ["HoFH", "", "microsomal triglyceride-transfer protein inhibitor for homozygous familial hypercholesterolemia. Liver fat and diarrhea are the practical limits."],
    "A specialist tablet that blocks the liver from assembling apoB particles.",
    [
      `Lomitapide is for **homozygous FH** under a REMS program. It can drop LDL substantially when receptors barely work. It also causes fat to accumulate in the liver and gut side effects if dietary fat is not restricted.`,
      `This is not a primary-prevention statin alternative. Pregnancy is a stop. Liver enzymes are monitored.`,
    ],
    [
      { title: "REMS and a lipid clinic", body: "Not a primary-care start.", graphic: "office" },
      { title: "Low-fat diet is part of the drug", body: "Diarrhea follows dietary fat on this medicine.", graphic: "produce" },
      { title: "Liver", body: "Enzyme and imaging monitoring.", graphic: "organ" },
      { title: "Other HoFH tools", body: "Apheresis, evinacumab, PCSK9 drugs. See [LDL apheresis](/learn/ldl-apheresis-and-plasmapheresis).", graphic: "plaque" },
    ],
    { href: "/learn/ldl-apheresis-and-plasmapheresis", label: "LDL apheresis and plasmapheresis" },
    [{ label: "Raal et al., evolocumab in homozygous FH, N Engl J Med 2017", url: "https://doi.org/10.1056/NEJMoa1615817" }],
  ),
  drug(
    "evinacumab",
    "Evinacumab",
    "item/pcsk9-inhibitor",
    ["HoFH", "", "an ANGPTL3 antibody infusion for homozygous familial hypercholesterolemia. It works even when LDL receptors do not."],
    "A monthly (then every-4-week) infusion that lowers LDL independently of the LDL receptor.",
    [
      `Evinacumab blocks ANGPTL3. In ELIPSE HoFH it lowered LDL about **47%** versus placebo in homozygous FH, including people with almost no receptor function ([Raal et al., NEJM 2020](${ELIPSE_GOFH_URL})).`,
      `It is a specialist infusion, not a statin for garden-variety LDL of 140. Nasopharyngitis and infusion reactions occur. It can sit beside apheresis.`,
    ],
    [
      { title: "Receptor-independent", body: "That is why it helps null-receptor HoFH.", graphic: "plaque" },
      { title: "Infusion center", body: "Not a home pen.", graphic: "office" },
      { title: "On top of everything else", body: "Statins, ezetimibe, PCSK9, apheresis as tolerated.", graphic: "snapshot" },
      { title: "Pregnancy", body: "Ask. Specialist REMS-style caution applies.", graphic: "organ" },
    ],
    { href: "/learn/ldl-apheresis-and-plasmapheresis", label: "LDL apheresis and plasmapheresis" },
    [{ label: "Raal et al., ELIPSE HoFH, N Engl J Med 2020", url: ELIPSE_GOFH_URL }],
  ),
  drug("atorvastatin", "Atorvastatin", "item/atorvastatin", ["High", "", "intensity at 40–80 mg. TNT and SPARCL used high-dose atorvastatin. STOMP used 80 mg for muscle symptoms."], "The most commonly used high-intensity statin in US care.", [`Atorvastatin 40–80 mg is high intensity. TNT compared 80 mg with 10 mg after ACS-range disease. SPARCL used 80 mg after stroke. PROVE-IT compared atorvastatin 80 mg with pravastatin 40 mg after ACS ([Cannon et al., NEJM 2004](${PROVE_IT_URL})).`, `Any-time-of-day dosing. See [Statin muscle aches](/learn/statin-muscle-aches).`], [{ title: "80 mg is high intensity", body: "10–20 mg is moderate. The milligrams matter.", graphic: "snapshot" }, { title: "Any time of day", body: "Long enough half-life.", graphic: "rest" }, { title: "Muscle", body: "STOMP’s extra myalgia was real and modest at 80 mg.", graphic: "organ" }, { title: "Grapefruit", body: "Less than simvastatin, not zero. Ask.", graphic: "produce" }], statinRel, [{ label: "Cannon et al., PROVE-IT TIMI 22, N Engl J Med 2004", url: PROVE_IT_URL }, { label: "LaRosa et al., TNT, N Engl J Med 2005", url: TNT_URL }]),
  drug("rosuvastatin", "Rosuvastatin", "item/atorvastatin", ["High", "", "intensity at 20–40 mg. JUPITER used 20 mg in people with LDL under 130 and high CRP."], "A high-intensity statin. Once daily, any time.", [`Rosuvastatin 20–40 mg is high intensity. JUPITER found fewer events in people with LDL <130 mg/dL and hs-CRP ≥2 mg/L ([Ridker et al., NEJM 2008](${JUPITER_URL})). Asian ancestry sometimes starts lower because of higher blood levels.`, `See [Statins](/learn/statins-explained).`], [{ title: "20–40 mg is high intensity", body: "5–10 mg is moderate.", graphic: "snapshot" }, { title: "Any time of day", body: "Long half-life.", graphic: "rest" }, { title: "Protein in urine / rare kidney notes", body: "Report new swelling. Routine care still uses it widely.", graphic: "organ" }, { title: "Asian ancestry dosing", body: "Ask before matching a 40 mg internet story.", graphic: "office" }], statinRel, [{ label: "Ridker et al., JUPITER, N Engl J Med 2008", url: JUPITER_URL }]),
  drug("simvastatin", "Simvastatin", "item/atorvastatin", ["4S", "", "the statin in the Scandinavian Simvastatin Survival Study. 80 mg is largely abandoned for muscle-injury risk."], "A shorter-acting statin, usually taken at night. Interaction-heavy.", [`Simvastatin 40 mg was the 4S dose that cut death in people with heart disease and high cholesterol ([4S, Lancet 1994](${FOUR_S_URL})). HPS used 40 mg in a broader high-risk group ([HPS, Lancet 2002](${HPS_URL})). The 80 mg dose has a higher myopathy rate and is avoided in new starts.`, `Many interactions (including amlodipine dose caps, amiodarone, some antifungals, grapefruit).`], [{ title: "Night dosing", body: "Shorter half-life.", graphic: "rest" }, { title: "Avoid 80 mg starts", body: "Muscle-injury risk.", graphic: "organ" }, { title: "Interaction list", body: "Show every new tablet to the pharmacist.", graphic: "office" }, { title: "Grapefruit", body: "Skip it.", graphic: "produce" }], statinRel, [{ label: "4S Group, Lancet 1994", url: FOUR_S_URL }, { label: "Heart Protection Study Collaborative Group, Lancet 2002", url: HPS_URL }]),
  drug("pravastatin", "Pravastatin", "item/atorvastatin", ["Moderate", "", "hydrophilic statin with fewer CYP3A4 interactions. CARE and LIPID used it after MI."], "A moderate-intensity statin. Often chosen when interaction lists are long.", [`Pravastatin is hydrophilic and has fewer CYP3A4 fights than simvastatin. It is moderate intensity at usual doses. CARE and LIPID are the post-MI outcome stories.`, `It is not high intensity. If the goal needs a 50% LDL drop, atorvastatin or rosuvastatin are the usual next step.`], [{ title: "Fewer CYP fights", body: "Useful on amiodarone or after transplant — still a pharmacist check.", graphic: "office" }, { title: "Night dosing often", body: "Follow the label.", graphic: "rest" }, { title: "Moderate intensity", body: "Do not expect a high-intensity percent drop.", graphic: "snapshot" }, { title: "Muscle still possible", body: "See [Statin muscle aches](/learn/statin-muscle-aches).", graphic: "organ" }], statinRel, [{ label: "Sacks et al., CARE, N Engl J Med 1996", url: "https://doi.org/10.1056/NEJM199610033351401" }]),
  drug("lovastatin", "Lovastatin", "item/atorvastatin", ["First", "", "oral statin. Take with the evening meal. Interaction profile is closer to simvastatin than to pravastatin."], "The original marketed statin. Still around, still CYP3A4-sensitive.", [`Lovastatin opened the class. It is taken with food, often the evening meal. Grapefruit and many drugs raise levels. Intensity is moderate at usual doses.`, `See [Statins](/learn/statins-explained).`], [{ title: "With dinner", body: "Absorption is better with food.", graphic: "produce" }, { title: "Grapefruit", body: "Skip it.", graphic: "salt" }, { title: "Interactions", body: "Pharmacist check, like simvastatin.", graphic: "office" }, { title: "Muscle", body: "Class monitoring.", graphic: "organ" }], statinRel, [{ label: "4S Group, Lancet 1994", url: FOUR_S_URL }]),
  drug("fluvastatin", "Fluvastatin", "item/atorvastatin", ["Moderate", "", "less potent milligram-for-milligram than atorvastatin. XL form exists."], "A less commonly used statin. Still a statin for muscle and liver monitoring.", [`Fluvastatin is moderate intensity at usual doses. An extended-release tablet exists. Outcome piles are smaller than atorvastatin, simvastatin, and pravastatin.`, `See [Statins](/learn/statins-explained).`], [{ title: "XL versus IR", body: "Read the form.", graphic: "snapshot" }, { title: "Muscle and liver", body: "Class monitoring.", graphic: "organ" }, { title: "Not high intensity", body: "Ask if the goal needs a stronger statin.", graphic: "office" }, { title: "Night or XL timing", body: "Follow the label.", graphic: "rest" }], statinRel, [{ label: "Cholesterol Treatment Trialists’ Collaboration, Lancet 2010", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2988224" }]),
  drug("pitavastatin", "Pitavastatin", "item/atorvastatin", ["Moderate", "", "fewer CYP3A4 interactions. Studied for glucose effects relative to some other statins."], "A moderate-intensity statin with a smaller US market share.", [`Pitavastatin is moderate intensity. It has fewer CYP3A4 interactions than simvastatin. Some data suggest a smaller glucose signal than some other statins; it is still a statin, and diabetes screening still happens.`, `See [Statins](/learn/statins-explained).`], [{ title: "Moderate intensity", body: "Not a 50% LDL drop at usual doses.", graphic: "snapshot" }, { title: "Interaction profile", body: "Still a pharmacist check.", graphic: "office" }, { title: "Muscle", body: "Class monitoring.", graphic: "organ" }, { title: "Glucose", body: "Statins as a class can nudge diabetes risk. Recheck A1c as planned.", graphic: "produce" }], statinRel, [{ label: "Cholesterol Treatment Trialists’ Collaboration, Lancet 2010", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2988224" }]),
  drug("evolocumab", "Evolocumab", "item/pcsk9-inhibitor", ["15%", "", "relative drop in the FOURIER primary composite on top of a statin (hazard ratio 0.85)"], "A PCSK9 monoclonal antibody pen. FOURIER is the outcome trial.", [`Evolocumab every 2 weeks (or monthly at a higher dose) cut LDL about **59%** and cut the FOURIER primary composite (HR 0.85) in people with atherosclerotic disease on a statin ([Sabatine et al., NEJM 2017](${FOURIER_NEJM_URL})).`, `See [PCSK9 inhibitors](/learn/pcsk9-inhibitors-explained).`], [{ title: "Pen technique", body: "Let it warm. The clinic nurse should watch the first dose.", graphic: "snapshot" }, { title: "On a statin", body: "FOURIER was add-on.", graphic: "plaque" }, { title: "Site reactions", body: "Common and usually mild.", graphic: "office" }, { title: "HoFH use exists", body: "TESLA studied evolocumab in homozygous FH — specialist care.", graphic: "organ" }], { href: "/learn/pcsk9-inhibitors-explained", label: "PCSK9 inhibitors, explained" }, [{ label: "Sabatine et al., FOURIER, N Engl J Med 2017", url: FOURIER_NEJM_URL }]),
  drug("alirocumab", "Alirocumab", "item/pcsk9-inhibitor", ["15%", "", "relative drop in ODYSSEY OUTCOMES’ primary composite after acute coronary syndrome (hazard ratio 0.85)"], "A PCSK9 monoclonal antibody pen. ODYSSEY OUTCOMES is the post-ACS trial.", [`Alirocumab after ACS, on a statin, cut the primary composite (HR 0.85) ([Schwartz et al., NEJM 2018](${ODYSSEY_NEJM_URL})). LDL drops in the same 50–60% band as evolocumab.`, `See [PCSK9 inhibitors](/learn/pcsk9-inhibitors-explained).`], [{ title: "After ACS", body: "ODYSSEY OUTCOMES’ population. Your indication may differ.", graphic: "plaque" }, { title: "Pen", body: "Clinic teaching for the first shot.", graphic: "snapshot" }, { title: "On a statin", body: "Add-on prevention.", graphic: "office" }, { title: "Site reactions", body: "Usually mild.", graphic: "organ" }], { href: "/learn/pcsk9-inhibitors-explained", label: "PCSK9 inhibitors, explained" }, [{ label: "Schwartz et al., ODYSSEY OUTCOMES, N Engl J Med 2018", url: ODYSSEY_NEJM_URL }]),
  drug("cholestyramine", "Cholestyramine", "item/atorvastatin", ["BAS", "", "powder resin. Spaces other medicines. Can raise triglycerides."], "The original bile-acid sequestrant powder.", [`Cholestyramine is mixed with water or juice. It binds other drugs. Constipation is expected. LRC-CPPT was the old primary-prevention story before statins dominated.`, `See [Bile-acid sequestrants](/learn/bile-acid-sequestrants-explained).`], [{ title: "Mix and space", body: "Hours away from other oral medicines.", graphic: "office" }, { title: "Constipation", body: "Plan for it.", graphic: "produce" }, { title: "Triglycerides", body: "Avoid if they are already high.", graphic: "snapshot" }, { title: "Grit", body: "Follow mixing directions so it does not set in the glass.", graphic: "salt" }], { href: "/learn/bile-acid-sequestrants-explained", label: "Bile-acid sequestrants" }, [{ label: "Cannon et al., IMPROVE-IT, N Engl J Med 2015", url: IMPROVE_IT_NEJM_URL }]),
  drug("colesevelam", "Colesevelam", "item/atorvastatin", ["BAS", "", "tablet resin. Also studied for glucose in type 2 diabetes. Still spaces other pills."], "A bile-acid sequestrant that some people prefer as tablets.", [`Colesevelam lowers LDL and can lower A1c a little in type 2 diabetes. Tablet burden is high. Triglycerides can rise. Space other medicines.`, `See [Bile-acid sequestrants](/learn/bile-acid-sequestrants-explained).`], [{ title: "Many tablets", body: "That is the trade for skipping powder.", graphic: "snapshot" }, { title: "Glucose bonus is small", body: "Not a diabetes drug on its own.", graphic: "office" }, { title: "Space other pills", body: "Resin binding.", graphic: "salt" }, { title: "Triglycerides", body: "Avoid if they are high.", graphic: "organ" }], { href: "/learn/bile-acid-sequestrants-explained", label: "Bile-acid sequestrants" }, [{ label: "Cannon et al., IMPROVE-IT, N Engl J Med 2015", url: IMPROVE_IT_NEJM_URL }]),
  drug("fenofibrate", "Fenofibrate", "item/atorvastatin", ["TG", "", "the fibrate usually paired with a statin if both are needed. FIELD did not show an overall event win on top of a statin in mixed groups."], "A triglyceride drug. Watch gallstones and creatinine.", [`Fenofibrate lowers triglycerides. FIELD’s overall result was neutral for coronary events ([FIELD, Lancet 2005](${FIELD_URL})). It is still used for very high triglycerides. Gemfibrozil is the fibrate not to pair with a statin.`, `See [Fibrates](/learn/fibrates-explained).`], [{ title: "With food, form-specific", body: "Some fenofibrate tablets need food. Read yours.", graphic: "produce" }, { title: "Gallbladder pain", body: "Call.", graphic: "organ" }, { title: "Creatinine bump", body: "Often reversible; still a lab.", graphic: "office" }, { title: "Not gemfibrozil", body: "Safer statin partner than gemfibrozil.", graphic: "snapshot" }], { href: "/learn/fibrates-explained", label: "Fibrates" }, [{ label: "FIELD study investigators, Lancet 2005", url: FIELD_URL }]),
  drug("gemfibrozil", "Gemfibrozil", "item/atorvastatin", ["Do not", "", "pair with a statin. Helsinki Heart and VA-HIT are old gemfibrozil stories from before high-intensity statins."], "A fibrate with a serious statin-interaction problem.", [`Gemfibrozil lowers triglycerides and, in VA-HIT, cut events in men with low HDL on no statin. Combined with a statin it raises rhabdomyolysis risk. Fenofibrate is the usual modern fibrate if a statin is also required.`, `See [Fibrates](/learn/fibrates-explained).`], [{ title: "Statin combo is the issue", body: "Ask for a switch if you are on both.", graphic: "organ" }, { title: "Twice daily before meals", body: "Label timing.", graphic: "rest" }, { title: "Gallstones", body: "Class fibrate risk.", graphic: "office" }, { title: "Old outcome trials", body: "Not a reason to skip a statin you can take today.", graphic: "plaque" }], { href: "/learn/fibrates-explained", label: "Fibrates" }, [{ label: "FIELD study investigators, Lancet 2005", url: FIELD_URL }]),
  drug("omega-3-acid-ethyl-esters", "Omega-3-acid ethyl esters", "item/atorvastatin", ["Mix", "", "EPA plus DHA prescription. STRENGTH did not show the event win REDUCE-IT showed for purified EPA."], "A mixed omega-3 prescription. Not icosapent ethyl.", [`Lovaza-type omega-3-acid ethyl esters mix EPA and DHA and lower triglycerides. STRENGTH did not show cardiovascular benefit versus corn oil ([Nicholls et al., JAMA 2020](${STRENGTH_URL})). REDUCE-IT used a different, EPA-only product.`, `See [Icosapent ethyl](/learn/icosapent-ethyl).`], [{ title: "Read EPA versus mix", body: "The bottle name is not trivia.", graphic: "snapshot" }, { title: "Burp and fish taste", body: "Common.", graphic: "produce" }, { title: "Atrial fibrillation", body: "High-dose omega-3s can raise AF. Call for palpitations.", graphic: "organ" }, { title: "Not a gummy", body: "Dose is grams, not a supermarket 1000 mg capsule once a day.", graphic: "office" }], { href: "/learn/icosapent-ethyl", label: "Icosapent ethyl" }, [{ label: "Nicholls et al., STRENGTH, JAMA 2020", url: STRENGTH_URL }, { label: "Bhatt et al., REDUCE-IT, N Engl J Med 2019", url: REDUCE_IT_NEJM_URL }]),
];
