import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../ldl/evidence.ts";
import { DELGOBBO_URL, HARLAND_SOY_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const NUT_MG = 5;
const SOY_PROTEIN_G = 25;
const SOY_PCT = 6;

export const nutsAndSoy: GuideSpec = {
  slug: "nuts-and-soy-two-practical-swaps-for-ldl",
  title: "Nuts and soy: two practical swaps for LDL",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "handful-of-nuts-daily",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: String(NUT_MG),
  heroUnit: "mg/dL",
  heroSide: "typical LDL drop per 1 oz (28 g) serving of nuts in a pooled analysis of trials",
  meaningTitle: "A handful replaces a snack. A candied mix does not.",
  meaning: [
    `A pooled analysis of randomized nut trials found about **${NUT_MG} mg/dL** lower LDL per **1 oz (28 g)** serving, with a dose-response across nuts ([Del Gobbo et al., Am J Clin Nutr 2015](${DELGOBBO_URL})). Walnuts, almonds, and mixed unsalted nuts all counted. Salted cocktail mixes and sugar-coated nuts are a different snack.`,
    `Soy protein has a smaller, still-studied LDL effect. A review of randomized trials found about **${SOY_PCT}%** lower LDL when soy protein replaced mixed protein in the diet, often around **${SOY_PROTEIN_G} g** of soy protein a day ([Harland and Haffner, Atherosclerosis 2008](${HARLAND_SOY_URL})). Tofu, edamame, and unsweetened soy milk are food sources. A sweetened soy latte is mostly the sweetener. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) still treats food pattern as part of lipid care. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "How to make the swap real",
      id: "nuts-how",
      lede: "Keep the rest of the plate. Change the protein or the snack.",
      cards: [
        {
          title: "One ounce is a small handful",
          body: "About 28 g: a small palm of almonds, or 12–14 walnut halves. Pre-portion if you eat from the bag.",
          graphic: "produce",
        },
        {
          title: "Unsalted beats bar mix",
          body: "Sodium and candy coatings are not in the LDL trials. If you need salt for taste, add a pinch you can see.",
          graphic: "salt",
        },
        {
          title: "Soy as food, not a bar slogan",
          body: `Food sources that can reach tens of grams of soy protein are tofu, tempeh, edamame, and unsweetened soy milk. Read protein grams, not the front of a protein bar.`,
          graphic: "snapshot",
        },
        {
          title: "Allergy and calories still count",
          body: "Tree-nut and peanut allergies are stop signs. Nuts are calorie-dense. The trial handful replaces another snack or a fatty meat, it is not an extra course.",
          graphic: "organ",
        },
      ],
    },
    {
      type: "chart",
      title: "Two food swaps, two different sizes",
      id: "nuts-chart",
      lede: "LDL change from the nut pooled analysis versus a teaching 0 mg/dL if the handful never happens.",
      chart: {
        aria: `Bar chart of LDL drop from nuts: 0 milligrams per deciliter with no extra nuts, ${NUT_MG} milligrams per deciliter per ounce in trials.`,
        unit: "mg/dL LDL (nut pooled analysis)",
        max: 8,
        bars: [
          { label: "No extra nuts", value: 0, display: "0" },
          { label: "1 oz nuts", value: NUT_MG, display: String(NUT_MG) },
        ],
        footnote: `[Del Gobbo et al., 2015](${DELGOBBO_URL}). Soy protein is a separate, smaller percent change ([Harland and Haffner, 2008](${HARLAND_SOY_URL})) and is not stacked on this chart.`,
      },
    },
    {
      type: "callout",
      title: "These are Portfolio pieces",
      id: "nuts-portfolio",
      kind: "green",
      paragraphs: [
        `Nuts and soy protein are two of the four Portfolio diet pillars, with gel-forming fiber and plant sterols. See [The Portfolio diet](/learn/the-portfolio-diet-four-ways-to-work-on-ldl).`,
        `Keep taking prescribed lipid medicines.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "nuts-questions",
      items: [
        "Is a daily handful of unsalted nuts a sensible snack swap for me?",
        "Do I have any reason to avoid soy or tree nuts?",
        "Should soy food replace some meat, or sit beside it?",
        "When should we recheck LDL?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "nuts-challenges",
      items: [
        { slug: "handful-of-nuts-daily", name: "Handful of Nuts Daily", trials: "about 5 mg/dL · Del Gobbo et al., 2015" },
        { slug: "one-serving-of-soy", name: "Eat More Soy", trials: "about 6% LDL · Harland and Haffner, 2008" },
        { slug: "try-the-portfolio-diet", name: "Try the Portfolio Diet", trials: "about 17% · Chiavaroli et al., 2018" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Del Gobbo et al., Nuts and lipids, Am J Clin Nutr 2015", url: DELGOBBO_URL },
    { label: "Harland and Haffner, Soy protein and LDL, Atherosclerosis 2008", url: HARLAND_SOY_URL },
  ],
};
