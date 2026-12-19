import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
  LPA_NMOL_PER_MG,
} from "./shared.ts";
import type { MarkerSpec } from "./types.ts";

export const LPA_SPEC: MarkerSpec = {
  id: "lpa",
  path: "/lpa",
  shortName: "Lp(a)",
  fullName: "Lipoprotein(a)",
  noun: "Lp(a)",
  jsonLdAbout: "Lipoprotein(a)",
  description:
    "See what an Lp(a) number means, the 2026 guideline thresholds, and why lifestyle barely moves it. Enter your Lp(a) to personalize the page.",
  titleGeneric: "Lp(a): what it means and what can lower it",
  titleVerb: "what it means and what can lower it",
  units: [
    { id: "nmol_l", label: "nmol/L", min: 5, max: 750 },
    { id: "mg_dl", label: "mg/dL", min: 2, max: 300 },
  ],
  defaultUnit: "nmol_l",
  conversionNote:
    "Enter the unit your lab used. The 2026 guideline treats 50 mg/dL as about 125 nmol/L; that 2.5× factor is a threshold conversion, not a precise lab conversion, because isoforms differ.",
  logMetric: null,
  scaleMin: 10,
  scaleMax: 400,
  ticks: [10, 75, 125, 250, 400],
  bands: [
    { id: "optimal", tone: "optimal", from: 5, to: 75, label: "Usual", range: "under 75 nmol/L", name: "Usual" },
    {
      id: "near-optimal",
      tone: "near-optimal",
      from: 75,
      to: 125,
      label: "Intermediate",
      range: "75–124 nmol/L",
      name: "Intermediate",
    },
    { id: "high", tone: "high", from: 125, to: 250, label: "Elevated", range: "125–249 nmol/L", name: "Elevated" },
    {
      id: "very-high",
      tone: "very-high",
      from: 250,
      to: 750,
      label: "Very high",
      range: "250 nmol/L or more",
      name: "Very high",
    },
  ],
  genericMeaning: `Lipoprotein(a) is an LDL-like particle with an extra protein tail (apo(a)). The ${GUIDELINE_SHORT} recommends measuring it at least once in every adult. Levels of 125 nmol/L or 50 mg/dL and higher are risk-enhancing (about 1.4-fold higher ASCVD risk); 250 nmol/L or 100 mg/dL and higher are associated with about two-fold risk. Diet and exercise barely move it. There is not yet an approved medicine whose job is to lower Lp(a) for event reduction; the guideline says control other risks early, and add a PCSK9 monoclonal antibody when LDL is not at goal in people with heart disease and high Lp(a). Enter your number to see where you sit.`,
  meaningFor(value) {
    if (value < 75) {
      return `At ${value} nmol/L (about ${mgFromNmol(value)} mg/dL), Lp(a) is in a usual range. The ${GUIDELINE_SHORT} still wants this checked once; you do not need to keep repeating it unless the lab method changes.`;
    }

    if (value < 125) {
      return `At ${value} nmol/L (about ${mgFromNmol(value)} mg/dL), Lp(a) is intermediate — below the ${GUIDELINE_SHORT} risk-enhancing cut of 125 nmol/L or 50 mg/dL. Other risks (LDL, blood pressure, smoking, diabetes) still drive the plan.`;
    }

    if (value < 250) {
      return `At ${value} nmol/L (about ${mgFromNmol(value)} mg/dL), Lp(a) is elevated by the ${GUIDELINE_SHORT} (≥125 nmol/L or ≥50 mg/dL), a risk-enhancing factor with about 1.4-fold higher ASCVD risk. That guideline recommends early, tight control of other risks and more intensive LDL-lowering. If you already have heart disease and LDL is not at goal on a statin, a PCSK9 monoclonal antibody with proven event benefit is recommended; those drugs also lower Lp(a) about 15–30%, though they are not approved solely for that.`;
    }

    return `At ${value} nmol/L (about ${mgFromNmol(value)} mg/dL), Lp(a) is in the very high band the ${GUIDELINE_SHORT} links with about two-fold or higher ASCVD risk (≥250 nmol/L or ≥100 mg/dL). Control of LDL, blood pressure and other risks is urgent. Family members are worth checking because Lp(a) is inherited. Lp(a)-specific RNA therapies are in outcome trials and are not yet an approved event-prevention treatment.`;
  },
  genericQuestions: [
    "Was my result in nmol/L or mg/dL?",
    "Should relatives be checked?",
    "Does this change my LDL goal?",
  ],
  questionsFor(value) {
    if (value < 125) {
      return [
        "Do I ever need to repeat this test?",
        "Are LDL, ApoB and blood pressure where they should be?",
        "Should my children be checked as adults?",
      ];
    }

    return [
      "Does this mean I need a lower LDL goal?",
      "Would a PCSK9 inhibitor help me if LDL is not at goal?",
      "Should my siblings and children have Lp(a) measured?",
    ];
  },
  goalsTitle: "What should your Lp(a) be?",
  goalsLede: `The ${GUIDELINE_SHORT} recommends measuring Lp(a) at least once in every adult. Levels of 125 nmol/L or 50 mg/dL and higher are risk-enhancing; 250 nmol/L or 100 mg/dL and higher are associated with about two-fold risk.`,
  goalColumn: "Lp(a)",
  resultColumn: "What the 2026 ACC/AHA guideline says",
  goals: [
    {
      goal: "Under 125 nmol/L (about 50 mg/dL)",
      who: "Below the risk-enhancing threshold. About 1.4-fold higher ASCVD risk at or above this level.",
    },
    {
      goal: "Under 250 nmol/L (about 100 mg/dL)",
      who: "Below the very-high band linked with about two-fold or higher risk.",
    },
    {
      goal: "Measured once in adulthood",
      who: "Recommended in all adults for risk assessment. Repeat only if the lab method changes or a specialist asks.",
    },
  ],
  goalResult(goal, value) {
    if (value == null) {
      return "—";
    }

    if (goal.goal.startsWith("Under 125")) {
      return value < 125 ? "Already there" : "At or above this threshold";
    }

    if (goal.goal.startsWith("Under 250")) {
      return value < 250 ? "Already there" : "At or above this threshold";
    }

    return "Once is enough for most people";
  },
  lifestyleTitle: () => "Do diet and exercise lower Lp(a)?",
  lifestyleLede:
    "Lp(a) is mostly genetic. Usual diet, weight and aerobic-exercise changes that move LDL and triglycerides have little effect on Lp(a). The 2026 guideline therefore treats high Lp(a) by tightening other risks, not by an Lp(a) diet.",
  lifestyleRows: [
    {
      change: "Usual heart-healthy eating",
      trialDrop: "little to no change in Lp(a)",
      expected: () => "Little change",
      needsValue: false,
    },
    {
      change: "Weight loss and aerobic activity",
      trialDrop: "little to no change in Lp(a)",
      expected: () => "Little change",
      needsValue: false,
    },
    {
      change: "Stopping smoking, treating blood pressure and LDL",
      trialDrop: "does not lower Lp(a); does lower overall risk",
      expected: () => "Risk down, Lp(a) the same",
      needsValue: false,
    },
  ],
  lifestyleSummary() {
    return "Lifestyle is still the right move for LDL, blood pressure and diabetes. It is not a reliable way to bring Lp(a) down.";
  },
  medicineTitle: "Medicines, in perspective",
  medicineLede: `No medicine is yet approved solely to lower Lp(a) for fewer heart attacks. The ${GUIDELINE_SHORT} recommends a PCSK9 monoclonal antibody with proven cardiovascular benefit when someone with heart disease and high Lp(a) has not reached LDL and non-HDL goals on a statin. Those antibodies lower Lp(a) about 15–30% as a side effect. Niacin lowers Lp(a) but did not cut events. RNA therapies aimed at Lp(a) are in outcome trials.`,
  medicineNote:
    "PCSK9 monoclonal antibodies are not FDA-approved for Lp(a) lowering. Percentages are typical trial reductions in Lp(a) mass or molar concentration.",
  medicineRows: [
    {
      change: "PCSK9 monoclonal antibody (FOURIER, ODYSSEY post hoc)",
      trialDrop: "about 15–30% lower Lp(a); event benefit is from LDL/ApoB lowering",
      expected: (v) => `${Math.round(v * 0.7)}–${Math.round(v * 0.85)} nmol/L`,
    },
    {
      change: "Niacin",
      trialDrop: "about 20–30% lower Lp(a); no event benefit in AIM-HIGH / HPS2-THRIVE",
      expected: (v) => `${Math.round(v * 0.7)}–${Math.round(v * 0.8)} nmol/L`,
    },
    {
      change: "Lp(a)-specific RNA therapies (pelacarsen, olpasiran, lepodisiran)",
      trialDrop: "large Lp(a) drops in phase 2/3; outcome trials ongoing",
      expected: () => "Not an approved event treatment yet",
      needsValue: false,
    },
  ],
  longerTitle: "Why other risks matter more than an Lp(a) diet",
  longerGeneric: `Lp(a) is set early in life. The ${GUIDELINE_SHORT} says that in everyone with Lp(a) of 125 nmol/L or 50 mg/dL or higher, optimal early control of modifiable risks is recommended. Lowering LDL is the practical lever today, including a PCSK9 antibody when goals are missed in people with heart disease.`,
  longerFor(value) {
    if (value < 125) {
      return `At ${value} nmol/L you are below the risk-enhancing cut. Keep LDL, blood pressure and not-smoking in good shape; you do not need an Lp(a)-specific medicine.`;
    }

    return `At ${value} nmol/L, the ${GUIDELINE_SHORT} wants other risks controlled early and LDL lowered more intensively. That is the proven path until Lp(a)-specific drugs finish outcome trials.`;
  },
  calloutTitle: "Lp(a) runs in families",
  calloutAlways: true,
  calloutShowWhen: (value) => value >= 125,
  calloutLead: (value) =>
    value != null && value >= 125
      ? `${value} nmol/L is at or above the ${GUIDELINE_SHORT} risk-enhancing level. First-degree relatives are worth checking.`
      : null,
  calloutBody: [
    "The 2026 ACC/AHA guideline recommends measuring Lp(a) once in every adult. It is inherited, so a high result is a reason to mention testing to siblings and adult children.",
    "A high Lp(a) is not an emergency the way triglycerides of 1000 are. It is a long-term risk marker that should change how hard you work on LDL, blood pressure and smoking.",
  ],
  limitsTitle: "What one number cannot tell you",
  limits: [
    {
      title: "Units are not interchangeable",
      text: "nmol/L counts particles; mg/dL weighs them. The guideline’s 50 mg/dL ≈ 125 nmol/L is a threshold pair, not a lab conversion factor you should use on every result.",
      art: "calculated",
    },
    {
      title: "One test is usually enough",
      text: "Lp(a) is stable from early adulthood. Repeat if the method changes, after menopause, or if a lipid specialist asks.",
      art: "snapshot",
    },
    {
      title: "It is not LDL",
      text: "Statins can slightly raise Lp(a) even as they cut events. Do not stop a statin because Lp(a) ticked up.",
      art: "lipoprotein",
    },
    {
      title: "It cannot show plaque",
      text: "A calcium scan still answers a different question. High Lp(a) plus a high calcium score is a stronger push to treat LDL intensively.",
      art: "plaque",
    },
  ],
  challenges: [
    { slug: "psyllium-10g-a-day", name: "Psyllium Husk Challenge", trials: "LDL, not Lp(a)" },
    { slug: "try-the-portfolio-diet", name: "Try the Portfolio Diet", trials: "LDL, not Lp(a)" },
    { slug: "obtain-150-minutes-exercise-per-week", name: "150 Minutes of Exercise", trials: "overall risk" },
    { slug: "olive-oil-for-butter", name: "Swap Butter for Olive Oil", trials: "LDL, not Lp(a)" },
  ],
  compareMean: 40,
  compareSd: 45,
  compareMin: 5,
  compareMax: 400,
  compareLabels: [125, 250],
  compareUnmarked:
    "Lp(a) is strongly right-skewed: most adults sit well below 125 nmol/L, with a long tail of inherited high values. Enter your number to see where you sit.",
  compareSourceLabel: "EAS 2022 Lp(a) consensus and NHANES-style US distributions (DRAFT percentile sketch)",
  compareSourceUrl: "https://doi.org/10.1093/eurheartj/ehac165",
  percentilePoints: [
    { value: 20, percent: 30 },
    { value: 50, percent: 55 },
    { value: 75, percent: 70 },
    { value: 125, percent: 80 },
    { value: 250, percent: 90 },
    { value: 400, percent: 97 },
  ],
  compareHigherIs: "risk",
  secondary(value, unitId) {
    if (unitId === "mg_dl") {
      return `about ${Math.round(value * LPA_NMOL_PER_MG)} nmol/L (threshold conversion)`;
    }

    return `about ${mgFromNmol(value)} mg/dL (threshold conversion)`;
  },
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Kronenberg et al., EAS Lp(a) consensus, Eur Heart J 2022", url: "https://doi.org/10.1093/eurheartj/ehac165" },
    { label: "O'Donoghue et al., FOURIER Lp(a) analysis, Circulation 2019", url: "https://doi.org/10.1161/CIRCULATIONAHA.118.037177" },
    { label: "Bittner et al., ODYSSEY OUTCOMES Lp(a), JAMA Cardiol 2020", url: "https://doi.org/10.1001/jamacardio.2019.5765" },
    { label: "AIM-HIGH Investigators, NEJM 2011 (niacin)", url: "https://doi.org/10.1056/NEJMoa1107579" },
    { label: "Tsimikas et al., pelacarsen phase 2, NEJM 2020", url: "https://doi.org/10.1056/NEJMoa1905238" },
    { label: "O'Donoghue et al., olpasiran, NEJM 2022", url: "https://doi.org/10.1056/NEJMoa2211026" },
    { label: "Nissen et al., lepodisiran, NEJM 2023", url: "https://doi.org/10.1056/NEJMoa2302392" },
  ],
};

function mgFromNmol(nmol: number) {
  return Math.round(nmol / LPA_NMOL_PER_MG);
}

export function lpaToCanonicalNmol(value: number, unitId: string) {
  return unitId === "mg_dl" ? Math.round(value * LPA_NMOL_PER_MG) : value;
}
