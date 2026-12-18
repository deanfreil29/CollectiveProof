import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL, LDL_MMOL_DIVISOR } from "../../ldl/evidence.ts";
import { EFSA_OATS_URL, HO_OATS_URL, UPDATED, WHITEHEAD_URL } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const BETA_GLUCAN_G = 3;
const SERVING_G = 1.5;
const SERVINGS = 2;
const HO_MMOL = 0.19;
const WHITEHEAD_MMOL = 0.25;
const HO_MG = Math.round(HO_MMOL * LDL_MMOL_DIVISOR);
const WHITEHEAD_MG = Math.round(WHITEHEAD_MMOL * LDL_MMOL_DIVISOR);

export const doYourOats: GuideSpec = {
  slug: "do-your-oats-have-enough-beta-glucan",
  title: "Do your oats have enough beta-glucan?",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "oats-every-morning",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: `${HO_MG}–${WHITEHEAD_MG}`,
  heroUnit: "mg/dL",
  heroSide: `at ${BETA_GLUCAN_G} g or more of oat beta-glucan a day (Ho 2016 and Whitehead 2014)`,
  meaningTitle: "The trial counted beta-glucan, not the weight of the bowl",
  meaning: [
    `Oats contain a gel-forming soluble fiber called **beta-glucan**. At **${BETA_GLUCAN_G} g or more** of oat beta-glucan a day, two meta-analyses found about **7 to 10 mg/dL** lower LDL: **${HO_MMOL} mmol/L (about ${HO_MG} mg/dL)** in [Ho et al., Br J Nutr 2016](${HO_OATS_URL}) and **${WHITEHEAD_MMOL} mmol/L (about ${WHITEHEAD_MG} mg/dL)** in [Whitehead et al., Am J Clin Nutr 2014](${WHITEHEAD_URL}). Whitehead alone does not support the low end. Conversion: cholesterol mg/dL ≈ mmol/L × ${LDL_MMOL_DIVISOR}.`,
    `Total dietary fiber on a cereal box is a different number. It can include wheat bran or other added fiber. The European Food Safety Authority authorized a cholesterol claim for oat beta-glucan at **3 g a day** ([EFSA 2010](${EFSA_OATS_URL})). The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) still treats food pattern as part of lipid care. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "table",
      title: "Teaching example: two labeled servings",
      id: "oats-math",
      lede: "If a dry serving lists 1.5 g of oat beta-glucan, two such servings reach the 3 g trial target.",
      table: {
        columns: ["Piece", "Teaching amount"],
        rows: [
          ["Beta-glucan per dry serving", `${SERVING_G} g`],
          ["Servings in a day", String(SERVINGS)],
          ["Day total", `${BETA_GLUCAN_G} g`],
        ],
        footnote: `Teaching arithmetic: ${SERVING_G} × ${SERVINGS} = ${BETA_GLUCAN_G}. A product that only lists total fiber has not given you this number. Water in the pot does not add beta-glucan.`,
      },
    },
    {
      type: "cards",
      title: "How to read the breakfast",
      id: "oats-cards",
      lede: "Dry weight is the useful serving. Prepared volume is not.",
      cards: [
        {
          title: "Find dry serving size",
          body: "Overnight oats, porridge, and packets all start from a dry amount. Record grams or the labeled cup of dry oats, not the size of the bowl after water.",
          graphic: "snapshot",
        },
        {
          title: "Look for beta-glucan, not a heart logo",
          body: "The most useful labels state milligrams or grams of oat beta-glucan or oat soluble fiber. A heart on the box is advertising.",
          graphic: "produce",
        },
        {
          title: "Oat bran is denser",
          body: "Oat bran usually supplies more beta-glucan per gram than rolled oats. Steel-cut and rolled oats both count if the day’s beta-glucan adds up.",
          graphic: "salt",
        },
        {
          title: "Barley is a cousin",
          body: "Barley also supplies beta-glucan. If you already eat barley soup or grain bowls, count that toward the day’s gel-forming fiber.",
          graphic: "office",
        },
      ],
    },
    {
      type: "chart",
      title: "The 3 g trial target",
      id: "oats-chart",
      lede: "LDL change in two oat beta-glucan meta-analyses versus no extra oat beta-glucan.",
      chart: {
        aria: `Bar chart of LDL drop: 0 milligrams per deciliter with no extra oat beta-glucan, ${HO_MG} milligrams per deciliter in Ho 2016, ${WHITEHEAD_MG} milligrams per deciliter in Whitehead 2014.`,
        unit: "mg/dL LDL (review average)",
        max: 14,
        bars: [
          { label: "No extra β-glucan", value: 0, display: "0" },
          { label: "Ho 2016", value: HO_MG, display: String(HO_MG) },
          { label: "Whitehead 2014", value: WHITEHEAD_MG, display: String(WHITEHEAD_MG) },
        ],
        footnote: `[Ho et al., 2016](${HO_OATS_URL}): ${HO_MMOL} mmol/L × ${LDL_MMOL_DIVISOR} ≈ ${HO_MG} mg/dL. [Whitehead et al., 2014](${WHITEHEAD_URL}): ${WHITEHEAD_MMOL} mmol/L × ${LDL_MMOL_DIVISOR} ≈ ${WHITEHEAD_MG} mg/dL. The 2026 guideline estimates under 5 mg/dL from three daily servings of oatmeal.`,
      },
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "oats-questions",
      items: [
        "Is an oat breakfast a sensible first LDL food change for me?",
        "Should I use oat bran, rolled oats, or a labeled cereal?",
        "How does this sit next to psyllium or a statin?",
        "When should we recheck LDL?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "oats-challenges",
      items: [
        { slug: "oats-every-morning", name: "Eat More Oats or Barley", trials: "7–10 mg/dL at ≥3 g oat beta-glucan/day · Ho 2016 and Whitehead 2014" },
        { slug: "psyllium-10g-a-day", name: "Psyllium Husk 5-10 Grams", trials: "about 13 mg/dL at about 10 g/day · Jovanovski et al., 2018" },
        { slug: "add-a-scoop-of-beans", name: "Add a Scoop of Beans", trials: "about 7 mg/dL · Ha et al., 2014" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Ho et al., Oat beta-glucan and LDL, Br J Nutr 2016", url: HO_OATS_URL },
    { label: "Whitehead et al., Oat beta-glucan and cholesterol, Am J Clin Nutr 2014", url: WHITEHEAD_URL },
    { label: "European Food Safety Authority, oat beta-glucan and blood cholesterol, 2010", url: EFSA_OATS_URL },
  ],
};
