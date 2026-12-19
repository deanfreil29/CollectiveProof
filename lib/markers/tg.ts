import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
  TG_MG_PER_MMOL,
  mmolTriglycerides,
  rangeText,
} from "./shared.ts";
import type { MarkerSpec } from "./types.ts";

export const TG_SPEC: MarkerSpec = {
  id: "tg",
  path: "/tg",
  shortName: "TG",
  fullName: "Triglycerides",
  noun: "triglycerides",
  jsonLdAbout: "Hypertriglyceridemia",
  description:
    "See what a triglyceride number means, the 2026 guideline thresholds, pancreatitis risk, and what typically lowers it. Enter your triglycerides to personalize the page.",
  titleGeneric: "Triglycerides: what they mean and what can lower them",
  titleVerb: "what they mean and what can lower them",
  units: [{ id: "mg_dl", label: "mg/dL", min: 40, max: 2000 }],
  defaultUnit: "mg_dl",
  conversionNote: `Whole-number triglycerides from 40 to 2000 mg/dL. If your lab used mmol/L, multiply by ${TG_MG_PER_MMOL}.`,
  logMetric: "triglycerides",
  scaleMin: 50,
  scaleMax: 1100,
  ticks: [50, 150, 500, 1000],
  bands: [
    { id: "optimal", tone: "optimal", from: 50, to: 150, label: "Normal", range: "under 150", name: "Normal" },
    {
      id: "borderline-high",
      tone: "borderline-high",
      from: 150,
      to: 500,
      label: "Elevated",
      range: "150–499",
      name: "Elevated",
    },
    { id: "high", tone: "high", from: 500, to: 1000, label: "Severe", range: "500–999", name: "Severe" },
    {
      id: "very-high",
      tone: "very-high",
      from: 1000,
      to: 1100,
      label: "Very severe",
      range: "1000 or more",
      name: "Very severe",
    },
  ],
  genericMeaning: `Triglycerides are fat in the blood. The ${GUIDELINE_SHORT} treats under 150 mg/dL as the usual range, 150–499 as persistently elevated (an ASCVD-risk issue, with a statin as first-line medicine when risk is high), 500 or more as severe enough to raise pancreatitis risk, and 1000 or more as very severe, including rare familial chylomicronemia. Enter your number to see where you sit and what typically lowers it.`,
  meaningFor(value) {
    if (value < 150) {
      return `At ${value} mg/dL, triglycerides are under 150, the level the ${GUIDELINE_SHORT} uses as the usual range. Keep the habits that got you here, and still check LDL, non-HDL and, once, lipoprotein(a).`;
    }

    if (value < 500) {
      return `At ${value} mg/dL, triglycerides are persistently elevated in the ${GUIDELINE_SHORT} (150–499). For adults 40–75 without heart disease or diabetes, that guideline recommends a 10-year PREVENT risk estimate to guide diet, activity, and whether to start a statin. If you already have heart or artery disease and LDL is still 55 or higher on a statin, the guideline recommends intensifying LDL-lowering rather than adding a fibrate for event reduction. Icosapent ethyl is the triglyceride-lowering medicine with proven event benefit on a statin when triglycerides stay 150–499.`;
    }

    if (value < 1000) {
      return `At ${value} mg/dL, triglycerides are severe. The ${GUIDELINE_SHORT} flags 500 or higher, and especially 1000 or higher, for pancreatitis risk. A statin remains first-line for heart-risk reduction. A fibrate or prescription omega-3 is reasonable as an add-on to lower triglycerides and cut pancreatitis risk, along with a very-low-fat eating pattern and checking secondary causes (alcohol, sugars, uncontrolled diabetes, medicines).`;
    }

    return `At ${value} mg/dL, triglycerides are very severe. The ${GUIDELINE_SHORT} recommends seeing a clinician promptly: pancreatitis risk is high, a very-low-fat diet is used, and in familial chylomicronemia syndrome olezarsen is recommended as an adjunct to diet. Statins, fibrates and omega-3s are only weakly effective in that rare condition.`;
  },
  genericQuestions: [
    "Was this test fasting, and should we repeat it?",
    "Is my goal under 150, or is pancreatitis the nearer worry?",
    "Would a statin, icosapent ethyl, or a fibrate fit me?",
  ],
  questionsFor(value) {
    if (value < 150) {
      return [
        "How often should we recheck triglycerides?",
        "Are LDL, ApoB and lipoprotein(a) in a good place too?",
        "Which habits are most worth keeping?",
      ];
    }

    if (value < 500) {
      return [
        "What is my 10-year PREVENT risk?",
        "Should I start or intensify a statin before a fibrate?",
        "Would icosapent ethyl lower my event risk, not only my triglycerides?",
      ];
    }

    return [
      "Could this inflame my pancreas, and what should I do this week?",
      "Should we look for a genetic cause or familial chylomicronemia?",
      "Which medicine and what fat limit fit this number?",
    ];
  },
  goalsTitle: "What should your triglycerides be?",
  goalsLede: `The ${GUIDELINE_SHORT} treats under 150 mg/dL as the usual range. Persistently 150–499 is used for ASCVD-risk decisions, and 500 or more raises pancreatitis risk.`,
  goalColumn: "Triglycerides (mg/dL)",
  resultColumn: "What the 2026 ACC/AHA guideline says",
  goals: [
    {
      goal: "Under 150",
      who: "Usual range. Persistently 150–499 is the elevated band used for ASCVD-risk decisions.",
    },
    {
      goal: "150–499, on a statin",
      who: "Adults with heart or artery disease, or diabetes plus risk, may be candidates for icosapent ethyl if triglycerides stay in this range with LDL already treated.",
    },
    {
      goal: "Under 500",
      who: "Severe hypertriglyceridemia starts at 500; the nearer goal is lowering pancreatitis risk with diet plus a fibrate or prescription omega-3.",
    },
  ],
  goalResult(goal, value) {
    if (value == null) {
      return "—";
    }

    if (goal.goal === "Under 150") {
      return value < 150 ? "Already there" : "Above this range";
    }

    if (goal.goal === "150–499, on a statin") {
      return value >= 150 && value < 500 ? "This is your band" : "Not this band";
    }

    return value < 500 ? "Already under 500" : "Above 500";
  },
  lifestyleTitle: (value) =>
    value != null
      ? `How much could triglycerides of ${value} mg/dL drop with lifestyle changes?`
      : "How much could triglycerides drop with lifestyle changes?",
  lifestyleLede:
    "Averages from trials and reviews. Individual results vary, and stacked changes add up to less than the sum. Weight, alcohol and sugars usually move triglycerides more than they move LDL.",
  lifestyleRows: [
    {
      change: "Lose about 5–10% of body weight",
      trialDrop: "about 20%",
      expected: (v) => `about ${Math.round(v * 0.8)}`,
    },
    {
      change: "Cut sugar-sweetened drinks",
      trialDrop: "about 10–30% when intake was high",
      expected: (v) => rangeText(v * 0.7, v * 0.9),
    },
    {
      change: "An alcohol break",
      trialDrop: "often 10–30% in people who drink regularly",
      expected: (v) => rangeText(v * 0.7, v * 0.9),
    },
    {
      change: "150 minutes a week of aerobic activity",
      trialDrop: "about 4–12 mg/dL, more when starting high",
      expected: (v) => rangeText(v - 12, v - 4),
    },
  ],
  lifestyleSummary(value) {
    if (value < 150) {
      return `Applied to ${value}, these averages mostly stay under 150.`;
    }

    if (value < 500) {
      return `Applied to ${value}, a 20% drop from weight loss would be about ${Math.round(value * 0.8)} mg/dL.`;
    }

    return `Applied to ${value}, lifestyle helps but this range usually needs a clinician-directed plan for pancreatitis risk as well.`;
  },
  medicineTitle: "Medicines, in perspective",
  medicineLede: `The ${GUIDELINE_SHORT} keeps a statin as first-line when the aim is fewer heart attacks and strokes. Fibrates and niacin lower triglycerides but did not cut events when added to a statin. Icosapent ethyl did. Olezarsen is for familial chylomicronemia with triglycerides of 1000 or more. Any medicine decision belongs with your clinician.`,
  medicineNote:
    "Triglyceride drops are typical trial averages. Event results are from cardiovascular outcome trials on top of a statin, except gemfibrozil monotherapy trials from before routine statin use. Gemfibrozil should not be combined with a statin.",
  medicineRows: [
    {
      change: "Statin",
      trialDrop: "10–30% lower triglycerides, plus proven event reduction",
      expected: (v) => rangeText(v * 0.7, v * 0.9),
    },
    {
      change: "Icosapent ethyl 4 g a day (REDUCE-IT)",
      trialDrop: "about 19% lower triglycerides; 25% fewer events vs mineral-oil placebo",
      expected: (v) => `about ${Math.round(v * 0.81)}`,
    },
    {
      change: "Fenofibrate (PROMINENT, FIELD, ACCORD)",
      trialDrop: "about 30–50% lower triglycerides; no event reduction on a statin",
      expected: (v) => rangeText(v * 0.5, v * 0.7),
    },
    {
      change: "Prescription omega-3 (DHA+EPA, STRENGTH)",
      trialDrop: "lowers triglycerides; no event reduction vs corn-oil placebo",
      expected: (v) => rangeText(v * 0.7, v * 0.85),
    },
    {
      change: "Olezarsen (Balance, FCS)",
      trialDrop: "large triglyceride drop in familial chylomicronemia",
      expected: (v) => (v >= 1000 ? "For FCS at 1000 or higher, with a clinician" : "Not the usual option at this level"),
    },
  ],
  longerTitle: "Why the number is not the only target",
  longerGeneric: `In REDUCE-IT, icosapent ethyl cut major cardiovascular events by about 25% in people with triglycerides 150–499 mg/dL on a statin, even though triglycerides fell only about 19%. The ${GUIDELINE_SHORT} therefore treats a statin, and icosapent ethyl in selected people, as event drugs — and fibrates as triglyceride-lowering drugs for pancreatitis, not as event drugs on a statin.`,
  longerFor(value) {
    if (value < 150) {
      return `At ${value} mg/dL you are already under 150. Heart risk then depends more on LDL, ApoB, blood pressure and lipoprotein(a) than on squeezing triglycerides further.`;
    }

    if (value < 500) {
      return `Going from ${value} toward 150 is worthwhile, but the ${GUIDELINE_SHORT} still puts a statin first for event reduction. Icosapent ethyl is the add-on with event data in this triglyceride range.`;
    }

    return `At ${value} mg/dL the nearer harm is pancreatitis. Lowering the number with diet and triglyceride-specific medicine matters even before the last milligrams of heart-risk reduction.`;
  },
  calloutTitle: "When are high triglycerides urgent?",
  calloutAlways: true,
  calloutShowWhen: (value) => value >= 500,
  calloutLead: (value) =>
    value != null && value >= 500
      ? `${value} mg/dL is in the range where the ${GUIDELINE_SHORT} warns about pancreatitis, especially at 1000 or higher.`
      : null,
  calloutBody: [
    "The 2026 ACC/AHA guideline says pancreatitis risk rises at 500 mg/dL and is especially high at 1000 or more. Collective Proof's own product rule is to see a doctor soon at 500 or higher.",
    "Severe abdominal pain, vomiting, or pain that goes to the back needs emergency care, not this page.",
  ],
  calloutList: ["Severe abdominal pain", "Repeated vomiting", "Pain going through to the back", "Fever with a swollen, tender belly"],
  limitsTitle: "What one number cannot tell you",
  limits: [
    {
      title: "It moves day to day",
      text: "A meal, alcohol the night before, or a poorly controlled glucose day can swing triglycerides more than LDL. The guideline talks about persistent elevation, not a single spike.",
      art: "snapshot",
    },
    {
      title: "Fasting still helps at the high end",
      text: "Nonfasting triglycerides are usable for risk. When the number is high enough to consider pancreatitis treatment, a fasting repeat is the usual next step.",
      art: "calculated",
    },
    {
      title: "It is not the particle count",
      text: "Heart risk in this range tracks remnant particles and ApoB. That is why the guideline intensifies LDL-lowering rather than adding a fibrate for events.",
      art: "lipoprotein",
    },
    {
      title: "It cannot show the pancreas",
      text: "Only symptoms, exam and labs such as lipase show pancreatitis. A high triglyceride number is a warning, not a diagnosis.",
      art: "plaque",
    },
  ],
  challenges: [
    { slug: "lose-5-to-10-percent", name: "Lose 5–10% Weight", trials: "about 20%" },
    { slug: "avoid-sugar-sweetened-drinks", name: "Skip Sugary Drinks", trials: "about 10–30%" },
    { slug: "obtain-150-minutes-exercise-per-week", name: "150 Minutes of Exercise", trials: "about 4–12 mg/dL" },
    { slug: "take-an-alcohol-break", name: "Take an Alcohol Break", trials: "often 10–30%" },
  ],
  compareMean: 100,
  compareSd: 55,
  compareMin: 40,
  compareMax: 400,
  compareLabels: [150, 500],
  compareUnmarked: "US adult triglycerides cluster around 100 mg/dL and have a long right tail. Enter your number to see where you sit.",
  compareSourceLabel: "NHANES / CDC lipid tables (DRAFT percentile sketch)",
  compareSourceUrl: "https://www.cdc.gov/nchs/products/databriefs/db334.htm",
  percentilePoints: [
    { value: 70, percent: 25 },
    { value: 100, percent: 50 },
    { value: 150, percent: 75 },
    { value: 200, percent: 85 },
    { value: 500, percent: 97 },
    { value: 1000, percent: 99 },
  ],
  compareHigherIs: "risk",
  secondary: (value) => `${mmolTriglycerides(value)} mmol/L`,
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Bhatt et al., REDUCE-IT, NEJM 2019 (icosapent ethyl)", url: "https://doi.org/10.1056/NEJMoa1812792" },
    { label: "Nicholls et al., STRENGTH, JAMA 2020 (omega-3 carboxylic acids)", url: "https://doi.org/10.1001/jama.2020.22258" },
    { label: "Das Pradhan et al., PROMINENT, NEJM 2022 (pemafibrate)", url: "https://doi.org/10.1056/NEJMoa2210645" },
    { label: "Keech et al., FIELD, Lancet 2005 (fenofibrate)", url: "https://doi.org/10.1016/S0140-6736(05)67667-2" },
    { label: "ACCORD Study Group, NEJM 2010 (fenofibrate plus statin)", url: "https://doi.org/10.1056/NEJMoa1001282" },
    { label: "Stroes et al., Balance, NEJM 2024 (olezarsen in FCS)", url: "https://doi.org/10.1056/NEJMoa2400284" },
    { label: "Nordestgaard, Lancet 2014 (triglycerides and cardiovascular disease)", url: "https://doi.org/10.1016/S0140-6736(13)61977-1" },
    { label: "Malik and Hu, JACC 2015 (sugar-sweetened beverages)", url: "https://doi.org/10.1016/j.jacc.2015.08.025" },
    { label: "CDC NCHS Data Brief 334 (US adult lipids, NHANES)", url: "https://www.cdc.gov/nchs/products/databriefs/db334.htm" },
  ],
};
