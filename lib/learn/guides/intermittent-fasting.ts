import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../ldl/evidence.ts";
import { IF_URL, LOWE_IF_URL, TREAT_IF_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

export const intermittentFasting: GuideSpec = {
  slug: "intermittent-fasting-blood-pressure-and-cholesterol",
  title: "Intermittent fasting, blood pressure, and cholesterol",
  section: "diet",
  condition: null,
  actionType: "start_mission",
  actionTarget: "lose-5-to-10-percent",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: "Weight",
  heroUnit: "",
  heroSide: "is the lever most fasting trials actually move. LDL and blood pressure follow calories more than the clock.",
  meaningTitle: "The clock is a tool for eating less. It is not a statin.",
  meaning: [
    `Intermittent fasting here means time-restricted eating (for example an 8-hour eating window) or alternate-day / 5:2 calorie cuts. A physiology review describes how fasting periods change fuel use ([de Cabo and Mattson, NEJM 2019](${IF_URL})). That is not the same as proving extra heart-attack prevention beyond weight change.`,
    `In a randomized trial of 12-week time-restricted eating without extra counseling, weight loss was similar to consistent meal timing and not better on metabolic markers ([Lowe et al., JAMA Intern Med 2020](${LOWE_IF_URL})). A later randomized trial in people with obesity found time-restricted eating no better than daily calorie restriction for weight, blood pressure, or lipids when calories were matched ([Liu et al., NEJM 2022](${TREAT_IF_URL})). The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) still treats overall pattern, weight, and medicines as lipid care — not a fasting app. Number look-up: [the LDL page](/ldl) and [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "When a window helps, and when it backfires",
      id: "if-cards",
      lede: "If the window is how you skip the evening snack, it can be a calorie tool. If it is a license for butter coffee, LDL can rise.",
      cards: [
        {
          title: "Calories still count",
          body: "Matched-calorie trials do not show a magic LDL or blood-pressure bonus from the clock alone ([Liu et al., 2022](${TREAT_IF_URL})).",
          graphic: "snapshot",
        },
        {
          title: "Medicines and breakfast",
          body: "Some blood-pressure and diabetes medicines expect food. Skipping breakfast without a plan can cause dizziness or low glucose. Ask before you change the clock.",
          graphic: "office",
        },
        {
          title: "Do not binge the window",
          body: "A 6-hour window of processed meat and coconut oil is not Mediterranean fasting. Saturated fat still raises LDL. See [Lowering saturated fat](/learn/lowering-saturated-fat-what-takes-its-place).",
          graphic: "salt",
        },
        {
          title: "Who should not DIY this",
          body: "Pregnancy, a history of eating disorders, insulin, and frailty are reasons to skip unsupervised fasting.",
          graphic: "organ",
        },
      ],
    },
    {
      type: "callout",
      title: "Keep taking prescribed medicines",
      id: "if-meds",
      kind: "green",
      paragraphs: [
        `A fasting video is not a reason to stop a statin or a blood-pressure tablet. If you want to try a window, bring the plan to clinic first so medicine timing can be adjusted.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "if-questions",
      items: [
        "Is time-restricted eating safe with my diabetes or blood-pressure medicines?",
        "Would ordinary calorie reduction be the more evidence-based goal?",
        "How should we track weight, home pressure, and lipids if I try a window?",
        "What eating-disorder history would make this a bad idea?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "if-challenges",
      items: [
        { slug: "lose-5-to-10-percent", name: "Lose 5-10% Weight", trials: "triglycerides, BP, glucose" },
        { slug: "mediterranean-diet", name: "Mediterranean Diet", trials: "HR 0.69 · PREDIMED 2018" },
        { slug: "30-minute-daily-walk", name: "30-Minute Daily Walk", trials: "about 5–8 mm Hg · 2017 ACC/AHA" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "de Cabo and Mattson, Effects of intermittent fasting, N Engl J Med 2019", url: IF_URL },
    { label: "Lowe et al., Time-restricted eating, JAMA Intern Med 2020", url: LOWE_IF_URL },
    { label: "Liu et al., Calorie restriction with or without time-restricted eating, N Engl J Med 2022", url: TREAT_IF_URL },
  ],
};
