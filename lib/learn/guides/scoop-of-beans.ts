import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL, LDL_MMOL_DIVISOR } from "../../ldl/evidence.ts";
import { HA_PULSES_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const LDL_MMOL = 0.17;
const LDL_MG = Math.round(LDL_MMOL * LDL_MMOL_DIVISOR);

export const scoopOfBeans: GuideSpec = {
  slug: "a-scoop-of-beans-for-ldl-without-rushing-your-gut",
  title: "A scoop of beans for LDL, without rushing your gut",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "add-a-scoop-of-beans",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: String(LDL_MG),
  heroUnit: "mg/dL",
  heroSide: `about ${LDL_MMOL} mmol/L lower LDL from one extra daily serving of pulses in a review of trials`,
  meaningTitle: "The serving is the intervention. A chili cook-off is not.",
  meaning: [
    `Pulses are beans, lentils, chickpeas, and split peas. In a systematic review of randomized trials, **one extra serving a day** lowered LDL by about **${LDL_MMOL} mmol/L**, which is about **${LDL_MG} mg/dL** ([Ha et al., CMAJ 2014](${HA_PULSES_URL})). Conversion: cholesterol mg/dL ≈ mmol/L × ${LDL_MMOL_DIVISOR}.`,
    `That serving also supplies gel-forming fiber, potassium, and a protein that is not a fatty cut of meat. Gas and bloating are common in the first weeks if your gut is unused to beans. A smaller scoop you actually eat beats a full cup you abandon. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) still treats food pattern as part of lipid care. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "How to add a serving without a revolt",
      id: "beans-how",
      lede: "Rinse, start small, and keep the rest of the plate familiar.",
      cards: [
        {
          title: "What counts as a serving",
          body: "A typical trial serving is about ½ cup cooked beans or lentils, or about 130 g. Hummus counts if the portion is real, not a teaspoon.",
          graphic: "produce",
        },
        {
          title: "Rinse canned beans",
          body: "Draining and rinsing cuts some of the canning liquid sodium. The fiber and protein stay in the beans.",
          graphic: "salt",
        },
        {
          title: "Start with two tablespoons",
          body: "If beans usually bother you, add a spoonful to a soup, rice, or salad you already like, then step up over two weeks.",
          graphic: "snapshot",
        },
        {
          title: "Refried with lard is a different food",
          body: "The LDL trials are about the pulses. A serving fried in saturated fat, or a burrito loaded with cheese, is not the same swap.",
          graphic: "office",
        },
      ],
    },
    {
      type: "chart",
      title: "One extra serving, not a new cuisine",
      id: "beans-chart",
      lede: "LDL change in the Ha review versus no extra pulses.",
      chart: {
        aria: `Bar chart of LDL drop: 0 milligrams per deciliter with no extra pulses, ${LDL_MG} milligrams per deciliter with one extra daily serving.`,
        unit: "mg/dL LDL (review average)",
        max: 10,
        bars: [
          { label: "No extra pulses", value: 0, display: "0" },
          { label: "+1 serving a day", value: LDL_MG, display: String(LDL_MG) },
        ],
        footnote: `[Ha et al., CMAJ 2014](${HA_PULSES_URL}): ${LDL_MMOL} mmol/L × ${LDL_MMOL_DIVISOR} ≈ ${LDL_MG} mg/dL.`,
      },
    },
    {
      type: "callout",
      title: "When beans are not the first move",
      id: "beans-caution",
      kind: "green",
      paragraphs: [
        `People with a history of bowel obstruction, active diverticulitis, or a clinician-directed low-FODMAP stretch need a personal plan. Keep taking prescribed lipid medicines.`,
        `Beans sit next to oats and psyllium in [How soluble fiber can lower LDL](/learn/soluble-fiber-and-ldl). They are not a reason to skip a statin you were told to take.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "beans-questions",
      items: [
        "Is a daily pulse serving a sensible LDL food change for me?",
        "How should I handle gas, bloating, or a sensitive gut?",
        "Canned, dried, or hummus — does the form matter for my sodium limit?",
        "When should we recheck LDL?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "beans-challenges",
      items: [
        { slug: "add-a-scoop-of-beans", name: "Add a Scoop of Beans", trials: "about 7 mg/dL · Ha et al., 2014" },
        { slug: "oats-every-morning", name: "Eat More Oats or Barley", trials: "7–10 mg/dL at ≥3 g oat beta-glucan/day · Ho 2016 and Whitehead 2014" },
        { slug: "one-serving-of-soy", name: "Eat More Soy", trials: "soy protein · Harland and Haffner, 2008" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Ha et al., Effect of dietary pulses on lipids, CMAJ 2014", url: HA_PULSES_URL },
  ],
};
