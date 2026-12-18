import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../ldl/evidence.ts";
import { DAILYMED_PSYLLIUM_URL, JOVANOVSKI_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const SERVING_G = 3.4;
const SERVINGS = 3;
const DAY_G = Math.round(SERVING_G * SERVINGS * 10) / 10;
const LDL_DROP = 13;

export const takingPsylliumForLdl: GuideSpec = {
  slug: "taking-psyllium-for-ldl-dose-water-and-timing",
  title: "Taking psyllium for LDL: dose, water, and timing",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "psyllium-10g-a-day",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: String(LDL_DROP),
  heroUnit: "mg/dL",
  heroSide: `typical LDL drop at about 10 g of psyllium a day in randomized trials`,
  meaningTitle: "Count grams of husk, not grams of scoop",
  meaning: [
    `Psyllium is the husk of a seed. Mixed with water it forms a gel. That gel is why it can change both stool and LDL. A review of randomized trials found that a typical study dose of about **10 g a day** lowered LDL by about **${LDL_DROP} mg/dL** versus control ([Jovanovski et al., Am J Clin Nutr 2018](${JOVANOVSKI_URL})).`,
    `A flavored scoop can weigh more than the husk inside it. Fiber gummies are often a different fiber. Read **grams of psyllium husk** on the Supplement Facts or Drug Facts panel. U.S. powder labels tell you to mix with at least a full glass of liquid, drink promptly, and never swallow the powder dry ([DailyMed psyllium label](${DAILYMED_PSYLLIUM_URL})). The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) still treats diet as part of lipid care, not as a reason to stop a prescribed statin. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "table",
      title: "Teaching arithmetic for a 10 g day",
      id: "psyllium-math",
      lede: "Many U.S. powders label 3.4 g of husk per serving. Three such servings are a 10 g study-style day. Start lower if your gut is unused to it.",
      table: {
        columns: ["Piece", "Teaching amount"],
        rows: [
          ["One labeled serving of husk", `${SERVING_G} g`],
          ["Servings to near 10 g", String(SERVINGS)],
          ["Day total", `${DAY_G} g`],
          ["Liquid per powder dose", "at least 8 fl oz (240 mL)"],
        ],
        footnote: `Teaching example using a common 3.4 g serving, not a brand recommendation. ${SERVING_G} × ${SERVINGS} = ${DAY_G}. The ${LDL_DROP} mg/dL figure is a group average ([Jovanovski et al., 2018](${JOVANOVSKI_URL})).`,
      },
    },
    {
      type: "cards",
      title: "Before the first glass",
      id: "psyllium-steps",
      lede: "The product’s Drug Facts or Supplement Facts panel is the dose. A kitchen teaspoon is not.",
      cards: [
        {
          title: "Find the husk grams",
          body: "Write the product name and grams of psyllium husk per labeled serving. Ignore the weight of the whole flavored scoop if those numbers differ.",
          graphic: "snapshot",
        },
        {
          title: "Water first, then stir",
          body: "Use at least 8 fl oz of water or another thin liquid per powder dose. Stir and drink promptly so it does not set in the glass.",
          graphic: "salt",
        },
        {
          title: "Space oral medicines",
          body: "Gel-forming fiber can slow or bind other pills. A common label instruction is to take other oral medicines two hours before or after. Ask a pharmacist for your list.",
          graphic: "office",
        },
        {
          title: "Stop for stuck or breathless",
          body: "Trouble swallowing, chest pain, vomiting, or breathing difficulty after a dose is urgent care, not “more water later.” People with a known blockage, swallowing trouble, or a fluid restriction need a personal plan first.",
          graphic: "organ",
        },
      ],
    },
    {
      type: "chart",
      title: "What the 10 g trials were measuring",
      id: "psyllium-chart",
      lede: "The review average versus a teaching 0 mg/dL change if the powder never gets taken.",
      chart: {
        aria: `Bar chart of LDL change: 0 milligrams per deciliter with no psyllium, ${LDL_DROP} milligrams per deciliter with about 10 grams a day in trials.`,
        unit: "mg/dL LDL (review average)",
        max: 16,
        bars: [
          { label: "No psyllium", value: 0, display: "0" },
          { label: "~10 g a day", value: LDL_DROP, display: String(LDL_DROP) },
        ],
        footnote: `[Jovanovski et al., 2018](${JOVANOVSKI_URL}). Group difference over weeks, not a promise for one person.`,
      },
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "psyllium-questions",
      items: [
        "Is powder, capsules, or food fiber the safer start for me?",
        "How should I space this from my other medicines?",
        "What swallowing or gut problems rule this out?",
        "When should we recheck LDL?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "psyllium-challenges",
      items: [
        { slug: "psyllium-10g-a-day", name: "Psyllium Husk 5-10 Grams", trials: "about 13 mg/dL at about 10 g/day · Jovanovski et al., 2018" },
        { slug: "oats-every-morning", name: "Eat More Oats or Barley", trials: "7–10 mg/dL at ≥3 g oat beta-glucan/day · Ho 2016 and Whitehead 2014" },
        { slug: "try-the-portfolio-diet", name: "Try the Portfolio Diet", trials: "about 17% · Chiavaroli et al., 2018" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Jovanovski et al., Psyllium and LDL, Am J Clin Nutr 2018", url: JOVANOVSKI_URL },
    { label: "DailyMed, U.S. psyllium powder label directions and warnings", url: DAILYMED_PSYLLIUM_URL },
  ],
};
