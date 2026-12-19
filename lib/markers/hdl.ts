import {
  CHOLESTEROL_MG_PER_MMOL,
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
  mmolCholesterol,
  rangeText,
} from "./shared.ts";
import type { MarkerSpec } from "./types.ts";

export const HDL_SPEC: MarkerSpec = {
  id: "hdl",
  path: "/hdl",
  shortName: "HDL",
  fullName: "HDL cholesterol",
  noun: "HDL",
  jsonLdAbout: "HDL cholesterol",
  description:
    "See what an HDL number means, why the 2026 guideline does not treat it as a drug target, and which habits move it. Enter your HDL to personalize the page.",
  titleGeneric: "HDL: what it means and what can change it",
  titleVerb: "what it means and what can change it",
  units: [{ id: "mg_dl", label: "mg/dL", min: 15, max: 120 }],
  defaultUnit: "mg_dl",
  conversionNote: `Whole-number HDL from 15 to 120 mg/dL. If your lab used mmol/L, multiply by ${CHOLESTEROL_MG_PER_MMOL}.`,
  logMetric: "hdl",
  scaleMin: 20,
  scaleMax: 90,
  ticks: [20, 40, 60, 90],
  bands: [
    { id: "very-high", tone: "very-high", from: 15, to: 40, label: "Low", range: "under 40", name: "Low" },
    {
      id: "borderline-high",
      tone: "borderline-high",
      from: 40,
      to: 60,
      label: "Average",
      range: "40–59",
      name: "Average",
    },
    { id: "optimal", tone: "optimal", from: 60, to: 120, label: "Higher", range: "60 or more", name: "Higher" },
  ],
  genericMeaning: `HDL is the cholesterol carried on high-density particles. A higher HDL tracks with lower heart risk in observation, but raising it with niacin or CETP inhibitors did not prevent heart attacks. The ${GUIDELINE_SHORT} restored LDL and non-HDL treatment goals and does not set an HDL drug target. Under 40 mg/dL is still a useful risk marker, especially in men; 60 or higher was a “negative risk factor” in older ATP III tables. Enter your number to see where you sit.`,
  meaningFor(value) {
    if (value < 40) {
      return `At ${value} mg/dL, HDL is in the low band used for decades as a risk marker (under 40). The ${GUIDELINE_SHORT} does not recommend a medicine just to raise HDL. Heart-risk treatment still runs through LDL, non-HDL, ApoB, blood pressure, diabetes, smoking and lipoprotein(a). Exercise, not smoking, and a healthier weight can nudge HDL up a few points.`;
    }

    if (value < 60) {
      return `At ${value} mg/dL, HDL is in the middle of the US adult range. The ${GUIDELINE_SHORT} does not treat this as a number to drug upward. If LDL or non-HDL is off goal, those are the targets.`;
    }

    return `At ${value} mg/dL, HDL is in the higher band (60 or more) that older ATP III tables called a negative risk factor. It is not a reason to skip LDL-lowering if LDL or ApoB is high — people with high HDL still get plaque when ApoB is up.`;
  },
  genericQuestions: [
    "Is my HDL low because I am inactive, smoking, or carrying extra weight?",
    "Should we treat LDL and ApoB rather than trying to raise HDL?",
    "Is a very high HDL ever a problem?",
  ],
  questionsFor(value) {
    if (value < 40) {
      return [
        "What is driving this low HDL?",
        "Are my LDL, non-HDL and ApoB at goal?",
        "Would more activity or quitting smoking be the HDL move that also helps events?",
      ];
    }

    if (value < 60) {
      return [
        "Do I need to do anything about HDL itself?",
        "Are LDL and ApoB the numbers to treat?",
        "Would a calcium scan change the plan?",
      ];
    }

    return [
      "Does a high HDL change my LDL goal?",
      "Could this HDL be unusually high because of a rare variant?",
      "Are ApoB and lipoprotein(a) still worth checking?",
    ];
  },
  goalsTitle: "Is there an HDL goal?",
  goalsLede: `The ${GUIDELINE_SHORT} does not set an HDL drug target. Under 40 mg/dL is still a useful risk marker; 60 or higher was a “negative risk factor” in older ATP III tables.`,
  goalColumn: "HDL (mg/dL)",
  resultColumn: "How to read it",
  goals: [
    {
      goal: "Under 40",
      who: "A risk marker, not a drug target. The 2026 guideline does not start niacin or a CETP inhibitor to raise HDL.",
    },
    {
      goal: "40–59",
      who: "Typical. Treatment decisions still follow LDL, non-HDL, ApoB and overall risk.",
    },
    {
      goal: "60 or higher",
      who: "Older ATP III tables counted this as a negative risk factor. It does not cancel a high ApoB or LDL.",
    },
  ],
  goalResult(goal, value) {
    if (value == null) {
      return "—";
    }

    if (goal.goal === "Under 40") {
      return value < 40 ? "This is your band" : "Not this band";
    }

    if (goal.goal === "40–59") {
      return value >= 40 && value < 60 ? "This is your band" : "Not this band";
    }

    return value >= 60 ? "This is your band" : "Not this band";
  },
  lifestyleTitle: (value) =>
    value != null
      ? `How much could an HDL of ${value} mg/dL change with lifestyle?`
      : "How much could HDL change with lifestyle?",
  lifestyleLede:
    "These are average rises from trials and reviews, not event reductions. The healthy habits still matter because they also move blood pressure, weight and ApoB.",
  lifestyleRows: [
    {
      change: "Regular aerobic activity",
      trialDrop: "about 2–3 mg/dL higher HDL",
      expected: (v) => rangeText(v + 2, v + 3),
    },
    {
      change: "Stopping smoking",
      trialDrop: "about 4 mg/dL higher HDL after quitting",
      expected: (v) => `about ${Math.round(v + 4)}`,
    },
    {
      change: "Losing extra weight",
      trialDrop: "small rise, larger if triglycerides also fall",
      expected: (v) => rangeText(v + 1, v + 3),
    },
  ],
  lifestyleSummary(value) {
    return `Applied to ${value}, these averages would land around ${value + 2} to ${value + 4} mg/dL. That is a nudge, not a substitute for treating ApoB.`;
  },
  medicineTitle: "Medicines that raise HDL have not cut events",
  medicineLede: `Niacin and CETP inhibitors raise HDL substantially. Large outcome trials found no fewer heart attacks or strokes when they were added to a statin, and some CETP programs were stopped early. The ${GUIDELINE_SHORT} does not recommend HDL-raising drugs.`,
  medicineNote:
    "Event results are from randomized trials on background statin therapy. HDL change is the on-treatment difference versus placebo.",
  medicineRows: [
    {
      change: "Extended-release niacin (AIM-HIGH)",
      trialDrop: "HDL up; no fewer events vs statin alone (trial stopped)",
      expected: () => "Not a treatment target",
      needsValue: false,
    },
    {
      change: "Niacin plus laropiprant (HPS2-THRIVE)",
      trialDrop: "HDL up; no event benefit, more serious adverse effects",
      expected: () => "Not a treatment target",
      needsValue: false,
    },
    {
      change: "Dalcetrapib (dal-OUTCOMES)",
      trialDrop: "HDL up ~30%; no reduction in events",
      expected: () => "Not a treatment target",
      needsValue: false,
    },
    {
      change: "Evacetrapib (ACCELERATE)",
      trialDrop: "HDL up ~130%; trial stopped for futility",
      expected: () => "Not a treatment target",
      needsValue: false,
    },
  ],
  longerTitle: "Why higher HDL in observation did not become a drug target",
  longerGeneric: `People with higher HDL have fewer events in cohort studies. Mendelian randomization and CETP-inhibitor trials then showed that genetically or pharmacologically raising HDL cholesterol does not reliably cut events, while lowering ApoB does. The ${GUIDELINE_SHORT} follows that evidence: treat atherogenic particles, not the HDL number.`,
  longerFor(value) {
    if (value < 40) {
      return `At ${value} mg/dL, low HDL is a marker that overall risk may be higher — often alongside high triglycerides or insulin resistance. Treat those, plus LDL/ApoB. Do not add niacin just to move HDL.`;
    }

    return `At ${value} mg/dL, HDL is not the lever. Event reduction still comes from lowering ApoB-containing particles, blood pressure, smoking and, when indicated, icosapent ethyl or diabetes care.`;
  },
  calloutTitle: "HDL is not a treatment target",
  calloutAlways: true,
  calloutShowWhen: () => false,
  calloutLead: () => null,
  calloutBody: [
    "The 2026 ACC/AHA guideline restored LDL and non-HDL goals. It does not set an HDL goal to treat with niacin or a CETP inhibitor.",
    "A low HDL is still worth noticing as a marker. A high HDL is not a free pass if LDL or ApoB is high.",
  ],
  limitsTitle: "What one number cannot tell you",
  limits: [
    {
      title: "It is a marker, not a cause you can drug",
      text: "Raising HDL cholesterol with niacin or CETP inhibitors failed to prevent events. Function of HDL particles is not what this lab reports.",
      art: "calculated",
    },
    {
      title: "Men and women differ",
      text: "Women on average run higher HDL than men. Under 50 mg/dL is sometimes used as “low” in women; this page uses under 40 as the shared marker from ATP III and most US tables.",
      art: "snapshot",
    },
    {
      title: "Very high HDL is not always better",
      text: "Extremely high HDL (for example over 100) can travel with rare variants and is not proven extra protection. ApoB still counts.",
      art: "lipoprotein",
    },
    {
      title: "It cannot show plaque",
      text: "Only imaging shows plaque. HDL does not replace a calcium scan when one would change the plan.",
      art: "plaque",
    },
  ],
  challenges: [
    { slug: "obtain-150-minutes-exercise-per-week", name: "150 Minutes of Exercise", trials: "about 2–3 mg/dL HDL" },
    { slug: "lose-5-to-10-percent", name: "Lose 5–10% Weight", trials: "small HDL rise" },
    { slug: "lift-twice-a-week", name: "Strength Training", trials: "fitness, not an HDL drug" },
    { slug: "attend-a-fitness-class-once-a-week", name: "A Weekly Fitness Class", trials: "habit that supports activity" },
  ],
  compareMean: 53,
  compareSd: 15,
  compareMin: 20,
  compareMax: 90,
  compareLabels: [40, 60],
  compareUnmarked: "US adult HDL is spread around the low 50s mg/dL, higher on average in women than in men. Enter your number to see where you sit.",
  compareSourceLabel: "CDC NCHS Data Brief 334, NHANES 2015–2018 (US adult HDL)",
  compareSourceUrl: "https://www.cdc.gov/nchs/products/databriefs/db334.htm",
  percentilePoints: [
    { value: 35, percent: 15 },
    { value: 40, percent: 25 },
    { value: 50, percent: 45 },
    { value: 53, percent: 50 },
    { value: 60, percent: 70 },
    { value: 75, percent: 90 },
  ],
  compareHigherIs: "marker",
  secondary: (value) => `${mmolCholesterol(value)} mmol/L`,
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "AIM-HIGH Investigators, NEJM 2011 (niacin)", url: "https://doi.org/10.1056/NEJMoa1107579" },
    { label: "HPS2-THRIVE Collaborative Group, NEJM 2014 (niacin plus laropiprant)", url: "https://doi.org/10.1056/NEJMoa1300955" },
    { label: "Schwartz et al., dal-OUTCOMES, NEJM 2012 (dalcetrapib)", url: "https://doi.org/10.1056/NEJMoa1206797" },
    { label: "Lincoff et al., ACCELERATE, NEJM 2017 (evacetrapib)", url: "https://doi.org/10.1056/NEJMoa1609581" },
    { label: "Voight et al., Lancet 2012 (Mendelian randomization of HDL)", url: "https://doi.org/10.1016/S0140-6736(12)60312-2" },
    { label: "Kodama et al., Arch Intern Med 2007 (aerobic exercise and HDL)", url: "https://doi.org/10.1001/archinte.167.10.999" },
    { label: "NCEP ATP III, 2001 (HDL under 40 / 60 or higher)", url: "https://www.nhlbi.nih.gov/files/docs/guidelines/atp3xsum.pdf" },
    { label: "CDC NCHS Data Brief 334 (US adult HDL, NHANES 2015–2018)", url: "https://www.cdc.gov/nchs/products/databriefs/db334.htm" },
  ],
};
