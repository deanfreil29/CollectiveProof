import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../ldl/evidence.ts";
import { NORDESTGAARD_TG_URL, REDUCE_IT_NEJM_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const TG_MMOL = 88.57;
const FASTING_HIGH = 150;
const PANCREATITIS = 500;
const REDUCE_IT_RRR = 25;

export const understandingTriglycerides: GuideSpec = {
  slug: "understanding-triglycerides",
  title: "Understanding triglycerides",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "avoid-sugar-sweetened-drinks",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: String(FASTING_HIGH),
  heroUnit: "mg/dL",
  heroSide: "a common US fasting cut-point for high triglycerides on a lipid panel",
  meaningTitle: "A different fat from LDL cholesterol",
  meaning: [
    `Triglycerides are the fat the body uses to store and move energy. After a meal they rise, then fall. Labs in the United States usually report milligrams per deciliter (mg/dL). If the lab used millimoles per liter, multiply by **${TG_MMOL}** (triglyceride molecular weight 885.7). A fasting value of **${FASTING_HIGH} mg/dL** or higher is a common US flag for high triglycerides. Very high values, around **${PANCREATITIS} mg/dL** and above, raise pancreatitis risk ([Nordestgaard, Eur Heart J 2016](${NORDESTGAARD_TG_URL})).`,
    `Alcohol, sugar-sweetened drinks, poorly controlled diabetes, kidney disease, and some medicines can lift triglycerides. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) still treats LDL as the main atherosclerotic target. For people with high triglycerides who already have heart disease or diabetes and are on a statin, **icosapent ethyl 4 g a day** cut major events by **${REDUCE_IT_RRR}%** versus mineral oil placebo ([Bhatt et al., REDUCE-IT, NEJM 2019](${REDUCE_IT_NEJM_URL})). That is a prescription trial, not a fish-oil gummy. Number look-up: [the triglycerides page](/tg).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "What actually moves triglycerides",
      id: "tg-moves",
      lede: "A single non-fasting spike after a fried meal is not the same as a fasting average of 400.",
      cards: [
        {
          title: "Sugar-sweetened drinks and alcohol",
          body: "The liver turns extra sugar and alcohol into triglyceride-rich particles. A planned alcohol break can be a diagnostic test as well as a treatment.",
          graphic: "salt",
        },
        {
          title: "Diabetes and weight",
          body: "Insulin resistance lifts triglycerides and often lowers HDL. A 5–10% weight change is a triglyceride tool more than an LDL tool.",
          graphic: "snapshot",
        },
        {
          title: "When LDL math wobbles",
          body: "Calculated LDL can mislead when triglycerides are high. Non-HDL and ApoB stay useful. See [Non-HDL and ApoB](/learn/non-hdl-and-apob).",
          graphic: "travel",
        },
        {
          title: "Pancreatitis range",
          body: `Values around ${PANCREATITIS} mg/dL and higher are a medical problem, not a diet-blog topic. Seek care and do not wait for a challenge to finish.`,
          graphic: "organ",
        },
      ],
    },
    {
      type: "chart",
      title: "Two teaching flags",
      id: "tg-chart",
      lede: "Fasting high versus pancreatitis-range, on the same milligram scale.",
      chart: {
        aria: `Bar chart of triglyceride flags: ${FASTING_HIGH} milligrams per deciliter as a common fasting high cut-point, ${PANCREATITIS} as a pancreatitis-range flag.`,
        unit: "mg/dL triglycerides",
        max: 520,
        bars: [
          { label: "Fasting high", value: FASTING_HIGH, display: String(FASTING_HIGH) },
          { label: "Pancreatitis-range flag", value: PANCREATITIS, display: String(PANCREATITIS) },
        ],
        footnote: `Common US teaching cut-points discussed with [Nordestgaard, 2016](${NORDESTGAARD_TG_URL}). Your lab’s comment and your clinician’s threshold still govern.`,
      },
    },
    {
      type: "callout",
      title: "Fish oil is not one product",
      id: "tg-fish",
      kind: "green",
      paragraphs: [
        `REDUCE-IT used prescription icosapent ethyl 4 g daily in a defined high-risk group already on statins ([Bhatt et al., 2019](${REDUCE_IT_NEJM_URL})). Mixed omega-3 supplements are not the same trial. Do not start or stop a prescription from this page.`,
        `Keep taking prescribed medicines. Ask before using high-dose over-the-counter fish oil, which can affect bleeding and glucose.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "tg-questions",
      items: [
        "Should this panel have been fasting?",
        "Is alcohol, diabetes, or a medicine the main driver?",
        "Do I need non-HDL, ApoB, or a pancreatitis-range plan?",
        "Is icosapent ethyl even on the table for my risk?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "tg-challenges",
      items: [
        { slug: "avoid-sugar-sweetened-drinks", name: "Avoid Sugar-Sweetened Drinks", trials: "triglycerides from added sugar" },
        { slug: "take-an-alcohol-break", name: "Take an Alcohol Break", trials: "about 4 mm Hg · 2017 ACC/AHA" },
        { slug: "lose-5-to-10-percent", name: "Lose 5-10% Weight", trials: "triglycerides, BP, glucose" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Nordestgaard, Triglyceride-rich lipoproteins and atherosclerosis, Eur Heart J 2016", url: NORDESTGAARD_TG_URL },
    { label: "Bhatt et al., REDUCE-IT, N Engl J Med 2019", url: REDUCE_IT_NEJM_URL },
  ],
};
