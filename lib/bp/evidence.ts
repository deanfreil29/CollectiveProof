/** Systolic blood pressure value pages. Effect sizes and data points live here; pages only format. */

export const BP_MIN = 90;
export const BP_MAX = 200;
/** Example systolic used by check scripts, not shown on first open of /bp. */
export const BP_DEFAULT_SBP = 137;
export const DBP_MIN = 40;
export const DBP_MAX = 130;
export const BP_SCALE_MIN = 90;
export const BP_SCALE_MAX = 200;
/** BPLTTC 2021: hazard ratio for major cardiovascular events per 5 mmHg lower systolic. */
export const BPLTTC_HR_PER_5 = 0.91;
/** Percents on value pages stack at most two of those 5 mmHg trial steps. */
export const BPLTTC_MAX_STACKED_MMHG = 10;
export const BPLTTC_NOT_ESTIMATED = "Not estimated beyond the 5 mmHg trial step";
export const BP_UPDATED = "Dec 10, 2026";
export const BP_UPDATED_ISO = "2026-12-10";
export const BP_MEMBERS_NEEDED = 10;

export const GUIDELINE_URL = "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0";
export const GUIDELINE_FULL =
  "2025 AHA/ACC Guideline for the Prevention, Detection, Evaluation and Management of High Blood Pressure in Adults";
export const GUIDELINE_SHORT = "2025 AHA/ACC guideline";
export const BP_GENERIC_MEANING = `The ${GUIDELINE_SHORT} groups the top (systolic) number as normal under 120, elevated 120–129, stage 1 from 130–139, stage 2 from 140–180, and severe above 180, when the bottom number is under 80. A bottom number of 80 or higher can put a reading in a higher category. Enter your reading to see where you sit and what typically lowers it.`;
export const BP_GENERIC_QUESTIONS = [
  "Should I confirm this with home readings?",
  "How do I get under 130/80?",
  "Which lifestyle change would help me most?",
];
export const GUIDELINE_2017_URL = "https://doi.org/10.1161/HYP.0000000000000065";
export const BPLTTC_URL = "https://doi.org/10.1016/S0140-6736(21)00590-0";
export const SPRINT_URL = "https://doi.org/10.1056/NEJMoa1511939";
export const LAW_2009_URL = "https://doi.org/10.1136/bmj.b1665";
export const LAW_2003_URL = "https://doi.org/10.1136/bmj.326.7404.1427";
export const SSASS_URL = "https://doi.org/10.1056/NEJMoa2105675";
export const AHA_CRISIS_URL =
  "https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/hypertensive-crisis-when-you-should-call-911-for-high-blood-pressure";
export const NHANES_URL = "https://wwwn.cdc.gov/nchs/nhanes/";
export const NHLBI_LOW_URL = "https://www.nhlbi.nih.gov/health/low-blood-pressure";

/**
 * DRAFT: approximate share of US adults below each measured systolic value.
 * Verify against the NHANES 2017–March 2020 examination file before this goes live.
 */
export const NHANES_SBP_POINTS = [
  { sbp: 90, percent: 3 },
  { sbp: 100, percent: 9 },
  { sbp: 110, percent: 22 },
  { sbp: 120, percent: 43 },
  { sbp: 130, percent: 64 },
  { sbp: 140, percent: 80 },
  { sbp: 150, percent: 89 },
  { sbp: 160, percent: 94 },
  { sbp: 180, percent: 98.5 },
  { sbp: 200, percent: 99.6 },
] as const;

export const BP_GOAL_ROWS = [
  {
    id: "130/80",
    label: "Under 130/80",
    who: "The recommended treatment goal for adults with high blood pressure. It is the same with diabetes or chronic kidney disease.",
  },
  {
    id: "120",
    label: "Under 120, if it can be reached safely",
    who: "A lower target the guideline encourages when it is safe. In the SPRINT trial, a target under 120 prevented more heart events than a target under 140.",
  },
] as const;

export type BpBandId = "normal" | "elevated" | "stage-1" | "stage-2" | "severe";
export type BpHubSlug = "normal" | "elevated" | "stage-1" | "stage-2" | "stage-2-high" | "severe";
/** Shared color tones with the LDL pages, from lowest to highest risk. */
export type BandTone = "optimal" | "near-optimal" | "borderline-high" | "high" | "very-high";

export const BAND_TONE: Record<BpBandId, BandTone> = {
  normal: "optimal",
  elevated: "near-optimal",
  "stage-1": "borderline-high",
  "stage-2": "high",
  severe: "very-high",
};

export type BpHub = {
  slug: BpHubSlug;
  bandId: BpBandId;
  min: number;
  max: number;
  /** Pill band name and range. */
  name: string;
  range: string;
  crumb: string;
  hubTitle: string;
  hubKicker: string;
};

export const BP_HUBS: BpHub[] = [
  {
    slug: "normal",
    bandId: "normal",
    min: 90,
    max: 119,
    name: "Normal",
    range: "under 120",
    crumb: "Normal (90–119)",
    hubTitle: "Normal systolic blood pressure values (90–119 mmHg)",
    hubKicker: "Top numbers under 120 mmHg, which the 2025 AHA/ACC guideline calls normal when the bottom number is under 80.",
  },
  {
    slug: "elevated",
    bandId: "elevated",
    min: 120,
    max: 129,
    name: "Elevated",
    range: "120–129",
    crumb: "Elevated (120–129)",
    hubTitle: "Elevated systolic blood pressure values (120–129 mmHg)",
    hubKicker: "Top numbers from 120 to 129 mmHg, which the 2025 AHA/ACC guideline calls elevated when the bottom number is under 80.",
  },
  {
    slug: "stage-1",
    bandId: "stage-1",
    min: 130,
    max: 139,
    name: "Stage 1 hypertension",
    range: "130–139",
    crumb: "Stage 1 (130–139)",
    hubTitle: "Stage 1 systolic blood pressure values (130–139 mmHg)",
    hubKicker: "Top numbers from 130 to 139 mmHg, stage 1 hypertension in the 2025 AHA/ACC guideline.",
  },
  {
    slug: "stage-2",
    bandId: "stage-2",
    min: 140,
    max: 159,
    name: "Stage 2 hypertension",
    range: "140–180",
    crumb: "Stage 2 (140–159)",
    hubTitle: "Stage 2 systolic blood pressure values (140–159 mmHg)",
    hubKicker: "Top numbers from 140 to 159 mmHg, stage 2 hypertension in the 2025 AHA/ACC guideline.",
  },
  {
    slug: "stage-2-high",
    bandId: "stage-2",
    min: 160,
    max: 180,
    name: "Stage 2 hypertension",
    range: "140–180",
    crumb: "Stage 2 (160–180)",
    hubTitle: "Stage 2 systolic blood pressure values (160–180 mmHg)",
    hubKicker: "Top numbers from 160 to 180 mmHg, the upper part of stage 2 hypertension in the 2025 AHA/ACC guideline.",
  },
  {
    slug: "severe",
    bandId: "severe",
    min: 181,
    max: 200,
    name: "Severe hypertension",
    range: "over 180",
    crumb: "Severe (181–200)",
    hubTitle: "Severe systolic blood pressure values (181–200 mmHg)",
    hubKicker: "Top numbers above 180 mmHg, which the 2025 AHA/ACC guideline calls severe hypertension.",
  },
];

export const SCALE_BANDS = [
  { id: "normal", tone: "optimal", from: 90, to: 120, label: "Normal", range: "under 120" },
  { id: "elevated", tone: "near-optimal", from: 120, to: 130, label: "Elevated", range: "120–129" },
  { id: "stage-1", tone: "borderline-high", from: 130, to: 140, label: "Stage 1", range: "130–139" },
  { id: "stage-2", tone: "high", from: 140, to: 180, label: "Stage 2", range: "140–180" },
  { id: "severe", tone: "very-high", from: 180, to: 200, label: "Severe", range: "over 180" },
] as const;

export const SCALE_TICKS = [90, 120, 130, 140, 160, 180, 200] as const;

/** Bell-curve shape for the comparison box; matches the DRAFT NHANES points above. */
export const BELL = { min: 80, max: 200, mean: 122, sd: 17 } as const;

export function bpGoalStatus(value: number, diastolic?: number | null) {
  if (diastolic != null) {
    if (value < 130 && diastolic < 80) {
      return `Your ${value}/${diastolic} is already under the 130/80 goal.`;
    }

    return `Your ${value}/${diastolic} is not yet under the 130/80 goal.`;
  }

  if (value < 130) {
    return `Your top number of ${value} is already under 130. The bottom-number goal is under 80.`;
  }

  return `Your top number of ${value} is not yet under 130. The bottom-number goal is under 80.`;
}

export type BpLifestyleRow = {
  change: string;
  trialDrop: string;
  /** Average systolic drop in mmHg as [smallest, largest], with and without high blood pressure. */
  high: [number, number];
  normal: [number, number];
};

/** 2017 ACC/AHA nonpharmacologic interventions, 2025 AHA/ACC DASH range, plus SSaSS. */
export const LIFESTYLE_ROWS: BpLifestyleRow[] = [
  {
    change: "DASH eating pattern",
    trialDrop: "about 5–8 mmHg with high blood pressure (3 without)",
    high: [5, 8],
    normal: [3, 3],
  },
  {
    change: "Sodium cut by at least 1,000 mg a day",
    trialDrop: "about 5–6 mmHg (2–3 without)",
    high: [5, 6],
    normal: [2, 3],
  },
  {
    change: "Potassium 3,500–5,000 mg a day from food",
    trialDrop: "about 4–5 mmHg (2 without)",
    high: [4, 5],
    normal: [2, 2],
  },
  {
    change: "Aerobic exercise, 90–150 minutes a week",
    trialDrop: "about 5–8 mmHg (2–4 without)",
    high: [5, 8],
    normal: [2, 4],
  },
  {
    change: "Isometric handgrip exercise, 3 days a week",
    trialDrop: "about 5 mmHg (4 without)",
    high: [5, 5],
    normal: [4, 4],
  },
  {
    change: "Weight loss of about 5 kg (11 lb)",
    trialDrop: "about 1 mmHg per kg (2.2 lb) lost",
    high: [5, 5],
    normal: [5, 5],
  },
  {
    change: "Alcohol cut to 2 drinks a day or fewer (1 for women)",
    trialDrop: "about 4 mmHg (3 without)",
    high: [4, 4],
    normal: [3, 3],
  },
  {
    change: "Potassium-enriched salt substitute",
    trialDrop: "about 3.3 mmHg (SSaSS)",
    high: [3, 3],
    normal: [3, 3],
  },
];

export type BpMedicineRow = {
  option: string;
  trialDrop: string;
  drop: number;
};

/** Law 2009 (single classes, standard dose) and Law 2003 (combinations). */
export const MEDICINE_ROWS: BpMedicineRow[] = [
  { option: "Thiazide-type diuretic", trialDrop: "about 9 mmHg", drop: 8.8 },
  { option: "ACE inhibitor", trialDrop: "about 8.5 mmHg", drop: 8.5 },
  { option: "ARB (angiotensin receptor blocker)", trialDrop: "about 10 mmHg", drop: 10.3 },
  { option: "Calcium channel blocker", trialDrop: "about 9 mmHg", drop: 8.8 },
  { option: "Beta-blocker", trialDrop: "about 9 mmHg", drop: 9.2 },
  { option: "Two medicines from different classes", trialDrop: "about double one medicine, since effects add", drop: 18 },
  { option: "Three medicines at half dose", trialDrop: "about 20 mmHg (Law 2003)", drop: 20 },
];

export type BpChallengeCard = {
  slug: string;
  name: string;
  trials: string;
  /** Typical systolic drop in mmHg with and without high blood pressure. */
  dropHigh: number;
  dropNormal: number;
};

export const BP_CHALLENGES: BpChallengeCard[] = [
  { slug: "build-a-dash-plate", name: "Build a DASH Plate", trials: "about 5–8 mmHg", dropHigh: 6.5, dropNormal: 3 },
  { slug: "cut-sodium", name: "Reduce Sodium", trials: "about 5–6 mmHg", dropHigh: 5.5, dropNormal: 2.5 },
  { slug: "30-minute-daily-walk", name: "30-Minute Daily Walk", trials: "about 4–5 mmHg", dropHigh: 4.5, dropNormal: 4.5 },
  {
    slug: "switch-your-cooking-salt",
    name: "Switch Your Cooking Salt",
    trials: "about 3.3 mmHg",
    dropHigh: 3.3,
    dropNormal: 3.3,
  },
];

export const BP_SOURCES: { label: string; url: string }[] = [
  { label: `${GUIDELINE_FULL}, 2025`, url: GUIDELINE_URL },
  { label: "Whelton et al., 2017 ACC/AHA High Blood Pressure Guideline, Hypertension 2018", url: GUIDELINE_2017_URL },
  { label: "Blood Pressure Lowering Treatment Trialists' Collaboration, Lancet 2021", url: BPLTTC_URL },
  { label: "SPRINT Research Group, NEJM 2015", url: SPRINT_URL },
  { label: "Law, Morris and Wald, BMJ 2009 (blood pressure medicine classes)", url: LAW_2009_URL },
  { label: "Law et al., BMJ 2003 (low-dose combination treatment)", url: LAW_2003_URL },
  { label: "Appel et al., DASH trial, NEJM 1997", url: "https://doi.org/10.1056/NEJM199704173361601" },
  { label: "Sacks et al., DASH-Sodium trial, NEJM 2001", url: "https://pubmed.ncbi.nlm.nih.gov/11136953/" },
  { label: "Neal et al., Salt Substitute and Stroke Study (SSaSS), NEJM 2021", url: SSASS_URL },
  { label: "American Heart Association, Hypertensive crisis: when you should call 911", url: AHA_CRISIS_URL },
  { label: "National Heart, Lung, and Blood Institute, Low blood pressure", url: NHLBI_LOW_URL },
  { label: "CDC National Health and Nutrition Examination Survey (NHANES)", url: NHANES_URL },
];

export function isBpValue(value: number) {
  return Number.isInteger(value) && value >= BP_MIN && value <= BP_MAX;
}

export function bpValues() {
  return Array.from({ length: BP_MAX - BP_MIN + 1 }, (_, index) => BP_MIN + index);
}

export function bpHubBySlug(slug: string) {
  return BP_HUBS.find((hub) => hub.slug === slug) ?? null;
}

export function bpHubForValue(value: number) {
  return BP_HUBS.find((hub) => value >= hub.min && value <= hub.max) ?? null;
}

const BAND_RANK: Record<BpBandId, number> = {
  normal: 0,
  elevated: 1,
  "stage-1": 2,
  "stage-2": 3,
  severe: 4,
};

/** Diastolic cannot create "elevated"; that band is systolic 120–129 with a bottom number under 80. */
export function bpBandFromDiastolic(dbp: number): BpBandId {
  if (dbp > 120) {
    return "severe";
  }

  if (dbp >= 90) {
    return "stage-2";
  }

  if (dbp >= 80) {
    return "stage-1";
  }

  return "normal";
}

export function higherBpBand(a: BpBandId, b: BpBandId): BpBandId {
  return BAND_RANK[a] >= BAND_RANK[b] ? a : b;
}

export function bpHubForBand(band: BpBandId, sbp: number) {
  if (band === "stage-2") {
    return bpHubBySlug(sbp >= 160 ? "stage-2-high" : "stage-2");
  }

  return BP_HUBS.find((hub) => hub.bandId === band) ?? null;
}

/** 2025 AHA/ACC: the category is the higher of the systolic and diastolic classifications. */
export function bpHubForReading(sbp: number, dbp: number) {
  const fromSys = bpHubForValue(sbp);
  const band = higherBpBand(fromSys?.bandId ?? "normal", bpBandFromDiastolic(dbp));
  return bpHubForBand(band, sbp) ?? fromSys;
}

export function diastolicRaisesCategory(sbp: number, dbp: number) {
  const fromSys = bpHubForValue(sbp)?.bandId ?? "normal";
  return BAND_RANK[bpBandFromDiastolic(dbp)] > BAND_RANK[fromSys];
}

export function isBpDiastolic(value: number) {
  return Number.isInteger(value) && value >= DBP_MIN && value <= DBP_MAX;
}

/** Example bottom number, always under 80, so the category comes from the top number alone. */
export function exampleDiastolic(sbp: number) {
  const raw = Math.round((0.3 * sbp + 20) / 5) * 5;
  return clamp(raw, 60, 75);
}

export function readingText(sbp: number) {
  return `${sbp}/${exampleDiastolic(sbp)}`;
}

export function bpScalePosition(value: number) {
  return (clamp(value, BP_SCALE_MIN, BP_SCALE_MAX) - BP_SCALE_MIN) / (BP_SCALE_MAX - BP_SCALE_MIN);
}

export function sbpPercentile(value: number) {
  const points = NHANES_SBP_POINTS;

  if (value <= points[0].sbp) {
    return points[0].percent;
  }

  for (let index = 1; index < points.length; index += 1) {
    const right = points[index];
    const left = points[index - 1];

    if (value <= right.sbp) {
      const t = (value - left.sbp) / (right.sbp - left.sbp);
      return left.percent + t * (right.percent - left.percent);
    }
  }

  return points[points.length - 1].percent;
}

export function displayedBpPercentile(value: number) {
  return clamp(Math.round(sbpPercentile(value) / 5) * 5, 5, 99);
}

export function sbpDropToGoal(value: number, goal: number) {
  return value - goal + 1;
}

export function bplttcReduction(dropMmHg: number) {
  return 1 - BPLTTC_HR_PER_5 ** (dropMmHg / 5);
}

export function bplttcPercent(dropMmHg: number) {
  return Math.round((bplttcReduction(dropMmHg) * 100) / 5) * 5;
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

export function usesHighEffects(value: number) {
  return value >= 130;
}

export function lifestyleExpected(row: BpLifestyleRow, value: number) {
  const [small, large] = usesHighEffects(value) ? row.high : row.normal;
  return small === large ? `about ${value - small}` : `${value - large}–${value - small}`;
}

export function lifestyleEnds(value: number) {
  return LIFESTYLE_ROWS.flatMap((row) => {
    const [small, large] = usesHighEffects(value) ? row.high : row.normal;
    return [value - small, value - large];
  });
}

export function bpLifestyleSummary(value: number) {
  const ends = lifestyleEnds(value);
  const lowest = Math.min(...ends);
  const highest = Math.max(...ends);
  let clause = "all of these stay under 130";

  if (lowest >= 140) {
    clause = "even the largest average change would leave the top number at 140 or higher";
  } else if (lowest >= 130) {
    clause = "the largest average change would still leave the top number at 130 or higher";
  } else if (highest >= 130) {
    clause = "the largest average change could reach under 130, the guideline goal";
  }

  return {
    lowest,
    highest,
    text: `Applied to ${value}, these averages give results from about ${lowest} to ${highest} mmHg: ${clause}.`,
  };
}

export function medicineExpected(row: BpMedicineRow, value: number) {
  return `about ${Math.round(value - row.drop)}`;
}

export function stackedBpEventResult(dropMmHg: number) {
  if (dropMmHg <= BPLTTC_MAX_STACKED_MMHG) {
    const percent = bplttcPercent(dropMmHg);
    return { result: `about ${percent}%` as const, percent, estimated: true as const };
  }

  return { result: BPLTTC_NOT_ESTIMATED, percent: null, estimated: false as const };
}

export function bpLongerMatters(value: number) {
  if (value < 120) {
    return {
      goal: null,
      drop: 0,
      percent: 0,
      word: null,
      personal: ` At ${value}, the top number is already under 120, the level the guideline encourages when it can be reached safely.`,
    };
  }

  const goal = value >= 130 ? 130 : 120;
  const drop = sbpDropToGoal(value, goal);
  const stacked = stackedBpEventResult(drop);
  const word = stacked.percent != null ? fractionWord(stacked.percent) : null;
  const personal =
    stacked.estimated && word
      ? ` Going from ${value} to under ${goal} is about ${drop} mmHg, which in those trials corresponded to roughly ${word} fewer events.`
      : ` Those trials report about 10% fewer events per 5 mmHg. Going from ${value} to under ${goal} is about ${drop} mmHg, which is larger than two trial steps, so a personal percent is not estimated here.`;

  return { goal, drop, percent: stacked.percent, word, personal };
}

export function bpNearbyValues(value: number) {
  const found = new Set<number>();

  for (const delta of [1, 5, 10]) {
    for (const next of [value - delta, value + delta]) {
      if (isBpValue(next)) {
        found.add(next);
      }
    }
  }

  return [...found].sort((a, b) => a - b);
}

export function bpChallengesFor(value: number) {
  const high = usesHighEffects(value);
  const gap = Math.max(0, value - (high ? 129 : 119));

  return [...BP_CHALLENGES].sort((a, b) => {
    const aDrop = high ? a.dropHigh : a.dropNormal;
    const bDrop = high ? b.dropHigh : b.dropNormal;
    const aClose = gap ? Math.min(aDrop, gap) : aDrop;
    const bClose = gap ? Math.min(bDrop, gap) : bDrop;
    return bClose - aClose || bDrop - aDrop;
  });
}

export type BpCopy = {
  meaning: string;
  questions: string[];
  urgentLead: string | null;
  lowNote: boolean;
};

export function bpBandCopy(value: number): BpCopy {
  if (value < 100) {
    return {
      meaning: `At ${value}, the top number is in the normal range of the ${GUIDELINE_SHORT}, which defines normal blood pressure as under 120/80. Readings at or near 90/60 are also where low blood pressure starts, according to the National Heart, Lung, and Blood Institute, which matters most if it comes with dizziness or fainting.`,
      questions: [
        "Is this reading normal for me, or could it be low?",
        "Could any of my medicines be lowering it?",
        "Which symptoms, such as dizziness or fainting, should I report?",
      ],
      urgentLead: null,
      lowNote: true,
    };
  }

  if (value < 120) {
    return {
      meaning: `At ${value}, the top number is under 120, which the ${GUIDELINE_SHORT} calls normal when the bottom number is under 80. In the Blood Pressure Lowering Treatment Trialists' analysis, lower systolic pressure went with fewer heart attacks and strokes even in people who started in this range.`,
      questions: [
        "How often should I recheck my blood pressure?",
        "Should I check at home as well as in the office?",
        "Is my bottom number in range too?",
      ],
      urgentLead: null,
      lowNote: false,
    };
  }

  if (value < 130) {
    return {
      meaning: `At ${value}, the top number is in the range the ${GUIDELINE_SHORT} calls elevated blood pressure (120–129 with a bottom number under 80). For elevated blood pressure, the guideline recommends lifestyle changes rather than medicine. The tables below show what published trials report for a gap of ${value - 119} mmHg to under 120.`,
      questions: [
        "Should I confirm this with home readings?",
        "Which lifestyle change would help me most?",
        "When should we recheck?",
      ],
      urgentLead: null,
      lowNote: false,
    };
  }

  if (value < 140) {
    return {
      meaning: `At ${value}, the top number is stage 1 hypertension in the ${GUIDELINE_SHORT}. The guideline recommends blood pressure medicine at this level for people with heart disease, diabetes, chronic kidney disease, or a 10-year risk of 7.5% or more on the PREVENT calculator. For others, it recommends 3 to 6 months of lifestyle changes, then medicine if blood pressure stays at 130/80 or higher.`,
      questions: [
        "What is my 10-year risk on the PREVENT calculator?",
        "Should I confirm this with home readings?",
        "If I try lifestyle changes first, when should we recheck, and what number would change the plan?",
      ],
      urgentLead: null,
      lowNote: false,
    };
  }

  if (value < 160) {
    return {
      meaning: `At ${value}, the top number is stage 2 hypertension in the ${GUIDELINE_SHORT}. For stage 2, the guideline recommends lifestyle changes together with blood pressure medicine, and starting with two medicines from different classes, preferably combined in one pill.`,
      questions: [
        "Do home readings confirm this?",
        "Which medicine or combination fits me, and what goal should I aim for?",
        "How soon should we recheck after a change?",
      ],
      urgentLead: null,
      lowNote: false,
    };
  }

  if (value <= 180) {
    return {
      meaning: `At ${value}, the top number is stage 2 hypertension in the ${GUIDELINE_SHORT}, which recommends lifestyle changes together with blood pressure medicine, starting with two medicines from different classes, preferably combined in one pill. The average drops reported in lifestyle trials would not bring ${value} under 130 on their own.`,
      questions: [
        "Could something be raising my blood pressure, such as sleep apnea, another medicine or a hormone problem?",
        "Should we check my kidneys and heart?",
        "How soon should we recheck after a change?",
      ],
      urgentLead: null,
      lowNote: false,
    };
  }

  return {
    meaning: `At ${value}, the top number is above 180, which the ${GUIDELINE_SHORT} calls severe hypertension. The guideline separates severe hypertension without new organ damage, managed by adjusting treatment by mouth, from a hypertensive emergency with new organ damage, which needs hospital care.`,
    questions: [
      "What should I do if I see a reading like this again?",
      "Which symptoms mean I should call 911?",
      "How soon should we review my treatment?",
    ],
    urgentLead: `A top number of ${value} mmHg is above 180, the level at which the American Heart Association advises retesting and checking for the symptoms below.`,
    lowNote: false,
  };
}

const BAND_SAMPLE_SBP: Record<BpBandId, number> = {
  normal: 110,
  elevated: 125,
  "stage-1": 135,
  "stage-2": 150,
  severe: 190,
};

/** Meaning and questions for a real systolic/diastolic pair, including when the bottom number raises the category. */
export function bpCopyForReading(sbp: number, dbp: number): BpCopy {
  const sysCopy = bpBandCopy(sbp);
  const hub = bpHubForReading(sbp, dbp);
  const raised = diastolicRaisesCategory(sbp, dbp);
  let meaning = sysCopy.meaning;
  let questions = sysCopy.questions;
  let urgentLead = sysCopy.urgentLead;

  if (raised && hub) {
    const sysHub = bpHubForValue(sbp);
    meaning = `Your bottom number of ${dbp} mmHg puts this reading in ${hub.name.toLowerCase()}. The top number of ${sbp} would be ${sysHub ? sysHub.name.toLowerCase() : "in a lower category"} on its own. ${sysCopy.meaning}`;
    questions = bpBandCopy(BAND_SAMPLE_SBP[hub.bandId]).questions;
  }

  if (!urgentLead && dbp > 120) {
    urgentLead = `A bottom number of ${dbp} mmHg is above 120, the level at which the American Heart Association advises retesting and checking for the symptoms below.`;
  }

  return { meaning, questions, urgentLead, lowNote: sysCopy.lowNote };
}

export function bpPageTitle(value: number) {
  const reading = readingText(value);
  const variants = [
    `BP ${reading} (Systolic ${value} mmHg): What It Means and What Lowers It | Collective Proof`,
    `Blood Pressure ${reading}: Guideline Goals and What Typically Lowers It | Collective Proof`,
    `What a Blood Pressure of ${reading} Means (Top Number ${value}) | Collective Proof`,
  ];
  return variants[value % 3] ?? variants[0];
}

export function bpPageDescription(value: number) {
  const hub = bpHubForValue(value);
  const band = hub ? hub.name.toLowerCase() : "outside the usual ranges";
  return `A blood pressure of ${readingText(value)} is ${band} by its top number. See how a systolic of ${value} compares with other adults, the guideline goals, and what lifestyle changes and medicines typically do from ${value}.`;
}

export function bpStaticParams() {
  return [
    ...BP_HUBS.map((hub) => ({ value: hub.slug })),
    ...bpValues().map((value) => ({ value: String(value) })),
  ];
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
