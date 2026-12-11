import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
} from "../../bp/evidence.ts";
import {
  AHA_SODIUM_URL,
  CIR_2025_URL,
  FDA_SODIUM_URL,
  GUIDELINE_2017_URL,
  HARNACK_URL,
  UPDATED,
} from "./common.ts";
import type { GuideSpec } from "./types.ts";

const COMBO_USUAL = 1200;
const COMBO_SWAP = 640;
const COMBO_SAVE = COMBO_USUAL - COMBO_SWAP;

export const orderLowerSodiumMeal: GuideSpec = {
  slug: "order-a-lower-sodium-meal-you-still-look-forward-to",
  title: "Order a lower-sodium meal you still look forward to",
  section: "diet",
  condition: "blood_pressure",
  actionType: "start_mission",
  actionTarget: "cut-sodium",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: String(COMBO_SAVE),
  heroUnit: "mg",
  heroSide: "teaching example: sodium saved by swapping a 1,200 mg combo for a 640 mg order you would still eat",
  meaningTitle: "The whole ticket matters, not one “healthy” side",
  meaning: [
    `If lunches come from a counter, a plan that only works in your own kitchen misses most of the week. In 450 US adults, **70.9%** of sodium was added outside the home ([Harnack et al., Circulation 2017](${HARNACK_URL})). Chain restaurants that post nutrition facts let you add the main, bread, sauce, and side. Independent kitchens often will not post numbers. You can still ask what is already seasoned and which sauces can come on the side.`,
    `The [FDA Daily Value](${FDA_SODIUM_URL}) for sodium is **2,300 mg**. A 20% Daily Value serving is **460 mg** and counts as high. The [American Heart Association](${AHA_SODIUM_URL}) still treats **1,500 mg** as an ideal for most adults. The [${GUIDELINE_SHORT}](${CIR_2025_URL}) keeps less sodium in core lifestyle care. Background: [Sodium, potassium, and your blood pressure](/learn/sodium-and-blood-pressure).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "Four moves that work at a counter",
      id: "order-moves",
      lede: "Keep the part of the order you actually came for. Change the extras that dump milligrams.",
      cards: [
        {
          title: "Add the whole ticket",
          body: "An entrée number often leaves out the dressing packet, cheese, bacon, and combo side. Search the exact name and size when a chain posts facts.",
          graphic: "salt",
        },
        {
          title: "Sauce on the side",
          body: "Ask for dressing, gravy, and salty condiments separately. You still get the taste. You control how much lands on the plate.",
          graphic: "produce",
        },
        {
          title: "One swap, not a new cuisine",
          body: "Keep the toasted bread and mustard. Change cured meat, skip an extra cheese slice, or take fruit instead of chips.",
          graphic: "snapshot",
        },
        {
          title: "Unsalted sides beat “healthy” salty sides",
          body: "A salad can out-salt fries once the dressing is included. If there are no numbers, ask whether the vegetables are cooked in salted butter or broth.",
          graphic: "office",
        },
      ],
    },
    {
      type: "table",
      title: "Worked example: one usual combo",
      id: "order-example",
      lede: "Teaching milligrams so you can see the arithmetic. Real chains post their own facts.",
      table: {
        columns: ["Piece", "Usual order (teaching)", "Swap (teaching)"],
        rows: [
          ["Main", "720 mg", "480 mg"],
          ["Side", "380 mg", "80 mg"],
          ["Sauce / extra", "100 mg", "80 mg"],
          ["Ticket total", `${COMBO_USUAL} mg`, `${COMBO_SWAP} mg`],
        ],
        footnote: `Teaching example only. Saving ${COMBO_SAVE} mg at one meal is a piece of the 1,000 mg daily cut that averaged about 5–6 mm Hg systolic when blood pressure was already high ([2017 ACC/AHA](${GUIDELINE_2017_URL})).`,
      },
    },
    {
      type: "chart",
      title: "The ticket, not the slogan",
      id: "order-chart",
      lede: "Each bar is the teaching combo total.",
      chart: {
        aria: `Bar chart of teaching restaurant tickets: ${COMBO_USUAL} milligrams usual order, ${COMBO_SWAP} milligrams swapped order, ${COMBO_SAVE} milligrams saved.`,
        unit: "mg sodium (teaching ticket)",
        max: 1300,
        bars: [
          { label: "Usual combo", value: COMBO_USUAL, display: String(COMBO_USUAL) },
          { label: "Swapped combo", value: COMBO_SWAP, display: String(COMBO_SWAP) },
          { label: "Saved", value: COMBO_SAVE, display: String(COMBO_SAVE) },
        ],
        footnote: "Teaching numbers, not a restaurant’s posted facts. Use the chain’s page for the item you actually order.",
      },
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "order-questions",
      items: [
        "Which weekday meal away from home is the best first swap?",
        "If a restaurant will not post sodium, what questions should I still ask?",
        "How many milligrams saved in a typical day would you count as a real change?",
        "Should I aim at 2,300 mg or closer to 1,500 mg when I eat out often?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "order-challenges",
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
    { label: "Harnack et al., Sources of sodium in US adults, Circulation 2017", url: HARNACK_URL },
    { label: "U.S. Food and Drug Administration, Sodium in your diet", url: FDA_SODIUM_URL },
    { label: "American Heart Association, How much sodium should I eat per day?", url: AHA_SODIUM_URL },
    { label: "Whelton et al., 2017 ACC/AHA High Blood Pressure Guideline, Hypertension 2018", url: GUIDELINE_2017_URL },
  ],
};
