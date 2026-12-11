import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
} from "../../bp/evidence.ts";
import { CIR_2025_URL, SHAH_ENERGY_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const SHAH_DRINK_A = 15.9;
const SHAH_PLACEBO = 9.8;
const SHAH_EXTRA = Math.round((SHAH_DRINK_A - SHAH_PLACEBO) * 10) / 10;
const CANS = 2;

export const energyDrinks: GuideSpec = {
  slug: "energy-drinks-blood-pressure-and-heart-rhythm",
  title: "Energy drinks, blood pressure, and heart rhythm",
  section: "diet",
  condition: "blood_pressure",
  actionType: "start_mission",
  actionTarget: "avoid-sugar-sweetened-drinks",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: String(SHAH_EXTRA),
  heroUnit: "mm Hg",
  heroSide: `extra peak systolic change versus placebo after ${CANS} cans (32 oz) of energy drink A in a controlled trial (${SHAH_DRINK_A} vs ${SHAH_PLACEBO} mm Hg from baseline)`,
  meaningTitle: "These are not coffee with a louder label",
  meaning: [
    `Energy drinks combine **caffeine** with other stimulants (taurine, guarana, often sugar) in a can you can drink quickly. In a randomized, double-blind, placebo-controlled crossover trial, healthy adults drank **32 oz** of a commercial energy drink or placebo. Peak systolic change from baseline was **${SHAH_DRINK_A} mm Hg** on energy drink A and **${SHAH_PLACEBO} mm Hg** on placebo — about **${SHAH_EXTRA} mm Hg extra** ([Shah et al., JAHA 2018](${SHAH_ENERGY_URL})). The same trial also found a longer Bazett-corrected QT interval on the energy drinks than on placebo.`,
    `That is an acute lab effect in healthy volunteers, not a 10-year outcome trial. It is still a reason not to chug two cans before a home blood-pressure reading or on top of a poorly controlled pulse. The [${GUIDELINE_SHORT}](${CIR_2025_URL}) still treats less sodium, activity, and medicines as core care — not energy-drink “focus.” Sugar-sweetened versions also feed triglycerides. Number look-up: [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "How they get you in trouble",
      id: "energy-how",
      lede: "Dose, speed, and stacking with other caffeine all count.",
      cards: [
        {
          title: "Two cans was the trial load",
          body: `Shah and colleagues used 32 oz — two 16 oz cans — in a sitting. A “one at the gym” habit is a smaller acute dose. Stacking cans is how you copy the study.`,
          graphic: "systolic",
        },
        {
          title: "QT interval and pulse",
          body: "The same trial found a longer corrected QT interval on the energy drink than on placebo. People with inherited long QT, on QT-prolonging medicines, or with a fast irregular pulse should not experiment here.",
          graphic: "organ",
        },
        {
          title: "Caffeine plus a cuff",
          body: "Caffeine can lift a reading for hours. Skip energy drinks before home measurements. See [measuring at home](/learn/measuring-bp-at-home).",
          graphic: "cuff",
        },
        {
          title: "Sugar is a second problem",
          body: "Sweetened cans are sugar-sweetened drinks. That is a triglyceride and calorie load on top of the stimulant. Unsweetened coffee through a paper filter is a different drink. See [Coffee and LDL](/learn/why-french-press-coffee-raises-ldl).",
          graphic: "salt",
        },
      ],
    },
    {
      type: "chart",
      title: "Shah 2018: peak extra systolic pressure",
      id: "energy-chart",
      lede: "Mean extra systolic millimetres versus placebo after 32 oz.",
      chart: {
        aria: `Bar chart of peak systolic change from baseline: ${SHAH_PLACEBO} millimeters of mercury on placebo, ${SHAH_DRINK_A} on 32 ounces of energy drink A.`,
        unit: "mm Hg peak systolic change from baseline",
        max: 18,
        bars: [
          { label: "Placebo", value: SHAH_PLACEBO, display: String(SHAH_PLACEBO) },
          { label: "Energy drink A", value: SHAH_DRINK_A, display: String(SHAH_DRINK_A) },
        ],
        footnote: `[Shah et al., JAHA 2018](${SHAH_ENERGY_URL}). Acute crossover in healthy adults, not a chronic-use outcome trial.`,
      },
    },
    {
      type: "callout",
      title: "Chest pain after a stimulant can is urgent care",
      id: "energy-er",
      kind: "fh",
      paragraphs: [
        `Palpitations, fainting, chest pain, or stroke symptoms after energy drinks are not a “cut back tomorrow” problem.`,
        `Keep taking prescribed blood-pressure and rhythm medicines. Do not add stimulant cans on top of them without asking.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "energy-questions",
      items: [
        "Is any energy-drink use safe with my pressure, pulse, or QT-prolonging medicines?",
        "How long before a home reading should I avoid caffeine?",
        "Would unsweetened tea or filtered coffee be the better substitute?",
        "Could sugar-sweetened cans be lifting my triglycerides?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "energy-challenges",
      items: [
        { slug: "avoid-sugar-sweetened-drinks", name: "Avoid Sugar-Sweetened Drinks", trials: "triglycerides from added sugar" },
        { slug: "switch-to-filtered-coffee", name: "Filtered or Instant Coffee", trials: "cafestol · Urgert and Katan, 1996" },
        { slug: "cut-sodium", name: "Reduce Sodium", trials: "about 5–6 mm Hg · 2017 ACC/AHA" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "Shah et al., Energy drinks and the QT interval and blood pressure, JAHA 2018", url: SHAH_ENERGY_URL },
  ],
};
