import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../ldl/evidence.ts";
import { HOOPER_URL, SACKS_SATFAT_AHA_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const SAT_DROP_MG = 7;
const FROM_PCT = 12;
const TO_PCT = 7;

export const loweringSaturatedFat: GuideSpec = {
  slug: "lowering-saturated-fat-what-takes-its-place",
  title: "Lowering saturated fat: what takes its place?",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "olive-oil-for-butter",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: String(SAT_DROP_MG),
  heroUnit: "mg/dL",
  heroSide: `typical LDL drop when saturated fat falls from about ${FROM_PCT}% to ${TO_PCT}% of calories and unsaturated fat takes its place`,
  meaningTitle: "The replacement food is the intervention",
  meaning: [
    `Saturated fat is the kind that is solid at room temperature in butter, fatty meat, coconut oil, and many baked snacks. The [2017 American Heart Association advisory](${SACKS_SATFAT_AHA_URL}) estimated about **${SAT_DROP_MG} mg/dL** lower LDL when saturated fat falls from about **${FROM_PCT}% to ${TO_PCT}%** of energy and unsaturated fat takes its place ([Sacks et al., Circulation 2017](${SACKS_SATFAT_AHA_URL})).`,
    `A Cochrane review of randomized trials found that cutting saturated fat and replacing it reduced combined cardiovascular events ([Hooper et al., 2020](${HOOPER_URL})). Replacing butter with refined starch or sugar is a different swap and is not the trial that lowered events. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) still treats food pattern as part of lipid care. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "What “takes its place” actually means",
      id: "sat-swap",
      lede: "You cannot leave a hole in the plate. Calories come from somewhere.",
      cards: [
        {
          title: "Olive or canola for butter",
          body: "Liquid oils rich in monounsaturated and polyunsaturated fat are the replacement in the AHA arithmetic. See [Olive, canola, or coconut](/learn/olive-canola-or-coconut-pick-a-cooking-fat-for-the-job).",
          graphic: "produce",
        },
        {
          title: "Fish, beans, or poultry for fatty meat",
          body: "The cut and the cooking fat both count. A leaner protein cooked in olive oil is a different plate from the same protein fried in tallow.",
          graphic: "snapshot",
        },
        {
          title: "Nuts instead of cheese snacks",
          body: "A handful of unsalted nuts replaces a saturated-fat snack and has its own LDL trials. See [Nuts and soy](/learn/nuts-and-soy-two-practical-swaps-for-ldl).",
          graphic: "salt",
        },
        {
          title: "Not “low fat” cookies",
          body: "If the calories come back as refined starch and sugar, you have not copied the replacement trials. The Cochrane benefit tracked replacing saturated fat, not adding snack foods labeled low fat.",
          graphic: "office",
        },
      ],
    },
    {
      type: "chart",
      title: "The 12% to 7% teaching drop",
      id: "sat-chart",
      lede: "LDL change estimated in the 2017 AHA advisory when unsaturated fat takes the place of saturated fat.",
      chart: {
        aria: `Bar chart of LDL: teaching 7 milligrams per deciliter drop when saturated fat falls from 12 percent to 7 percent of calories.`,
        unit: "mg/dL LDL (AHA 2017 estimate)",
        max: 10,
        bars: [
          { label: "No swap", value: 0, display: "0" },
          { label: `${FROM_PCT}% → ${TO_PCT}% sat fat`, value: SAT_DROP_MG, display: String(SAT_DROP_MG) },
        ],
        footnote: `[Sacks et al., Circulation 2017](${SACKS_SATFAT_AHA_URL}). Group estimate, not a personal promise.`,
      },
    },
    {
      type: "callout",
      title: "Keep the medicines you were prescribed",
      id: "sat-meds",
      kind: "green",
      paragraphs: [
        `Food swaps and statins are not a contest. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) uses both when LDL stays above the goal for your risk.`,
        `This is not a reason to start coconut oil because it is “natural.” Coconut oil is mostly saturated fat. See the cooking-fat guide.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "sat-questions",
      items: [
        "Which two foods on my usual plate are the highest in saturated fat?",
        "What should replace them so I still enjoy the meal?",
        "How much LDL change should we expect from food versus medicine?",
        "When should we recheck the panel?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "sat-challenges",
      items: [
        { slug: "olive-oil-for-butter", name: "Swap Butter for Olive Oil", trials: "about 7 mg/dL · Sacks et al., 2017" },
        { slug: "handful-of-nuts-daily", name: "Handful of Nuts Daily", trials: "about 5 mg/dL · Del Gobbo et al., 2015" },
        { slug: "mediterranean-diet", name: "Mediterranean Diet", trials: "PREDIMED 2018" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Sacks et al., Dietary fats and cardiovascular disease, Circulation 2017", url: SACKS_SATFAT_AHA_URL },
    { label: "Hooper et al., Reduction in saturated fat and cardiovascular events, Cochrane 2020", url: HOOPER_URL },
  ],
};
