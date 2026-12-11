import {
  GUIDELINE_2017_URL,
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
} from "../../bp/evidence.ts";
import type { GuideSpec } from "./types.ts";

const CIR_2025_URL = "https://doi.org/10.1161/CIR.0000000000001356";
const FDA_SODIUM_URL = "https://www.fda.gov/food/nutrition-education-resources-materials/sodium-your-diet";
const FDA_DV_URL = "https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels";
const FDA_LABEL_URL = "https://www.fda.gov/food/nutrition-facts-label/how-understand-and-use-nutrition-facts-label";
const CFR_SODIUM_URL = "https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-101/subpart-D/section-101.61";
const AHA_SODIUM_URL =
  "https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/sodium/how-much-sodium-should-i-eat-per-day";
const HARNACK_URL = "https://doi.org/10.1161/CIRCULATIONAHA.116.024446";

const FDA_DV_MG = 2300;
const FDA_DV_LABEL = "2,300";
const FDA_LOW_DV = 5;
const FDA_HIGH_DV = 20;
const FDA_LOW_MG = Math.round((FDA_LOW_DV / 100) * FDA_DV_MG);
const FDA_HIGH_MG = Math.round((FDA_HIGH_DV / 100) * FDA_DV_MG);
const LOW_SODIUM_MG = 140;
const SODIUM_FREE_MG = 5;
const VERY_LOW_MG = 35;
const REDUCED_PCT = 25;
const LIGHT_PCT = 50;

const SOUP_A_CUP = 480;
const SOUP_B_CUP = 290;
const BOWL_CUPS = 2;
const SOUP_A_BOWL = SOUP_A_CUP * BOWL_CUPS;
const SOUP_B_BOWL = SOUP_B_CUP * BOWL_CUPS;
const SOUP_SAVE = SOUP_A_BOWL - SOUP_B_BOWL;

export const howToSpotLowerSodium: GuideSpec = {
  slug: "how-to-spot-the-lower-sodium-choice-on-a-label",
  title: "How to spot the lower-sodium choice on a label",
  section: "diet",
  condition: "blood_pressure",
  actionType: "start_mission",
  actionTarget: "cut-sodium",
  kicker: `Last updated Dec 10, 2026 · Summarizes U.S. labeling rules and the ${GUIDELINE_FULL}`,
  heroValue: String(SOUP_SAVE),
  heroUnit: "mg",
  heroSide: "teaching example: sodium saved in a two-cup bowl by choosing the 290 mg soup over the 480 mg soup",
  meaningTitle: "Read milligrams and serving size together",
  meaning: [
    `The front of the box is advertising. The Nutrition Facts panel is the comparison. Sodium is listed in milligrams (mg) for one labeled serving. That serving may be smaller than the bowl, sandwich, or can you actually eat. The [U.S. Food and Drug Administration (FDA)](${FDA_SODIUM_URL}) uses **${FDA_DV_LABEL} mg** as the Daily Value for sodium. About **${FDA_LOW_DV}% Daily Value or less** per serving is low, and **${FDA_HIGH_DV}% or more** is high.`,
    `Most sodium in a US sample was already in packaged and restaurant food, not the shaker ([Harnack et al., Circulation 2017](${HARNACK_URL})). That is why a label habit on foods you buy often matters. The [${GUIDELINE_SHORT}](${CIR_2025_URL}) still treats less sodium as core blood-pressure care. Background: [Sodium, potassium, and your blood pressure](/learn/sodium-and-blood-pressure). Number look-up: [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "Four checks before you put the can in the cart",
      id: "label-checks",
      lede: "Do the milligrams for the amount you will eat, not the slogan on the front.",
      cards: [
        {
          title: "Serving size first",
          body: "The milligrams apply to one labeled serving. If the can is 2.5 servings and you eat the can, multiply. Some labels add a second column for the whole package.",
          graphic: "salt",
        },
        {
          title: "Match the amounts",
          body: "A half-cup number and a cup number are not a fair fight. Scale both to the same amount, as you will eat it — prepared with water, not “as packaged,” if that is how you cook it.",
          graphic: "snapshot",
        },
        {
          title: "“Reduced sodium” is not “low sodium”",
          body: `“Low sodium” means ${LOW_SODIUM_MG} mg or less per serving. “Reduced sodium” means at least ${REDUCED_PCT}% less than that brand’s usual product, which can still be high ([FDA sodium page](${FDA_SODIUM_URL}); [21 CFR 101.61](${CFR_SODIUM_URL})).`,
          graphic: "systolic",
        },
        {
          title: "Watch potassium chloride if you have a limit",
          body: "Some lower-sodium foods replace salt with potassium chloride. If kidney disease or medicines restrict potassium, read the ingredient list and ask before that becomes your everyday swap.",
          graphic: "organ",
        },
      ],
    },
    {
      type: "photo",
      photo: {
        src: "/learn/guides/sodium-label-soup-cans.jpg",
        alt: "Two unbranded soup cans, a bowl, lemon, and parsley on linen.",
        caption:
          "Compare the Nutrition Facts on the cans you actually buy. Teaching milligrams live in the tables below; the still-life has blank labels on purpose.",
      },
    },
    {
      type: "table",
      title: "Worked example: two cups of soup",
      id: "label-example",
      lede: "Sample labels so you can see the arithmetic. Use the same steps on the cans in your cupboard.",
      table: {
        columns: ["", "Soup A (teaching)", "Soup B (teaching)"],
        rows: [
          ["Sodium per cup", `${SOUP_A_CUP} mg`, `${SOUP_B_CUP} mg`],
          [`A ${BOWL_CUPS}-cup bowl`, `${SOUP_A_BOWL} mg`, `${SOUP_B_BOWL} mg`],
          [`Share of the ${FDA_DV_LABEL} mg Daily Value, per cup`, `${Math.round((SOUP_A_CUP / FDA_DV_MG) * 100)}% DV`, `${Math.round((SOUP_B_CUP / FDA_DV_MG) * 100)}% DV`],
          ["Difference in the bowl", "—", `${SOUP_SAVE} mg less`],
        ],
        footnote: `Teaching numbers, not a brand. ${SOUP_A_CUP} mg is ${FDA_HIGH_DV}% Daily Value or a little over, so the FDA would call that serving high in sodium ([FDA sodium page](${FDA_SODIUM_URL})).`,
      },
    },
    {
      type: "chart",
      title: "The two-cup bowl, not the per-cup line",
      id: "label-chart",
      lede: `Each bar is sodium in a two-cup teaching bowl. Soup B is lower, but ${SOUP_B_BOWL} mg is still a quarter of a ${FDA_DV_LABEL} mg Daily Value.`,
      chart: {
        aria: `Bar chart of sodium in a two-cup teaching bowl: ${SOUP_A_BOWL} milligrams for soup A, ${SOUP_B_BOWL} milligrams for soup B, a difference of ${SOUP_SAVE} milligrams.`,
        unit: "mg sodium in a 2-cup teaching bowl",
        max: 1000,
        bars: [
          { label: "Soup A, 2 cups", value: SOUP_A_BOWL, display: String(SOUP_A_BOWL) },
          { label: "Soup B, 2 cups", value: SOUP_B_BOWL, display: String(SOUP_B_BOWL) },
          { label: "Saved by choosing B", value: SOUP_SAVE, display: String(SOUP_SAVE) },
        ],
        footnote: `Teaching example. A 1,000 mg daily cut averaged about 5–6 mm Hg systolic when blood pressure was already high ([2017 ACC/AHA](${GUIDELINE_2017_URL})). One bowl is not that daily cut.`,
      },
    },
    {
      type: "chart",
      title: "What 5% and 20% Daily Value mean in milligrams",
      id: "label-dv",
      lede: `The FDA’s sodium Daily Value is ${FDA_DV_LABEL} mg a day. Five percent of that is ${FDA_LOW_MG} mg. Twenty percent is ${FDA_HIGH_MG} mg. The teaching soup A serving (${SOUP_A_CUP} mg) sits at the high line.`,
      chart: {
        aria: `Bar chart of sodium milligrams: ${FDA_LOW_MG} milligrams is 5 percent Daily Value, ${FDA_HIGH_MG} milligrams is 20 percent Daily Value, and the teaching soup A serving is ${SOUP_A_CUP} milligrams.`,
        unit: "mg sodium per labeled serving",
        max: 500,
        bars: [
          { label: `5% DV (low)`, value: FDA_LOW_MG, display: String(FDA_LOW_MG) },
          { label: `20% DV (high)`, value: FDA_HIGH_MG, display: String(FDA_HIGH_MG) },
          { label: "Soup A, 1 cup", value: SOUP_A_CUP, display: String(SOUP_A_CUP) },
        ],
        footnote: `From the [FDA sodium page](${FDA_SODIUM_URL}) and [Daily Value tables](${FDA_DV_URL}). Your clinician may want you closer to 1,500 mg a day ([American Heart Association](${AHA_SODIUM_URL})). The %DV on the label still uses ${FDA_DV_LABEL} mg.`,
      },
    },
    {
      type: "table",
      title: "What the words on the front legally mean",
      id: "label-claims",
      lede: "These are U.S. nutrient-content claims. They apply per labeled serving (or the FDA’s reference amount). They are not a diagnosis and not a daily total.",
      table: {
        columns: ["Claim", "What it means"],
        rows: [
          [
            "Salt/sodium-free",
            `Less than ${SODIUM_FREE_MG} mg sodium per serving ([FDA](${FDA_SODIUM_URL}); [21 CFR 101.61](${CFR_SODIUM_URL})).`,
          ],
          [
            "Very low sodium",
            `${VERY_LOW_MG} mg or less per serving ([FDA](${FDA_SODIUM_URL}); [21 CFR 101.61](${CFR_SODIUM_URL})).`,
          ],
          [
            "Low sodium",
            `${LOW_SODIUM_MG} mg or less per serving ([FDA](${FDA_SODIUM_URL}); [21 CFR 101.61](${CFR_SODIUM_URL})).`,
          ],
          [
            "Reduced sodium",
            `At least ${REDUCED_PCT}% less sodium than that product’s regular version. The regular version can still be high ([FDA](${FDA_SODIUM_URL})).`,
          ],
          [
            "Light in sodium / lightly salted",
            `At least ${LIGHT_PCT}% less sodium than the regular product ([FDA](${FDA_SODIUM_URL})).`,
          ],
          [
            "No salt added / unsalted",
            `No salt added during processing. Ingredients can still contribute sodium ([FDA](${FDA_SODIUM_URL})).`,
          ],
        ],
        footnote: `When two “reduced sodium” soups disagree, ignore the front and compare milligrams for the amount you will eat ([FDA, How to understand and use the Nutrition Facts label](${FDA_LABEL_URL})).`,
      },
    },
    {
      type: "callout",
      title: "Pick a food you eat often",
      id: "label-habit",
      kind: "green",
      paragraphs: [
        `Bread, deli meat, broth, sauce, and canned beans show up more days than a once-a-year side. Compare two versions of one regular buy. Taste the lower-sodium one in the finished dish. Garlic, lemon, vinegar, or herbs can replace some of the salt flavor.`,
        `A sandwich is useful practice because sodium can come from the bread, the filling, and the condiment. You do not have to swap every piece at once. Photograph the label that won, including the brand and flavor, so a similar-looking can does not fool you next week.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "label-questions",
      items: [
        "Which packaged food that I eat most days is the best first comparison?",
        "Should I use the 2,300 mg Daily Value, or aim closer to 1,500 mg?",
        "If a lower-sodium food lists potassium chloride, is that safe with my kidney tests and medicines?",
        "How many milligrams saved in a typical day would you count as a real change?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "label-challenges",
      items: [
        { slug: "cut-sodium", name: "Reduce Sodium", trials: "about 5–6 mm Hg · 2017 ACC/AHA" },
        { slug: "build-a-dash-plate", name: "Build a DASH Plate", trials: "about 11 mm Hg · 2017 ACC/AHA" },
        { slug: "switch-your-cooking-salt", name: "Switch Your Cooking Salt", trials: "about 3.3 mm Hg · SSaSS 2021" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "Whelton et al., 2017 ACC/AHA High Blood Pressure Guideline, Hypertension 2018", url: GUIDELINE_2017_URL },
    { label: "U.S. Food and Drug Administration, Sodium in your diet", url: FDA_SODIUM_URL },
    { label: "U.S. Food and Drug Administration, Daily Value on the Nutrition Facts label", url: FDA_DV_URL },
    { label: "U.S. Food and Drug Administration, How to understand and use the Nutrition Facts label", url: FDA_LABEL_URL },
    { label: "21 CFR 101.61, Nutrient content claims for the sodium content of foods", url: CFR_SODIUM_URL },
    { label: "American Heart Association, How much sodium should I eat per day?", url: AHA_SODIUM_URL },
    { label: "Harnack et al., Sources of sodium in US adults, Circulation 2017", url: HARNACK_URL },
  ],
};
