/** LDL value pages. Effect sizes and data points live here; pages only format. */

export const LDL_MIN = 71;
export const LDL_MAX = 300;
/** Example LDL used by check scripts, not shown on first open of /ldl. */
export const LDL_DEFAULT = 145;
export const LDL_SCALE_MIN = 55;
export const LDL_SCALE_MAX = 300;
export const LDL_MMOL_DIVISOR = 38.67;
export const CTT_RR_PER_MMOL = 0.78;
/** Percents on value pages stack at most two of those 1 mmol/L trial steps. */
export const CTT_MAX_STACKED_MG = LDL_MMOL_DIVISOR * 2;
export const CTT_NOT_ESTIMATED = "Not estimated beyond the 1 mmol/L trial step";
export const CTT_EVENTS_SHORT = "major vascular events";
export const CTT_EVENTS_FULL =
  "major vascular events (heart attack, coronary death, stroke, or coronary revascularization)";
export const LDL_UPDATED = "Dec 10, 2026";
export const LDL_UPDATED_ISO = "2026-12-10";
export const MEMBERS_NEEDED = 10;

export const GUIDELINE_URL = "https://doi.org/10.1161/CIR.0000000000001423";
export const GUIDELINE_FULL = "2026 ACC/AHA Guideline on the Management of Dyslipidemia";
export const GUIDELINE_SHORT = "2026 ACC/AHA guideline";
export const LDL_GENERIC_MEANING = `LDL is the cholesterol that can build up in artery walls. The ${GUIDELINE_SHORT} sets under 100 as the goal for most adults, under 70 when 10-year risk is 1 in 10 or higher, and under 55 for people with heart or artery disease at very high risk. Enter your number to see where you sit and what typically lowers it.`;
export const LDL_GENERIC_QUESTIONS = [
  "Is my goal 100, 70 or 55?",
  "Has my lipoprotein(a) been checked?",
  "Is my LDL measured or calculated?",
];
export const NCHS_URL = "https://www.cdc.gov/nchs/data/nhsr/nhsr220.pdf";
export const CDC_FH_URL = "https://blogs.cdc.gov/genomics/2021/01/25/how-common-is-fh/";
export const CTT_URL = "https://pmc.ncbi.nlm.nih.gov/articles/PMC2988224";

export const NHANES_POINTS = [
  { ldl: 70, percent: 10.0 },
  { ldl: 100, percent: 38.8 },
  { ldl: 160, percent: 90.6 },
  { ldl: 190, percent: 97.7 },
  { ldl: 300, percent: 99.9 },
] as const;

export const GOALS = [130, 100, 70, 55] as const;

export type LdlBandId = "optimal" | "near-optimal" | "borderline-high" | "high" | "very-high";
export type LdlHubSlug = LdlBandId | "severely-high";

export type LdlHub = {
  slug: LdlHubSlug;
  bandId: LdlBandId;
  min: number;
  max: number;
  /** Color-bar label. */
  scaleLabel: string;
  scaleRange: string;
  /** Pill and breadcrumb band name. */
  name: string;
  range: string;
  crumb: string;
  hubTitle: string;
  hubKicker: string;
};

export const LDL_HUBS: LdlHub[] = [
  {
    slug: "optimal",
    bandId: "optimal",
    min: 71,
    max: 99,
    scaleLabel: "Optimal",
    scaleRange: "under 100",
    name: "Optimal",
    range: "under 100",
    crumb: "Optimal (under 100)",
    hubTitle: "Optimal LDL values (71–99 mg/dL)",
    hubKicker: "LDL under 100 mg/dL, the 2026 ACC/AHA guideline's goal for people at low, borderline or intermediate risk.",
  },
  {
    slug: "near-optimal",
    bandId: "near-optimal",
    min: 100,
    max: 129,
    scaleLabel: "Near optimal",
    scaleRange: "100–129",
    name: "Near optimal",
    range: "100–129",
    crumb: "Near optimal (100–129)",
    hubTitle: "Near-optimal LDL values (100–129 mg/dL)",
    hubKicker: "LDL from 100 to 129 mg/dL, above the under-100 goal the 2026 ACC/AHA guideline sets for most adults.",
  },
  {
    slug: "borderline-high",
    bandId: "borderline-high",
    min: 130,
    max: 159,
    scaleLabel: "Borderline",
    scaleRange: "130–159",
    name: "Borderline high",
    range: "130–159",
    crumb: "Borderline high (130–159)",
    hubTitle: "Borderline-high LDL values (130–159 mg/dL)",
    hubKicker: "LDL from 130 to 159 mg/dL. The 2026 ACC/AHA guideline bases treatment in this range on overall risk.",
  },
  {
    slug: "high",
    bandId: "high",
    min: 160,
    max: 189,
    scaleLabel: "High",
    scaleRange: "160–189",
    name: "High",
    range: "160–189",
    crumb: "High (160–189)",
    hubTitle: "High LDL values (160–189 mg/dL)",
    hubKicker: "LDL from 160 to 189 mg/dL, where the 2026 ACC/AHA guideline says a moderate-intensity statin is reasonable even when 10-year risk is low.",
  },
  {
    slug: "very-high",
    bandId: "very-high",
    min: 190,
    max: 249,
    scaleLabel: "Very high",
    scaleRange: "190 or more",
    name: "Very high",
    range: "190 or more",
    crumb: "Very high (190–249)",
    hubTitle: "Very high LDL values (190–249 mg/dL)",
    hubKicker: "LDL from 190 to 249 mg/dL, where the 2026 ACC/AHA guideline recommends the highest tolerated statin and testing for familial hypercholesterolemia when no other cause is found.",
  },
  {
    slug: "severely-high",
    bandId: "very-high",
    min: 250,
    max: 300,
    scaleLabel: "Very high",
    scaleRange: "190 or more",
    name: "Very high",
    range: "190 or more",
    crumb: "Very high (250–300)",
    hubTitle: "Severely high LDL values (250–300 mg/dL)",
    hubKicker: "LDL from 250 to 300 mg/dL. The 2026 ACC/AHA guideline recommends the highest tolerated statin, FH testing when no other cause is found, and non-statin medicines if LDL stays above goal.",
  },
];

export const SCALE_BANDS = [
  { bandId: "optimal" as const, from: 55, to: 100, label: "Optimal", range: "under 100" },
  { bandId: "near-optimal" as const, from: 100, to: 130, label: "Near optimal", range: "100–129" },
  { bandId: "borderline-high" as const, from: 130, to: 160, label: "Borderline", range: "130–159" },
  { bandId: "high" as const, from: 160, to: 190, label: "High", range: "160–189" },
  { bandId: "very-high" as const, from: 190, to: 300, label: "Very high", range: "190 or more" },
] as const;

export const SCALE_TICKS = [55, 70, 100, 130, 160, 190, 300] as const;

export const GOAL_WHO: Record<(typeof GOALS)[number], string> = {
  130: 'No longer "borderline high." Not an official goal, but a start.',
  100: "Adults whose 10-year risk (PREVENT score) is under 1 in 10; adults 40–75 with diabetes; anyone with any calcium on a heart scan",
  70: "Adults whose 10-year risk (PREVENT score) is 1 in 10 or higher. Higher calcium scores also point to a lower goal and a stronger statin.",
  55: "People who've already had a heart attack or stroke, or have artery disease, and are at very high risk",
};

export type LifestyleRow = {
  change: string;
  trialDrop: string;
  expected: (v: number) => string;
  ends: (v: number) => number[];
};

export const LIFESTYLE_ROWS: LifestyleRow[] = [
  {
    change: "Psyllium, about 10 g a day",
    trialDrop: "13 mg/dL",
    expected: (v) => rangeText(v - 15, v - 10),
    ends: (v) => [v - 15, v - 10],
  },
  {
    change: "Plant sterols or stanols, 2 g a day",
    trialDrop: "about 8% (12% at 3 g)",
    expected: (v) => `about ${Math.round(v * 0.92)}`,
    ends: (v) => [v * 0.92],
  },
  {
    change: "Oat beta-glucan, 3 g or more a day",
    trialDrop: "7–10 mg/dL",
    expected: (v) => rangeText(v - 10, v - 7),
    ends: (v) => [v - 10, v - 7],
  },
  {
    change: "Nuts, 1–2 oz a day",
    trialDrop: "about 5 mg/dL per ounce",
    expected: (v) => rangeText(v - 10, v - 5),
    ends: (v) => [v - 10, v - 5],
  },
  {
    change: "Saturated fat from 12% to 7% of calories",
    trialDrop: "about 7 mg/dL",
    expected: (v) => `about ${Math.round(v - 7)}`,
    ends: (v) => [v - 7],
  },
  {
    change: "Portfolio diet",
    trialDrop: "about 17%",
    expected: (v) => `about ${Math.round(v * 0.83)}`,
    ends: (v) => [v * 0.83],
  },
];

export type MedicineRow = {
  option: string;
  trialDrop: string;
  expected: (v: number) => string;
};

export const MEDICINE_ROWS: MedicineRow[] = [
  {
    option: "Moderate-intensity statin",
    trialDrop: "30–49%",
    expected: (v) => rangeText(v * 0.51, v * 0.7),
  },
  {
    option: "High-intensity statin",
    trialDrop: "50% or more",
    expected: (v) => `${Math.round(v * 0.5)} or lower`,
  },
  {
    option: "High-intensity statin plus ezetimibe",
    trialDrop: "about a further 20%",
    expected: (v) => `about ${Math.round(v * 0.4)} or lower`,
  },
  {
    option: "Ezetimibe alone",
    trialDrop: "about 18%",
    expected: (v) => `about ${Math.round(v * 0.82)}`,
  },
  {
    option: "Bempedoic acid",
    trialDrop: "about 21% (CLEAR Outcomes)",
    expected: (v) => `about ${Math.round(v * 0.79)}`,
  },
  {
    option: "Inclisiran",
    trialDrop: "about 51%, added to a statin (ORION-9, -10, -11)",
    expected: (v) => `about ${Math.round(v * 0.49)}`,
  },
  {
    option: "Evolocumab",
    trialDrop: "about 59%, added to a statin (FOURIER)",
    expected: (v) => `about ${Math.round(v * 0.41)}`,
  },
  {
    option: "Alirocumab",
    trialDrop: "about 61% at 1 year, added to a statin (ODYSSEY OUTCOMES)",
    expected: (v) => `about ${Math.round(v * 0.39)}`,
  },
];

export type ChallengeCard = {
  slug: string;
  name: string;
  trials: string;
  dropMg: (v: number) => number;
};

export const LDL_CHALLENGES: ChallengeCard[] = [
  {
    slug: "psyllium-10g-a-day",
    name: "Psyllium Husk 5-10 Grams",
    trials: "about 13 mg/dL at about 10 g/day",
    dropMg: () => 13,
  },
  {
    slug: "try-the-portfolio-diet",
    name: "Try the Portfolio Diet",
    trials: "about 17%",
    dropMg: (v) => v * 0.17,
  },
  {
    slug: "oats-every-morning",
    name: "Eat More Oats or Barley",
    trials: "7–10 mg/dL at 3 g or more oat beta-glucan/day",
    dropMg: () => 8.5,
  },
  {
    slug: "olive-oil-for-butter",
    name: "Use Olive or Canola Oil",
    trials: "about 7 mg/dL when saturated fat falls from about 12% to 7% of calories",
    dropMg: () => 7,
  },
];

export const LDL_SOURCES: { label: string; url: string }[] = [
  { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
  { label: "Cholesterol Treatment Trialists' Collaboration, Lancet 2010", url: CTT_URL },
  { label: "CDC Office of Genomics, How Common Is Familial Hypercholesterolemia?, 2021", url: CDC_FH_URL },
  {
    label: "National Center for Health Statistics, Health Statistics Report No. 220, NHANES 2015–2018 (US adult LDL distribution)",
    url: NCHS_URL,
  },
  {
    label: "Sabatine et al., FOURIER, NEJM 2017 (evolocumab)",
    url: "https://www.acc.org/about-acc/press-releases/2017/03/16/22/25/fri-9am-evolocumab-significantly-reduces-risk-of-cardiovascular-events",
  },
  {
    label: "Schwartz et al., ODYSSEY OUTCOMES, NEJM 2018 (alirocumab)",
    url: "https://doi.org/10.1056/NEJMoa1801174",
  },
  {
    label: "Wright et al., pooled ORION-9, -10, -11, JACC 2021 (inclisiran)",
    url: "https://pubmed.ncbi.nlm.nih.gov/33663735/",
  },
  {
    label: "Nissen et al., CLEAR Outcomes, NEJM 2023 (bempedoic acid)",
    url: "https://www.acc.org/Latest-in-Cardiology/Articles/2023/08/17/12/29/The-CLEAR-Outcomes-Trial",
  },
  {
    label: "Ezetimibe drug review, Am Fam Physician 2003",
    url: "https://www.aafp.org/pubs/afp/issues/2003/1015/p1595.html",
  },
  {
    label: "Jovanovski et al., Am J Clin Nutr 2018 (psyllium)",
    url: "https://pubmed.ncbi.nlm.nih.gov/30239559/",
  },
  {
    label: "Ras et al., Br J Nutr 2014 (plant sterols)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4071994",
  },
  {
    label: "Ho et al., Br J Nutr 2016 (oat beta-glucan, 0.19 mmol/L)",
    url: "https://pubmed.ncbi.nlm.nih.gov/27724985/",
  },
  {
    label: "Whitehead et al., Am J Clin Nutr 2014 (oat beta-glucan, 0.25 mmol/L)",
    url: "https://pubmed.ncbi.nlm.nih.gov/25411276/",
  },
  {
    label: "Sacks et al., Dietary Fats and Cardiovascular Disease: A Presidential Advisory From the American Heart Association, Circulation 2017",
    url: "https://doi.org/10.1161/CIR.0000000000000510",
  },
  {
    label: "Del Gobbo et al., Am J Clin Nutr 2015 (nuts)",
    url: "https://pubmed.ncbi.nlm.nih.gov/26561616/",
  },
  {
    label: "Chiavaroli et al., Prog Cardiovasc Dis 2018 (portfolio diet)",
    url: "https://www.pubmed.gov/29807048/",
  },
];

export function isLdlValue(value: number) {
  return Number.isInteger(value) && value >= LDL_MIN && value <= LDL_MAX;
}

export function ldlValues() {
  return Array.from({ length: LDL_MAX - LDL_MIN + 1 }, (_, index) => LDL_MIN + index);
}

export function hubBySlug(slug: string) {
  return LDL_HUBS.find((hub) => hub.slug === slug) ?? null;
}

export function hubForValue(value: number) {
  return LDL_HUBS.find((hub) => value >= hub.min && value <= hub.max) ?? null;
}

export function mmolFor(value: number) {
  return value / LDL_MMOL_DIVISOR;
}

export function mmolText(value: number) {
  return mmolFor(value).toFixed(2);
}

export function scalePosition(value: number) {
  return (clamp(value, LDL_SCALE_MIN, LDL_SCALE_MAX) - LDL_SCALE_MIN) / (LDL_SCALE_MAX - LDL_SCALE_MIN);
}

export function nhanesPercentile(value: number) {
  const points = NHANES_POINTS;
  if (value <= points[0].ldl) {
    return points[0].percent;
  }

  for (let index = 1; index < points.length; index += 1) {
    const right = points[index];
    const left = points[index - 1];

    if (value <= right.ldl) {
      const t = (value - left.ldl) / (right.ldl - left.ldl);
      return left.percent + t * (right.percent - left.percent);
    }
  }

  return points[points.length - 1].percent;
}

export function displayedPercentile(value: number) {
  return Math.min(99, Math.round(nhanesPercentile(value) / 5) * 5);
}

export function ldlDropToGoal(value: number, goal: number) {
  return value - goal + 1;
}

export function cttReduction(dropMg: number) {
  const mmol = dropMg / LDL_MMOL_DIVISOR;
  return 1 - CTT_RR_PER_MMOL ** mmol;
}

export function cttPercent(dropMg: number) {
  return Math.round((cttReduction(dropMg) * 100) / 5) * 5;
}

export function fractionWord(percent: number) {
  if (percent < 15) {
    return "a tenth";
  }

  if (percent <= 22) {
    return "a fifth";
  }

  if (percent <= 30) {
    return "a quarter";
  }

  if (percent <= 40) {
    return "a third";
  }

  return "almost half";
}

export function nearbyValues(value: number) {
  const found = new Set<number>();

  for (const delta of [1, 5, 10]) {
    for (const next of [value - delta, value + delta]) {
      if (isLdlValue(next) && next !== value) {
        found.add(next);
      }
    }
  }

  return [...found].sort((a, b) => a - b);
}

export function challengesFor(value: number) {
  const gap = Math.max(0, value - 100);

  return [...LDL_CHALLENGES].sort((a, b) => {
    const aClose = Math.min(a.dropMg(value), gap || a.dropMg(value));
    const bClose = Math.min(b.dropMg(value), gap || b.dropMg(value));
    return bClose - aClose;
  });
}

export type LdlCopy = {
  meaning: string;
  questions: string[];
  fhLead: string | null;
  extraMeaning: string | null;
};

export function bandCopy(value: number): LdlCopy {
  const hub = hubForValue(value);

  if (!hub) {
    return { meaning: "", questions: [], fhLead: null, extraMeaning: null };
  }

  if (hub.slug === "optimal") {
    return {
      meaning: `At ${value}, LDL is under 100, the ${GUIDELINE_SHORT}'s goal for people at low, borderline or intermediate risk. The same guideline sets under 70 for people whose 10-year risk is 1 in 10 or higher and under 55 for people with heart or artery disease at very high risk.`,
      questions: [
        "Is my goal 100, 70 or 55?",
        "Has my lipoprotein(a) been checked?",
        "Is my LDL measured or calculated?",
      ],
      fhLead: null,
      extraMeaning: null,
    };
  }

  if (hub.slug === "near-optimal") {
    return {
      meaning: `At ${value}, LDL is above the under-100 goal that the ${GUIDELINE_SHORT} sets for most adults. The tables below show what published diet and drug trials report for a gap of ${value - 99} mg/dL.`,
      questions: [
        "Is under 100 my goal?",
        "Could I try diet changes and recheck in 6–8 weeks?",
        "Should I check lipoprotein(a)?",
      ],
      fhLead: null,
      extraMeaning: null,
    };
  }

  if (hub.slug === "borderline-high") {
    return {
      meaning: `At ${value}, LDL is above the under-100 goal in the ${GUIDELINE_SHORT} and below 190, the level at which that guideline recommends a statin for adults regardless of risk. In between, the guideline bases treatment on overall risk, estimated with the PREVENT calculator from age, blood pressure, diabetes, smoking, kidney function and other factors, and uses a coronary calcium scan when the decision is uncertain.`,
      questions: [
        "Given my overall risk, is my goal under 100 or under 70?",
        "Would a coronary calcium scan or a lipoprotein(a) test change the plan?",
        "If I try diet changes first, when should we recheck, and what number would change the plan?",
      ],
      fhLead: null,
      extraMeaning: null,
    };
  }

  if (hub.slug === "high") {
    return {
      meaning: `At ${value}, LDL is in the range where the ${GUIDELINE_SHORT} says a moderate-intensity statin is reasonable even for adults whose 10-year risk is low, to reduce lifetime exposure. The average drops reported in diet trials would not bring ${value} under 100.`,
      questions: [
        "What is my 30-year risk, not just my 10-year risk?",
        "Would a calcium scan help us decide?",
        "Could something else be raising my LDL?",
      ],
      fhLead: null,
      extraMeaning: null,
    };
  }

  const fhLead = `An LDL of ${value} mg/dL is in the range where the ${GUIDELINE_SHORT} recommends testing for FH when no other cause is found.`;
  const meaning = `At ${value}, the ${GUIDELINE_SHORT} recommends the highest tolerated statin dose for adults regardless of calculated risk, and genetic testing for familial hypercholesterolemia when no other cause is found.`;

  if (hub.slug === "severely-high") {
    return {
      meaning: `${meaning} If LDL stays above goal on a statin, the guideline recommends adding non-statin medicines.`,
      questions: [
        "Should I see a lipid specialist?",
        "Should I have genetic testing?",
        "How and when should my children be tested?",
      ],
      fhLead,
      extraMeaning: null,
    };
  }

  return {
    meaning,
    questions: [
      "Could this be FH, and should I have genetic testing?",
      "Should my parents, siblings and children be checked?",
      "What medicine and what goal fit me?",
    ],
    fhLead,
    extraMeaning: null,
  };
}

export function lifestyleSummary(value: number) {
  const ends = LIFESTYLE_ROWS.flatMap((row) => row.ends(value).map((item) => Math.round(item)));
  const lowest = Math.min(...ends);
  const highest = Math.max(...ends);
  let clause = "the largest change could reach under 100";

  if (lowest >= 130) {
    clause = "still in or above the borderline range";
  } else if (lowest < 130 && highest >= 100) {
    clause = "below the borderline range at best, but above 100";
  }

  return {
    lowest,
    highest,
    text: `Applied to ${value}, these averages give results from about ${lowest} to ${highest} mg/dL: ${clause}.`,
  };
}

export function stackedLdlEventResult(dropMg: number) {
  if (dropMg <= CTT_MAX_STACKED_MG) {
    const percent = cttPercent(dropMg);
    return { result: `about ${percent}%` as const, percent, estimated: true as const };
  }

  return { result: CTT_NOT_ESTIMATED, percent: null, estimated: false as const };
}

export function goalRows(value: number) {
  return GOALS.map((goal) => {
    if (value < goal) {
      return { goal, who: GOAL_WHO[goal], result: "Already below" as const, percent: null };
    }

    const stacked = stackedLdlEventResult(ldlDropToGoal(value, goal));
    return { goal, who: GOAL_WHO[goal], result: stacked.result, percent: stacked.percent };
  });
}

export function longerMatters(value: number) {
  const goal = value >= 100 ? 100 : 70;
  const drop = ldlDropToGoal(value, goal);
  const stacked = stackedLdlEventResult(drop);
  const word = stacked.percent != null ? fractionWord(stacked.percent) : null;
  const personal =
    stacked.estimated && word
      ? ` Going from ${value} to under ${goal} is about ${drop} mg/dL, which in those trials corresponded to roughly ${word} fewer events.`
      : ` Those trials report about 22% fewer events per 1 mmol/L (${LDL_MMOL_DIVISOR} mg/dL). Going from ${value} to under ${goal} is about ${drop} mg/dL, which is larger than two trial steps, so a personal percent is not estimated here.`;

  return {
    goal,
    drop,
    percent: stacked.percent,
    word,
    personal,
    text: `In the Cholesterol Treatment Trialists' analysis of statin trials, each ${LDL_MMOL_DIVISOR} mg/dL lower LDL cut ${CTT_EVENTS_FULL} by about 22%.${personal}`,
  };
}

export function pageTitle(value: number) {
  const mmol = mmolText(value);
  const variants = [
    `LDL ${value} mg/dL (${mmol} mmol/L): What It Means and What Lowers It | Collective Proof`,
    `LDL ${value} mg/dL (${mmol} mmol/L): Guideline Goals and What Typically Lowers It | Collective Proof`,
    `What an LDL of ${value} mg/dL (${mmol} mmol/L) Means | Collective Proof`,
  ];
  return variants[value % 3] ?? variants[0];
}

export function pageDescription(value: number) {
  const hub = hubForValue(value);
  const band = hub ? hub.name.toLowerCase() : "outside the usual ranges";
  return `An LDL of ${value} mg/dL is ${band}. See how it compares with other adults, the guideline goals, and what diet changes and medicines typically do from ${value}.`;
}

export function staticParams() {
  return [
    ...LDL_HUBS.map((hub) => ({ value: hub.slug })),
    ...ldlValues().map((value) => ({ value: String(value) })),
  ];
}

function rangeText(a: number, b: number) {
  const first = Math.round(a);
  const second = Math.round(b);
  const low = Math.min(first, second);
  const high = Math.max(first, second);

  if (low === high) {
    return String(low);
  }

  return `${low}–${high}`;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
