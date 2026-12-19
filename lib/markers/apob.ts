import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL, rangeText } from "./shared.ts";
import type { MarkerSpec } from "./types.ts";

export const APOB_SPEC: MarkerSpec = {
  id: "apob",
  path: "/apob",
  shortName: "ApoB",
  fullName: "Apolipoprotein B",
  noun: "ApoB",
  jsonLdAbout: "Apolipoprotein B",
  description:
    "See what an ApoB number means, when the 2026 guideline uses it, and what typically lowers particle number. Enter your ApoB to personalize the page.",
  titleGeneric: "ApoB: what it means and what can lower it",
  titleVerb: "what it means and what can lower it",
  units: [{ id: "mg_dl", label: "mg/dL", min: 20, max: 250 }],
  defaultUnit: "mg_dl",
  conversionNote:
    "Whole-number ApoB from 20 to 250 mg/dL. Some labs report g/L: multiply by 100 (0.90 g/L is 90 mg/dL).",
  logMetric: "apob",
  scaleMin: 40,
  scaleMax: 180,
  ticks: [40, 80, 120, 140, 180],
  bands: [
    { id: "optimal", tone: "optimal", from: 20, to: 80, label: "Lower", range: "under 80", name: "Lower" },
    {
      id: "near-optimal",
      tone: "near-optimal",
      from: 80,
      to: 120,
      label: "Average",
      range: "80–119",
      name: "Average",
    },
    { id: "high", tone: "high", from: 120, to: 140, label: "High", range: "120–139", name: "High" },
    { id: "very-high", tone: "very-high", from: 140, to: 250, label: "Very high", range: "140 or more", name: "Very high" },
  ],
  genericMeaning: `ApoB counts atherogenic particles — one ApoB on each LDL, VLDL and Lp(a) particle. The ${GUIDELINE_SHORT} does not replace LDL goals with a standalone ApoB goal for everyone. It says measuring ApoB is reasonable after LDL and non-HDL goals are met, especially with triglycerides of 150 or higher, diabetes, or LDL already under 70, because particle number can stay high when LDL looks fine. ApoB of 120 or higher is listed with LDL 160–189 as a risk-enhancing pattern, and 140 or higher sits with LDL 190 as severe hypercholesterolemia. Enter your number to see where you sit.`,
  meaningFor(value) {
    if (value < 80) {
      return `At ${value} mg/dL, ApoB is in a lower range. The ${GUIDELINE_SHORT} still wants LDL and non-HDL at goal for your risk; this number is extra reassurance that particle count is not quietly high.`;
    }

    if (value < 120) {
      return `At ${value} mg/dL, ApoB is in a typical adult range. The ${GUIDELINE_SHORT} uses ApoB after LDL and non-HDL are treated, especially if triglycerides are 150 or higher or you have diabetes. If LDL looks “at goal” and this number is the higher of the two stories, particle burden may still be up.`;
    }

    if (value < 140) {
      return `At ${value} mg/dL, ApoB is in the band the ${GUIDELINE_SHORT} lists as risk-enhancing alongside LDL 160–189 (ApoB 120 or higher). That supports a stronger LDL-lowering plan and a look at discordance with LDL.`;
    }

    return `At ${value} mg/dL, ApoB is in the severe range the ${GUIDELINE_SHORT} pairs with LDL 190 or higher (ApoB 140 or more). That guideline recommends high-intensity LDL-lowering and considering familial hypercholesterolemia. In people who already have heart disease, once LDL and non-HDL are at goal it is reasonable to check ApoB with a goal under 55.`;
  },
  genericQuestions: [
    "Is my ApoB higher than my LDL would suggest?",
    "Should we treat to LDL, non-HDL, ApoB, or all three?",
    "Has my lipoprotein(a) been checked?",
  ],
  questionsFor(value) {
    if (value < 120) {
      return [
        "Given my LDL, is this ApoB concordant?",
        "Do I still need a lower LDL goal because of overall risk?",
        "Should we check lipoprotein(a)?",
      ];
    }

    if (value < 140) {
      return [
        "Does this count as a risk-enhancing ApoB?",
        "Should we add ezetimibe or a PCSK9 inhibitor?",
        "Could this be familial hypercholesterolemia?",
      ];
    }

    return [
      "Should I be evaluated for familial hypercholesterolemia?",
      "Is my ApoB goal under 55 after LDL and non-HDL are treated?",
      "Should relatives be checked?",
    ];
  },
  goalsTitle: "What should your ApoB be?",
  goalsLede: `The ${GUIDELINE_SHORT} does not replace LDL goals with a standalone ApoB goal for everyone. ApoB of 120 or higher is listed with LDL 160–189 as a risk-enhancing pattern, and 140 or higher sits with LDL 190 as severe hypercholesterolemia.`,
  goalColumn: "ApoB (mg/dL)",
  resultColumn: "What the 2026 ACC/AHA guideline says",
  goals: [
    {
      goal: "Under 120",
      who: "Below the risk-enhancing threshold listed with LDL 160–189.",
    },
    {
      goal: "Under 140",
      who: "Below the severe-hypercholesterolemia threshold listed with LDL 190 or higher.",
    },
    {
      goal: "Under 55, after LDL and non-HDL goals",
      who: "Reasonable residual-risk check in adults with heart disease and severe hypercholesterolemia once LDL is under 55 and non-HDL is under 85.",
    },
  ],
  goalResult(goal, value) {
    if (value == null) {
      return "—";
    }

    if (goal.goal.startsWith("Under 120")) {
      return value < 120 ? "Already there" : "Above this threshold";
    }

    if (goal.goal.startsWith("Under 140")) {
      return value < 140 ? "Already there" : "Above this threshold";
    }

    return value < 55 ? "Already there" : "Not yet";
  },
  lifestyleTitle: (value) =>
    value != null
      ? `How much could an ApoB of ${value} mg/dL drop with lifestyle changes?`
      : "How much could ApoB drop with lifestyle changes?",
  lifestyleLede:
    "ApoB falls with the same pattern as LDL: fewer saturated-fat particles, more viscous fiber and plant sterols. Trial figures below are LDL-based averages used as a stand-in for particle number. Individual results vary.",
  lifestyleRows: [
    {
      change: "Psyllium, about 10 g a day",
      trialDrop: "about 13 mg/dL lower LDL in trials",
      expected: (v) => rangeText(v - 12, v - 8),
    },
    {
      change: "Plant sterols or stanols, 2 g a day",
      trialDrop: "about 8% lower LDL",
      expected: (v) => `about ${Math.round(v * 0.92)}`,
    },
    {
      change: "Portfolio diet",
      trialDrop: "about 17% lower LDL",
      expected: (v) => `about ${Math.round(v * 0.83)}`,
    },
    {
      change: "Saturated fat from 12% to 7% of calories",
      trialDrop: "about 7 mg/dL lower LDL",
      expected: (v) => `about ${Math.round(v - 6)}`,
    },
  ],
  lifestyleSummary(value) {
    return `Applied to ${value}, these LDL-linked averages would land roughly in the ${Math.round(value * 0.83)}–${Math.round(value - 6)} mg/dL band if particle number moved in step with LDL.`;
  },
  medicineTitle: "Medicines, in perspective",
  medicineLede: `Medicines that cut LDL also cut ApoB, because they reduce particle number. The ${GUIDELINE_SHORT} uses those LDL and non-HDL goals first, then ApoB to catch residual particles. Outcome trials of statins, ezetimibe, PCSK9 inhibitors and bempedoic acid lowered ApoB along with events.`,
  medicineNote:
    "Percentages are typical ApoB or LDL reductions from the named trials. PCSK9 monoclonal antibodies dropped on-treatment ApoB into the 40s in FOURIER and ODYSSEY OUTCOMES.",
  medicineRows: [
    {
      change: "Moderate-intensity statin",
      trialDrop: "about 30–40% lower ApoB",
      expected: (v) => rangeText(v * 0.6, v * 0.7),
    },
    {
      change: "High-intensity statin",
      trialDrop: "about 40–50% lower ApoB",
      expected: (v) => rangeText(v * 0.5, v * 0.6),
    },
    {
      change: "Ezetimibe added to a statin",
      trialDrop: "about a further 15–20%",
      expected: (v) => rangeText(v * 0.8, v * 0.85),
    },
    {
      change: "PCSK9 monoclonal antibody (FOURIER, ODYSSEY)",
      trialDrop: "about 40–50% lower ApoB on a statin",
      expected: (v) => rangeText(v * 0.5, v * 0.6),
    },
  ],
  longerTitle: "Why particle number can disagree with LDL",
  longerGeneric: `Each atherogenic particle carries one ApoB. When particles are cholesterol-depleted — common with high triglycerides, diabetes or CKM syndrome — LDL can look treated while ApoB stays high. The ${GUIDELINE_SHORT} calls that discordance, and uses ApoB to decide whether to intensify therapy after LDL and non-HDL goals are met.`,
  longerFor(value) {
    if (value >= 140) {
      return `At ${value} mg/dL, particle number is in the severe band. Bringing ApoB down with the same tools that lower LDL is the point; in very high-risk people the guideline even mentions an ApoB under 55 after LDL and non-HDL are treated.`;
    }

    return `At ${value} mg/dL, compare this with your LDL. If LDL is already at goal and ApoB is the higher story, the ${GUIDELINE_SHORT} supports intensifying LDL-lowering rather than stopping at the cholesterol number.`;
  },
  calloutTitle: "When LDL and ApoB disagree",
  calloutAlways: true,
  calloutShowWhen: () => false,
  calloutLead: () => null,
  calloutBody: [
    "The 2026 ACC/AHA guideline says ApoB is more accurate than LDL when the two disagree, especially with triglycerides of 150 or higher, diabetes, CKM syndrome, or LDL already under 70.",
    "Bring both numbers to your visit. Do not stop a statin because one of them looks better than the other.",
  ],
  limitsTitle: "What one number cannot tell you",
  limits: [
    {
      title: "It is not on every panel",
      text: "Many standard lipid panels skip ApoB. The guideline calls it reasonable after LDL and non-HDL goals, not mandatory on every blood draw.",
      art: "snapshot",
    },
    {
      title: "Units differ by lab",
      text: "US labs usually report mg/dL. A result in g/L is 100 times smaller (0.90 g/L = 90 mg/dL).",
      art: "calculated",
    },
    {
      title: "It includes Lp(a) particles",
      text: "Lp(a) particles also carry ApoB. A high lipoprotein(a) can lift ApoB a little even when LDL is modest.",
      art: "lipoprotein",
    },
    {
      title: "It cannot show plaque",
      text: "Only imaging, such as a coronary calcium scan, shows plaque. ApoB estimates particle burden, not calcium.",
      art: "plaque",
    },
  ],
  challenges: [
    { slug: "psyllium-10g-a-day", name: "Psyllium Husk Challenge", trials: "about 13 mg/dL LDL" },
    { slug: "try-the-portfolio-diet", name: "Try the Portfolio Diet", trials: "about 17% LDL" },
    { slug: "plant-sterols-2g-a-day", name: "Plant Sterols", trials: "about 8% LDL" },
    { slug: "olive-oil-for-butter", name: "Swap Butter for Olive Oil", trials: "about 7 mg/dL LDL" },
  ],
  compareMean: 90,
  compareSd: 25,
  compareMin: 40,
  compareMax: 180,
  compareLabels: [80, 120, 140],
  compareUnmarked: "US adult ApoB is spread around 90 mg/dL. Enter your number to see where you sit.",
  compareSourceLabel: "NHANES apoB analyses (DRAFT percentile sketch)",
  compareSourceUrl: "https://pubmed.ncbi.nlm.nih.gov/31112399/",
  percentilePoints: [
    { value: 70, percent: 20 },
    { value: 90, percent: 50 },
    { value: 110, percent: 75 },
    { value: 120, percent: 82 },
    { value: 140, percent: 93 },
    { value: 180, percent: 99 },
  ],
  compareHigherIs: "risk",
  secondary: (value) => `${(value / 100).toFixed(2)} g/L`,
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Sabatine et al., FOURIER, NEJM 2017 (evolocumab; on-treatment ApoB)", url: "https://doi.org/10.1056/NEJMoa1615664" },
    { label: "Schwartz et al., ODYSSEY OUTCOMES, NEJM 2018 (alirocumab)", url: "https://doi.org/10.1056/NEJMoa1801174" },
    { label: "Cannon et al., IMPROVE-IT, NEJM 2015 (ezetimibe)", url: "https://doi.org/10.1056/NEJMoa1410489" },
    { label: "Nissen et al., CLEAR Outcomes, NEJM 2023 (bempedoic acid)", url: "https://doi.org/10.1056/NEJMoa2215024" },
    { label: "Sniderman et al., Lancet Diabetes Endocrinol 2019 (ApoB vs LDL discordance)", url: "https://doi.org/10.1016/S2213-8587(19)30161-8" },
    { label: "Jovanovski et al., Am J Clin Nutr 2018 (psyllium)", url: "https://pubmed.ncbi.nlm.nih.gov/30239559/" },
    { label: "Chiavaroli et al., Prog Cardiovasc Dis 2018 (portfolio diet)", url: "https://pubmed.ncbi.nlm.nih.gov/29807048/" },
    { label: "Cao et al., apoB in NHANES, 2019", url: "https://pubmed.ncbi.nlm.nih.gov/31112399/" },
  ],
};
