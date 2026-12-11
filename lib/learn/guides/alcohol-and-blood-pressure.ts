import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
} from "../../bp/evidence.ts";
import { CIR_2025_URL, GUIDELINE_2017_URL, ROERECKE_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

export const alcoholAndBloodPressure: GuideSpec = {
  slug: "alcohol-and-blood-pressure-what-changes-when-you-cut-back",
  title: "Alcohol and blood pressure: what changes when you cut back?",
  section: "lifestyle",
  condition: "blood_pressure",
  actionType: "start_mission",
  actionTarget: "take-an-alcohol-break",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: "4",
  heroUnit: "mm Hg",
  heroSide: "typical systolic drop from cutting alcohol to at most 2 drinks a day for men, 1 for women, when blood pressure is already high",
  meaningTitle: "Cutting back is the intervention. “A glass is healthy” is not the trial.",
  meaning: [
    `The [2017 ACC/AHA guideline](${GUIDELINE_2017_URL}) lists alcohol reduction as a best-proven non-drug step: about **4 mm Hg** systolic when blood pressure is already high if intake falls to **2 drinks a day or fewer for men and 1 or fewer for women**, and about **3 mm Hg** if blood pressure is not already high.`,
    `A systematic review of people who drank above those levels found that reducing alcohol lowered blood pressure in a dose-dependent way; larger cuts produced larger systolic drops ([Roerecke et al., Lancet Diabetes & Endocrinology 2017](${ROERECKE_URL})). The [${GUIDELINE_SHORT}](${CIR_2025_URL}) still treats less alcohol as core lifestyle care. This is not a reason to start drinking. Number look-up: [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "What a “drink” is, and what a break is",
      id: "alc-cards",
      lede: "Home pours are often larger than the trial definition.",
      cards: [
        {
          title: "One US standard drink",
          body: "About 14 grams of alcohol: 12 oz beer at 5%, 5 oz wine at 12%, or 1.5 oz 80-proof spirits. A restaurant pour can be two drinks in one glass.",
          graphic: "salt",
        },
        {
          title: "The guideline cap is already a cut for many people",
          body: "Two drinks a day (one for women) is the 2017 target, not a recommendation to drink that much. Zero is an acceptable goal.",
          graphic: "systolic",
        },
        {
          title: "A planned break is easier to measure",
          body: "Two or four weeks with no alcohol, the same home-pressure schedule, and an honest pour log tells you more than “I cut back a bit.”",
          graphic: "snapshot",
        },
        {
          title: "Withdrawal is a medical problem",
          body: "If you drink heavily most days, do not stop suddenly without a plan. Shakes, confusion, or seizures need urgent care. Ask before a cold turkey week.",
          graphic: "organ",
        },
      ],
    },
    {
      type: "chart",
      title: "Guideline alcohol row",
      id: "alc-chart",
      lede: "Typical systolic drops from cutting to the 2017 caps.",
      chart: {
        aria: "Bar chart of systolic drop from alcohol reduction: 4 millimeters of mercury when blood pressure is already high, 3 when it is not.",
        unit: "mm Hg systolic",
        max: 6,
        bars: [
          { label: "Already high BP", value: 4, display: "4" },
          { label: "Not high BP", value: 3, display: "3" },
        ],
        footnote: `From the [2017 ACC/AHA guideline](${GUIDELINE_2017_URL}). Roerecke and colleagues found larger systolic drops when people cut from higher starting intakes ([2017](${ROERECKE_URL})).`,
      },
    },
    {
      type: "callout",
      title: "What to write down",
      id: "alc-log",
      kind: "green",
      paragraphs: [
        `“I usually have three glasses of wine most nights. For 28 days I had none. Home average 142/86 before, 136/82 after, 24 readings each stretch. My prescription did not change.” That is a teaching template: amount, duration, counts, medicines.`,
        `Keep taking prescribed medicines. Do not start drinking for heart health.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "alc-questions",
      items: [
        "Is a complete break safer for me than a cap of one drink?",
        "Do I need a medically supervised taper?",
        "How will alcohol show up in my home-pressure log versus a clinic reading?",
        "Which medicines should not mix with alcohol for me?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "alc-challenges",
      items: [
        { slug: "take-an-alcohol-break", name: "Take an Alcohol Break", trials: "about 4 mm Hg · 2017 ACC/AHA" },
        { slug: "cut-sodium", name: "Reduce Sodium", trials: "about 5–6 mm Hg · 2017 ACC/AHA" },
        { slug: "30-minute-daily-walk", name: "30-Minute Daily Walk", trials: "about 5–8 mm Hg · 2017 ACC/AHA" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "Whelton et al., 2017 ACC/AHA High Blood Pressure Guideline, Hypertension 2018", url: GUIDELINE_2017_URL },
    { label: "Roerecke et al., Reducing alcohol and blood pressure, Lancet Diabetes Endocrinol 2017", url: ROERECKE_URL },
  ],
};
