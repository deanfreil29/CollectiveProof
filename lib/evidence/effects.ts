/** Shared challenge effect sizes. Cards, Science tabs, Proof Board, and number pages read from here. */

export const LDL_SORT_REFERENCE_MG = 145;
export const LDL_MMOL_DIVISOR = 38.67;

export const GUIDELINE_SUPPLEMENT_NOTE =
  "The 2026 ACC/AHA guideline does not recommend dietary supplements for lowering LDL, citing limited and inconsistent data.";

export const OATS_GUIDELINE_NOTE =
  "The 2026 guideline estimates under 5 mg/dL from three daily servings of oatmeal.";

export const POTASSIUM_CLINICIAN_WARNING =
  "Ask your clinician first if you have kidney disease or take an ACE inhibitor, ARB, spironolactone, eplerenone, finerenone, amiloride, triamterene, cyclosporine, tacrolimus, or potassium supplements.";

export const AEROBIC_COUNT_LINE = "Counts toward your weekly aerobic exercise";

export const JOVANOVSKI_URL = "https://pubmed.ncbi.nlm.nih.gov/30239559/";
export const WHITEHEAD_URL = "https://pubmed.ncbi.nlm.nih.gov/25411276/";
export const HO_OATS_URL = "https://pubmed.ncbi.nlm.nih.gov/27724985/";
export const RAS_STEROL_URL = "https://pmc.ncbi.nlm.nih.gov/articles/PMC4071994";
export const DELGOBBO_URL = "https://pubmed.ncbi.nlm.nih.gov/26561616/";
export const CHIAVAROLI_URL = "https://pubmed.ncbi.nlm.nih.gov/29807048/";
export const SACKS_SATFAT_URL = "https://doi.org/10.1161/CIR.0000000000000510";
export const GUIDELINE_2026_URL = "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423";
export const GUIDELINE_2026_PUBMED = "https://pubmed.ncbi.nlm.nih.gov/41824590/";
export const AHA_ACTIVITY_2021_URL = "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196";
export const AHA_CAFFEINE_2026_URL = "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001454";
export const BP_GUIDELINE_2025_URL = "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0";

/** Opened PubMed/Crossref titles. Null means this session could not open the record. */
export const SOURCE_TITLES: Record<string, string | null> = {
  [JOVANOVSKI_URL]:
    "Effect of psyllium (Plantago ovata) fiber on LDL cholesterol and alternative lipid targets, non-HDL cholesterol and apolipoprotein B: a systematic review and meta-analysis of randomized controlled trials.",
  [WHITEHEAD_URL]: "Cholesterol-lowering effects of oat β-glucan: a meta-analysis of randomized controlled trials.",
  [HO_OATS_URL]:
    "The effect of oat β-glucan on LDL-cholesterol, non-HDL-cholesterol and apoB for CVD risk reduction: a systematic review and meta-analysis of randomised-controlled trials.",
  [RAS_STEROL_URL]:
    "LDL-cholesterol-lowering effect of plant sterols and stanols across different dose ranges: a meta-analysis of randomised controlled studies.",
  [DELGOBBO_URL]:
    "Effects of tree nuts on blood lipids, apolipoproteins, and blood pressure: systematic review, meta-analysis, and dose-response of 61 controlled intervention trials.",
  [CHIAVAROLI_URL]:
    "Portfolio Dietary Pattern and Cardiovascular Disease: A Systematic Review and Meta-analysis of Controlled Trials.",
  [SACKS_SATFAT_URL]: "Dietary Fats and Cardiovascular Disease: A Presidential Advisory From the American Heart Association",
  [GUIDELINE_2026_URL]:
    "2026 ACC/AHA/AACVPR/ABC/ACPM/ADA/AGS/APhA/ASPC/NLA/PCNA Guideline on the Management of Dyslipidemia: A Report of the American College of Cardiology/American Heart Association Joint Committee on Clinical Practice Guidelines.",
  [GUIDELINE_2026_PUBMED]:
    "2026 ACC/AHA/AACVPR/ABC/ACPM/ADA/AGS/APhA/ASPC/NLA/PCNA Guideline on the Management of Dyslipidemia: A Report of the American College of Cardiology/American Heart Association Joint Committee on Clinical Practice Guidelines.",
  [AHA_ACTIVITY_2021_URL]:
    "Physical Activity as a Critical Component of First-Line Treatment for Elevated Blood Pressure or Cholesterol: Who, What, and How?: A Scientific Statement From the American Heart Association",
  [AHA_CAFFEINE_2026_URL]: "Caffeine and Cardiovascular Disease: A Scientific Statement From the American Heart Association",
  [BP_GUIDELINE_2025_URL]: null,
  "https://pubmed.ncbi.nlm.nih.gov/11136953/":
    "Effects on blood pressure of reduced dietary sodium and the Dietary Approaches to Stop Hypertension (DASH) diet. DASH-Sodium Collaborative Research Group.",
  "https://pubmed.ncbi.nlm.nih.gov/33143083/":
    "The Effect of the Mediterranean Diet on Metabolic Health: A Systematic Review and Meta-Analysis of Controlled Trials in Adults.",
  "https://pubmed.ncbi.nlm.nih.gov/42132198/":
    "Effect of Different Types of Whole Dietary Pulses on Established Therapeutic Lipid Targets for Cardiovascular Risk Reduction: An Updated Systematic Review and Dose-Response Meta-Analysis of Randomized Controlled Trials.",
  "https://pubmed.ncbi.nlm.nih.gov/29253389/":
    "The effect of a reduction in alcohol consumption on blood pressure: a systematic review and meta-analysis.",
  "https://pubmed.ncbi.nlm.nih.gov/41846839/":
    "Effects of isometric training based on the entire population on blood pressure regulation: systematic review and meta-analysis of randomized controlled trials.",
  "https://www.nejm.org/doi/full/10.1056/NEJMra1816604": "Coffee, Caffeine, and Health",
  "https://doi.org/10.7326/aitc202306200": "Dyslipidemia",
  "https://doi.org/10.1093/eurheartj/ehz455":
    "2019 ESC/EAS Guidelines for the management of dyslipidaemias: lipid modification to reduce cardiovascular risk",
  "https://doi.org/10.1007/s40279-024-02036-x": "Isometric Exercise Training and Arterial Hypertension: An Updated Review",
  "https://doi.org/10.1001/jama.2022.19590": "Treatment of Hypertension",
  "https://doi.org/10.1186/s13643-024-02744-5":
    "An updated network meta-analysis of non-pharmacological interventions for primary hypertension in adults: insights from recent studies",
  "https://www.ahajournals.org/doi/10.1161/CIR.0000000000000988":
    "Obstructive Sleep Apnea and Cardiovascular Disease: A Scientific Statement From the American Heart Association",
  "https://doi.org/10.1038/s41569-023-00846-6": "Obstructive sleep apnoea heterogeneity and cardiovascular disease",
  "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001064":
    "SARS-CoV-2 Infection and Associated Cardiovascular Manifestations and Complications in Children and Young Adults: A Scientific Statement From the American Heart Association",
  "https://doi.org/10.7326/annals-26-01311": "Hypertension",
  "https://www.aafp.org/pubs/afp/issues/2026/1000/p432.html": null,
  "https://www.cdc.gov/tobacco/about/how-to-quit.html": null,
  "https://smokefree.gov/": null,
  "https://www.heart.org/en/healthy-living/healthy-lifestyle/quit-smoking-tobacco/e-cigarettes-and-vaping": null,
};

export type CatalogOutcome = {
  amount: string;
  metric: string;
};

export type EffectSource = {
  label: string;
  href: string;
  /** Article title from PubMed or Crossref. Null if this session could not open the record. */
  title?: string | null;
  /** The claim on our page that this source is meant to support. */
  claim?: string;
};

export type ChallengeEffect = {
  slug: string;
  /** LDL mg/dL equivalent for sort (percent converted at 145). */
  ldlMg: number | null;
  sbpMid: number | null;
  tgMid: number | null;
  conditional?: boolean;
  hideScienceGrade?: boolean;
  card: CatalogOutcome | null;
  /** Compact Proof Board / science-backed line. */
  proof: string;
  sources: EffectSource[];
  guidelineNote?: string;
};

function pctToMg(percent: number) {
  return (percent / 100) * LDL_SORT_REFERENCE_MG;
}

function midpoint(low: number, high: number) {
  return (low + high) / 2;
}

const FITNESS_AEROBIC = [
  "attend-a-fitness-class-once-a-week",
  "complete-a-5k",
  "complete-a-10k",
  "complete-a-half-marathon",
  "complete-a-marathon",
  "sign-up-and-finish-a-race",
  "finish-a-charity-walk-5-10-miles",
] as const;

export const HIDDEN_SCIENCE_GRADE_SLUGS = new Set<string>(FITNESS_AEROBIC);

const aerobicCountSources: EffectSource[] = [
  {
    label: "AHA physical activity statement, 2021",
    href: AHA_ACTIVITY_2021_URL,
    title:
      "Physical Activity as a Critical Component of First-Line Treatment for Elevated Blood Pressure or Cholesterol: Who, What, and How?: A Scientific Statement From the American Heart Association",
    claim: "Weekly aerobic activity counts toward the physical-activity recommendation; this challenge does not use a separate mmHg, LDL, or TG figure",
  },
];

export const EFFECTS: Record<string, ChallengeEffect> = {
  "psyllium-10g-a-day": {
    slug: "psyllium-10g-a-day",
    ldlMg: 13,
    sbpMid: null,
    tgMid: null,
    card: { amount: "↓ 13 mg/dL at about 10 g/day", metric: "LDL" },
    proof: "↓13 mg/dL LDL",
    guidelineNote: GUIDELINE_SUPPLEMENT_NOTE,
    sources: [
      {
        label: "Jovanovski et al., Am J Clin Nutr 2018",
        href: JOVANOVSKI_URL,
        title:
          "Effect of psyllium (Plantago ovata) fiber on LDL cholesterol and alternative lipid targets, non-HDL cholesterol and apolipoprotein B: a systematic review and meta-analysis of randomized controlled trials.",
        claim: "about 13 mg/dL lower LDL at about 10 g/day",
      },
    ],
  },
  "oats-every-morning": {
    slug: "oats-every-morning",
    ldlMg: midpoint(7, 10),
    sbpMid: null,
    tgMid: null,
    card: { amount: "↓ 7–10 mg/dL at 3 g or more oat beta-glucan/day", metric: "LDL" },
    proof: "↓7 to ↓10 mg/dL LDL",
    guidelineNote: OATS_GUIDELINE_NOTE,
    sources: [
      {
        label: "Ho et al., Br J Nutr 2016",
        href: HO_OATS_URL,
        title:
          "The effect of oat β-glucan on LDL-cholesterol, non-HDL-cholesterol and apoB for CVD risk reduction: a systematic review and meta-analysis of randomised-controlled trials.",
        claim: "0.19 mmol/L lower LDL (about 7 mg/dL) at a median 3.5 g/day oat beta-glucan",
      },
      {
        label: "Whitehead et al., Am J Clin Nutr 2014",
        href: WHITEHEAD_URL,
        title: "Cholesterol-lowering effects of oat β-glucan: a meta-analysis of randomized controlled trials.",
        claim: "0.25 mmol/L lower LDL (about 10 mg/dL) at 3 g or more oat beta-glucan/day",
      },
    ],
  },
  "plant-sterols-2g-a-day": {
    slug: "plant-sterols-2g-a-day",
    ldlMg: pctToMg(8),
    sbpMid: null,
    tgMid: null,
    card: { amount: "↓ 8% at 2 g/day", metric: "LDL" },
    proof: "↓8% LDL",
    guidelineNote: GUIDELINE_SUPPLEMENT_NOTE,
    sources: [
      {
        label: "Ras et al., Br J Nutr 2014",
        href: RAS_STEROL_URL,
        title:
          "LDL-cholesterol-lowering effect of plant sterols and stanols across different dose ranges: a meta-analysis of randomised controlled studies.",
        claim: "about 8% lower LDL at 2 g/day",
      },
    ],
  },
  "try-the-portfolio-diet": {
    slug: "try-the-portfolio-diet",
    ldlMg: pctToMg(17),
    sbpMid: null,
    tgMid: null,
    card: { amount: "↓ 17%", metric: "LDL" },
    proof: "↓17% LDL",
    sources: [
      {
        label: "Chiavaroli et al., Prog Cardiovasc Dis 2018",
        href: CHIAVAROLI_URL,
        title: "Portfolio Dietary Pattern and Cardiovascular Disease: A Systematic Review and Meta-analysis of Controlled Trials.",
        claim: "about 17% (0.73 mmol/L, about 28 mg/dL) lower LDL added to a low-saturated-fat diet in people with high cholesterol",
      },
    ],
  },
  "handful-of-nuts-daily": {
    slug: "handful-of-nuts-daily",
    ldlMg: 5,
    sbpMid: null,
    tgMid: null,
    card: { amount: "↓ 5 mg/dL per 1 oz/day", metric: "LDL" },
    proof: "↓5 mg/dL LDL",
    sources: [
      {
        label: "Del Gobbo et al., Am J Clin Nutr 2015",
        href: DELGOBBO_URL,
        title:
          "Effects of tree nuts on blood lipids, apolipoproteins, and blood pressure: systematic review, meta-analysis, and dose-response of 61 controlled intervention trials.",
        claim: "about 5 mg/dL lower LDL per 1 oz/day",
      },
    ],
  },
  "olive-oil-for-butter": {
    slug: "olive-oil-for-butter",
    ldlMg: 7,
    sbpMid: null,
    tgMid: null,
    card: {
      amount: "↓ 7 mg/dL when saturated fat falls from about 12% to 7% of calories",
      metric: "LDL",
    },
    proof: "↓7 mg/dL LDL",
    sources: [
      {
        label: "Sacks et al., Circulation 2017",
        href: SACKS_SATFAT_URL,
        title: "Dietary Fats and Cardiovascular Disease: A Presidential Advisory From the American Heart Association",
        claim: "about 7 mg/dL lower LDL when saturated fat falls from about 12% to 7% of calories",
      },
    ],
  },
  "switch-to-filtered-coffee": {
    slug: "switch-to-filtered-coffee",
    ldlMg: 18,
    sbpMid: null,
    tgMid: null,
    conditional: true,
    card: {
      amount: "18 mg/dL lower LDL if you switch from about 6 cups/day unfiltered",
      metric: "",
    },
    proof: "↓18 mg/dL LDL if you switch from about 6 cups/day unfiltered",
    sources: [
      {
        label: "AHA caffeine statement, 2026",
        href: AHA_CAFFEINE_2026_URL,
        title: "Caffeine and Cardiovascular Disease: A Scientific Statement From the American Heart Association",
        claim: "about 18 mg/dL higher LDL with about 6 cups/day unfiltered coffee versus paper-filtered",
      },
      {
        label: "van Dam, Hu and Willett, NEJM 2020",
        href: "https://www.nejm.org/doi/full/10.1056/NEJMra1816604",
        title: "Coffee, Caffeine, and Health",
        claim: "unfiltered coffee and LDL (background)",
      },
    ],
  },
  "skip-trans-fat": {
    slug: "skip-trans-fat",
    ldlMg: midpoint(1, 3),
    sbpMid: null,
    tgMid: null,
    card: { amount: "↓ 1–3 mg/dL", metric: "LDL" },
    proof: "↓1 to ↓3 mg/dL LDL",
    sources: [
      {
        label: "Dyslipidemia review, Annals of Internal Medicine, 2023",
        href: "https://doi.org/10.7326/aitc202306200",
        title: "Dyslipidemia",
        claim: "about 1 to 3 mg/dL lower LDL for a typical industrial trans-fat cut",
      },
      {
        label: "ESC/EAS dyslipidemia guidelines, 2019",
        href: "https://doi.org/10.1093/eurheartj/ehz455",
        title: "2019 ESC/EAS Guidelines for the management of dyslipidaemias: lipid modification to reduce cardiovascular risk",
        claim: "avoiding trans fat improves the LDL profile",
      },
    ],
  },
  "30-minute-daily-walk": {
    slug: "30-minute-daily-walk",
    ldlMg: midpoint(3, 4),
    sbpMid: midpoint(4, 5),
    tgMid: midpoint(4, 12),
    card: { amount: "↓ 4–5 mmHg", metric: "SBP" },
    proof: "BP: ↓4 to ↓5 mmHg\nLDL: ↓3 to ↓4 mg/dL",
    sources: [
      {
        label: "AHA physical activity statement, 2021",
        href: AHA_ACTIVITY_2021_URL,
        title:
          "Physical Activity as a Critical Component of First-Line Treatment for Elevated Blood Pressure or Cholesterol: Who, What, and How?: A Scientific Statement From the American Heart Association",
        claim: "about 4 to 5 mmHg lower blood pressure with brisk walking / aerobic activity",
      },
    ],
  },
  "obtain-150-minutes-exercise-per-week": {
    slug: "obtain-150-minutes-exercise-per-week",
    ldlMg: midpoint(3, 4),
    sbpMid: midpoint(4, 5),
    tgMid: midpoint(4, 12),
    card: { amount: "↓ 4–5 mmHg", metric: "SBP" },
    proof: "BP: ↓4 to ↓5 mmHg\nLDL: ↓3 to ↓4 mg/dL",
    sources: [
      {
        label: "AHA physical activity statement, 2021",
        href: AHA_ACTIVITY_2021_URL,
        title:
          "Physical Activity as a Critical Component of First-Line Treatment for Elevated Blood Pressure or Cholesterol: Who, What, and How?: A Scientific Statement From the American Heart Association",
        claim: "about 4 to 5 mmHg lower blood pressure with about 150 minutes a week of moderate aerobic activity",
      },
    ],
  },
  "cut-sodium": {
    slug: "cut-sodium",
    ldlMg: null,
    sbpMid: midpoint(5, 8),
    tgMid: null,
    card: { amount: "↓ 5–8 mmHg", metric: "SBP" },
    proof: "↓5 to ↓8 mmHg",
    sources: [
      {
        label: "DASH-Sodium trial, 2001",
        href: "https://pubmed.ncbi.nlm.nih.gov/11136953/",
        title:
          "Effects on blood pressure of reduced dietary sodium and the Dietary Approaches to Stop Hypertension (DASH) diet. DASH-Sodium Collaborative Research Group.",
        claim: "about 5 to 8 mmHg lower blood pressure with lower sodium",
      },
    ],
  },
  "build-a-dash-plate": {
    slug: "build-a-dash-plate",
    ldlMg: 4,
    sbpMid: midpoint(5, 8),
    tgMid: null,
    card: { amount: "↓ 5–8 mmHg", metric: "SBP" },
    proof: "BP: ↓5 to ↓8 mmHg\nLDL: ↓4 mg/dL",
    sources: [
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: BP_GUIDELINE_2025_URL,
        title: null,
        claim: "about 5 to 8 mmHg lower blood pressure with hypertension for the DASH pattern",
      },
    ],
  },
  "mediterranean-diet": {
    slug: "mediterranean-diet",
    ldlMg: midpoint(5, 10),
    sbpMid: midpoint(1, 2),
    tgMid: null,
    card: { amount: "↓ 1–2 mmHg", metric: "SBP" },
    proof: "BP: ↓1 to ↓2 mmHg\nLDL: ↓5 to ↓10 mg/dL",
    sources: [
      {
        label: "Mediterranean diet meta-analysis, 2020",
        href: "https://pubmed.ncbi.nlm.nih.gov/33143083/",
        title:
          "The Effect of the Mediterranean Diet on Metabolic Health: A Systematic Review and Meta-Analysis of Controlled Trials in Adults.",
        claim: "about 1 to 2 mmHg lower blood pressure and about 5 to 10 mg/dL lower LDL",
      },
    ],
  },
  "add-a-scoop-of-beans": {
    slug: "add-a-scoop-of-beans",
    ldlMg: 5,
    sbpMid: null,
    tgMid: null,
    card: { amount: "↓ 5 mg/dL", metric: "LDL" },
    proof: "↓5 mg/dL LDL",
    sources: [
      {
        label: "Whole pulses review, 2026",
        href: "https://pubmed.ncbi.nlm.nih.gov/42132198/",
        title:
          "Effect of Different Types of Whole Dietary Pulses on Established Therapeutic Lipid Targets for Cardiovascular Risk Reduction: An Updated Systematic Review and Dose-Response Meta-Analysis of Randomized Controlled Trials.",
        claim: "about 5 mg/dL lower LDL",
      },
    ],
  },
  "one-serving-of-soy": {
    slug: "one-serving-of-soy",
    ldlMg: midpoint(5, 8),
    sbpMid: null,
    tgMid: null,
    card: { amount: "↓ 5–8 mg/dL", metric: "LDL" },
    proof: "↓5 to ↓8 mg/dL LDL",
    sources: [
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: GUIDELINE_2026_URL,
        title:
          "2026 ACC/AHA/AACVPR/ABC/ACPM/ADA/AGS/APhA/ASPC/NLA/PCNA Guideline on the Management of Dyslipidemia: A Report of the American College of Cardiology/American Heart Association Joint Committee on Clinical Practice Guidelines.",
        claim: "about 5 to 8 mg/dL lower LDL for a daily soy serving in place of meat or dairy",
      },
    ],
  },
  "fish-poultry-or-beans": {
    slug: "fish-poultry-or-beans",
    ldlMg: 8,
    sbpMid: null,
    tgMid: null,
    card: { amount: "↓ 8 mg/dL", metric: "LDL" },
    proof: "↓8 mg/dL LDL",
    sources: [
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: GUIDELINE_2026_PUBMED,
        title:
          "2026 ACC/AHA/AACVPR/ABC/ACPM/ADA/AGS/APhA/ASPC/NLA/PCNA Guideline on the Management of Dyslipidemia: A Report of the American College of Cardiology/American Heart Association Joint Committee on Clinical Practice Guidelines.",
        claim: "about 8 mg/dL lower LDL for plant protein instead of meat",
      },
    ],
  },
  "low-fat-dairy": {
    slug: "low-fat-dairy",
    ldlMg: 4,
    sbpMid: midpoint(5, 8),
    tgMid: null,
    card: { amount: "↓ 4 mg/dL", metric: "LDL" },
    proof: "BP: ↓5 to ↓8 mmHg\nLDL: ↓4 mg/dL",
    sources: [
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: GUIDELINE_2026_PUBMED,
        title:
          "2026 ACC/AHA/AACVPR/ABC/ACPM/ADA/AGS/APhA/ASPC/NLA/PCNA Guideline on the Management of Dyslipidemia: A Report of the American College of Cardiology/American Heart Association Joint Committee on Clinical Practice Guidelines.",
        claim: "about 4 mg/dL lower LDL as part of the DASH pattern",
      },
    ],
  },
  "lose-5-to-10-percent": {
    slug: "lose-5-to-10-percent",
    ldlMg: null,
    sbpMid: null,
    tgMid: midpoint(20, 30),
    card: { amount: "↓ 20–30%", metric: "TG" },
    proof: "TG: ↓20 to ↓30%\nBP: ↓1 mmHg per kg",
    sources: [
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: GUIDELINE_2026_URL,
        title:
          "2026 ACC/AHA/AACVPR/ABC/ACPM/ADA/AGS/APhA/ASPC/NLA/PCNA Guideline on the Management of Dyslipidemia: A Report of the American College of Cardiology/American Heart Association Joint Committee on Clinical Practice Guidelines.",
        claim: "about 20% to 30% lower triglycerides with 5% to 10% weight loss",
      },
    ],
  },
  "avoid-sugar-sweetened-drinks": {
    slug: "avoid-sugar-sweetened-drinks",
    ldlMg: null,
    sbpMid: null,
    tgMid: midpoint(5, 15),
    card: { amount: "↓ 5–15 mg/dL", metric: "TG" },
    proof: "↓5 to ↓15 mg/dL TG",
    sources: [
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: GUIDELINE_2026_URL,
        title:
          "2026 ACC/AHA/AACVPR/ABC/ACPM/ADA/AGS/APhA/ASPC/NLA/PCNA Guideline on the Management of Dyslipidemia: A Report of the American College of Cardiology/American Heart Association Joint Committee on Clinical Practice Guidelines.",
        claim: "about 5 to 15 mg/dL lower triglycerides when sugar-sweetened drink intake was high",
      },
    ],
  },
  "wall-sits": {
    slug: "wall-sits",
    ldlMg: null,
    sbpMid: 7,
    tgMid: null,
    card: { amount: "↓ 7 mmHg", metric: "SBP" },
    proof: "↓7/↓3 mmHg",
    sources: [
      {
        label: "Isometric training meta-analysis, 2025",
        href: "https://pubmed.ncbi.nlm.nih.gov/41846839/",
        title:
          "Effects of isometric training based on the entire population on blood pressure regulation: systematic review and meta-analysis of randomized controlled trials.",
        claim: "about 7 mmHg lower systolic and about 3 mmHg lower diastolic blood pressure",
      },
      {
        label: "Isometric exercise review, 2024",
        href: "https://doi.org/10.1007/s40279-024-02036-x",
        title: "Isometric Exercise Training and Arterial Hypertension: An Updated Review",
        claim: "isometric training including wall sits and blood pressure",
      },
    ],
  },
  "slow-breathing": {
    slug: "slow-breathing",
    ldlMg: null,
    sbpMid: midpoint(3, 5),
    tgMid: null,
    card: { amount: "↓ 3–5 mmHg", metric: "SBP" },
    proof: "↓3 to ↓5 mmHg",
    sources: [
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: BP_GUIDELINE_2025_URL,
        title: null,
        claim: "about 3 to 5 mmHg lower blood pressure with regular slow breathing",
      },
    ],
  },
  "potassium-rich-foods": {
    slug: "potassium-rich-foods",
    ldlMg: null,
    sbpMid: 2.4,
    tgMid: null,
    card: { amount: "↓ 2.4 mmHg per 50 mmol/day", metric: "SBP" },
    proof: "↓2.4 mmHg",
    sources: [
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: BP_GUIDELINE_2025_URL,
        title: null,
        claim: "about 2.4 mmHg lower blood pressure for each 50 mmol a day of potassium from food",
      },
    ],
  },
  "switch-your-cooking-salt": {
    slug: "switch-your-cooking-salt",
    ldlMg: null,
    sbpMid: 5,
    tgMid: null,
    card: { amount: "↓ 5 mmHg", metric: "SBP" },
    proof: "BP: ↓5/↓1.5 mmHg",
    sources: [
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: BP_GUIDELINE_2025_URL,
        title: null,
        claim: "about 5 mmHg lower systolic and about 1.5 mmHg lower diastolic blood pressure",
      },
    ],
  },
  "lift-twice-a-week": {
    slug: "lift-twice-a-week",
    ldlMg: 6,
    sbpMid: midpoint(2, 3.5),
    tgMid: 8,
    card: { amount: "↓ 2–3.5 mmHg", metric: "SBP" },
    proof: "BP: ↓2 to ↓3.5 mmHg\nLDL: ↓6 mg/dL",
    sources: [
      {
        label: "AHA physical activity statement, 2021",
        href: AHA_ACTIVITY_2021_URL,
        title:
          "Physical Activity as a Critical Component of First-Line Treatment for Elevated Blood Pressure or Cholesterol: Who, What, and How?: A Scientific Statement From the American Heart Association",
        claim: "about 2 to 3.5 mmHg lower blood pressure with strength training",
      },
    ],
  },
  "take-an-alcohol-break": {
    slug: "take-an-alcohol-break",
    ldlMg: null,
    sbpMid: midpoint(1, 2),
    tgMid: null,
    card: { amount: "↓ 1–2 mmHg", metric: "SBP" },
    proof: "↓1 to ↓2 mmHg",
    sources: [
      {
        label: "Alcohol and blood pressure meta-analysis, 2017",
        href: "https://pubmed.ncbi.nlm.nih.gov/29253389/",
        title: "The effect of a reduction in alcohol consumption on blood pressure: a systematic review and meta-analysis.",
        claim: "about 1 to 2 mmHg lower blood pressure when cutting back from about 2½ drinks a day",
      },
    ],
  },
  "daily-meditation": {
    slug: "daily-meditation",
    ldlMg: null,
    sbpMid: null,
    tgMid: null,
    card: { amount: "↓ 5 mmHg for TM only", metric: "SBP" },
    proof: "Transcendental meditation in the blood pressure guideline",
    sources: [
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: BP_GUIDELINE_2025_URL,
        title: null,
        claim: "roughly 5 mmHg lower blood pressure for transcendental meditation only, not for meditation in general",
      },
    ],
  },
  "yoga-or-tai-chi": {
    slug: "yoga-or-tai-chi",
    ldlMg: null,
    sbpMid: null,
    tgMid: null,
    card: { amount: "Movement practice", metric: "" },
    proof: "Yoga or tai chi as a movement practice",
    sources: [
      {
        label: "Network meta-analysis of lifestyle approaches, 2024",
        href: "https://doi.org/10.1186/s13643-024-02744-5",
        title:
          "An updated network meta-analysis of non-pharmacological interventions for primary hypertension in adults: insights from recent studies",
        claim:
          "Opened: lifestyle plus tai chi −21.75 mm Hg systolic versus usual care; tai chi alone −9.73 mm Hg. No 4–5 mmHg class average for yoga or tai chi is stated in that paper, so this challenge shows no mmHg on the card",
      },
    ],
  },
  "quit-smoking": {
    slug: "quit-smoking",
    ldlMg: null,
    sbpMid: null,
    tgMid: null,
    card: { amount: "Large CV risk drop", metric: "" },
    proof: "Large CV risk drop",
    sources: [
      {
        label: "CDC: How to quit smoking",
        href: "https://www.cdc.gov/tobacco/about/how-to-quit.html",
        title: null,
        claim: "quitting smoking and heart attack and stroke risk (no specific mmHg or LDL number)",
      },
    ],
  },
  "quit-vaping": {
    slug: "quit-vaping",
    ldlMg: null,
    sbpMid: null,
    tgMid: null,
    card: { amount: "Lower CV risk", metric: "" },
    proof: "Lower CV risk",
    sources: [
      {
        label: "AHA e-cigarettes and vaping resources",
        href: "https://www.heart.org/en/healthy-living/healthy-lifestyle/quit-smoking-tobacco/e-cigarettes-and-vaping",
        title: null,
        claim: "avoiding nicotine e-cigarettes and cardiovascular risk (no specific mmHg or LDL number)",
      },
    ],
  },
  "check-for-sleep-apnea": {
    slug: "check-for-sleep-apnea",
    ldlMg: null,
    sbpMid: midpoint(2, 3),
    tgMid: null,
    card: { amount: "↓ 2–3 mmHg", metric: "SBP" },
    proof: "↓2 to ↓3 mmHg",
    sources: [
      {
        label: "AHA statement on sleep apnea and heart disease, 2021",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000000988",
        title: "Obstructive Sleep Apnea and Cardiovascular Disease: A Scientific Statement From the American Heart Association",
        claim: "about 2 to 3 mmHg lower blood pressure with CPAP when prescribed for sleep apnea",
      },
      {
        label: "Sleep apnea and cardiovascular disease review, 2023",
        href: "https://doi.org/10.1038/s41569-023-00846-6",
        title: "Obstructive sleep apnoea heterogeneity and cardiovascular disease",
        claim: "sleep apnea and cardiovascular disease (background)",
      },
    ],
  },
  "sleep-7-9-hours": {
    slug: "sleep-7-9-hours",
    ldlMg: null,
    sbpMid: midpoint(1, 3),
    tgMid: null,
    card: { amount: "↓ 1–3 mmHg", metric: "SBP" },
    proof: "↓1 to ↓3 mmHg",
    sources: [
      {
        label: "AHA sleep and cardiovascular health statement, 2022",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001064",
        title:
          "SARS-CoV-2 Infection and Associated Cardiovascular Manifestations and Complications in Children and Young Adults: A Scientific Statement From the American Heart Association",
        claim:
          "about 1 to 3 mmHg lower blood pressure versus short sleep — Crossref title for this DOI does not match a sleep statement; flagged for review",
      },
    ],
  },
};

for (const slug of FITNESS_AEROBIC) {
  EFFECTS[slug] = {
    slug,
    ldlMg: null,
    sbpMid: null,
    tgMid: null,
    hideScienceGrade: true,
    card: { amount: AEROBIC_COUNT_LINE, metric: "" },
    proof: AEROBIC_COUNT_LINE,
    sources: aerobicCountSources,
  };
}

export function challengeEffect(slug: string) {
  return EFFECTS[slug] ?? null;
}

export function catalogCard(slug: string): CatalogOutcome | null {
  return EFFECTS[slug]?.card ?? null;
}

export function cholesterolSortKey(slug: string): [number, number, string] {
  const effect = EFFECTS[slug];
  if (!effect) {
    return [3, 0, slug];
  }

  if (effect.ldlMg != null && !effect.conditional) {
    return [0, -effect.ldlMg, slug];
  }

  if (effect.ldlMg != null && effect.conditional) {
    return [1, -effect.ldlMg, slug];
  }

  if (effect.tgMid != null) {
    return [2, -effect.tgMid, slug];
  }

  return [3, 0, slug];
}

export function bpSortKey(slug: string): [number, number, string] {
  const effect = EFFECTS[slug];
  if (effect?.sbpMid != null) {
    return [0, -effect.sbpMid, slug];
  }

  return [1, 0, slug];
}

export function compareTuple(left: [number, number, string], right: [number, number, string]) {
  return left[0] - right[0] || left[1] - right[1] || left[2].localeCompare(right[2]);
}

export function sourceTitle(href: string, fallback: string) {
  for (const effect of Object.values(EFFECTS)) {
    const found = effect.sources.find((source) => source.href === href);
    if (found?.title) {
      return found.title;
    }
  }

  return fallback;
}
