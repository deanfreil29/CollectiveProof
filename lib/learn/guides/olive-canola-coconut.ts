import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../ldl/evidence.ts";
import { ESTRUCH_PREDIMED_URL, MARTINEZ_GONZALEZ_URL, SACKS_SATFAT_AHA_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

export const oliveCanolaCoconut: GuideSpec = {
  slug: "olive-canola-or-coconut-pick-a-cooking-fat-for-the-job",
  title: "Olive, canola, or coconut: pick a cooking fat for the job",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "olive-oil-for-butter",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: "30%",
  heroUnit: "",
  heroSide: "relative drop in major cardiovascular events with a Mediterranean pattern plus extra-virgin olive oil versus a reduced-fat control in PREDIMED",
  meaningTitle: "The fatty-acid mix is the chemistry. The bottle is just the delivery.",
  meaning: [
    `Fats differ by how many of their fatty acids are **saturated, monounsaturated, or polyunsaturated**. Extra-virgin olive oil is mostly monounsaturated. Canola (rapeseed) oil is a mix of monounsaturated and polyunsaturated fat with little saturated fat. Coconut oil is mostly saturated fat. The [2017 AHA advisory](${SACKS_SATFAT_AHA_URL}) treats coconut oil like other saturated fats for LDL.`,
    `In the republished PREDIMED trial, a Mediterranean pattern with extra-virgin olive oil cut major cardiovascular events by about **30%** versus a reduced-fat control (hazard ratio 0.69) among people at high risk who did not yet have a heart attack ([Estruch et al., NEJM 2018](${ESTRUCH_PREDIMED_URL})). That is a food-pattern trial, not a tablespoon-of-oil contest. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) still treats unsaturated oils as part of lipid care. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "table",
      title: "What each fat is for",
      id: "oil-jobs",
      lede: "Pick the fat for the temperature and the fatty-acid mix, not the marketing word “natural.”",
      table: {
        columns: ["Fat", "Mostly made of", "A practical job"],
        rows: [
          ["Extra-virgin olive oil", "Monounsaturated", "Salads, finishing, gentle cooking. Core oil in PREDIMED."],
          ["Canola / rapeseed", "Mono- plus polyunsaturated", "Everyday sauté and baking when you want a neutral taste."],
          ["Coconut oil", "Saturated", "A flavor fat. It is not an LDL-lowering swap for butter."],
          ["Butter / ghee", "Saturated", "The fat the olive-oil challenge is meant to replace at the table."],
        ],
        footnote: `PREDIMED used extra-virgin olive oil in a Mediterranean pattern ([Estruch et al., 2018](${ESTRUCH_PREDIMED_URL})). Coconut oil raises LDL similarly to other saturated fats in the [2017 AHA advisory](${SACKS_SATFAT_AHA_URL}).`,
      },
    },
    {
      type: "chart",
      title: "PREDIMED primary events",
      id: "oil-chart",
      lede: "Relative remaining risk of heart attack, stroke, or cardiovascular death versus the reduced-fat control.",
      chart: {
        aria: "Bar chart of remaining event risk in PREDIMED: 100 percent in the reduced-fat control, 69 percent with Mediterranean diet plus extra-virgin olive oil.",
        unit: "% remaining major CVD events vs control",
        max: 100,
        bars: [
          { label: "Reduced-fat control", value: 100, display: "100%" },
          { label: "Med + EVOO", value: 69, display: "69%" },
        ],
        footnote: `Hazard ratio 0.69 in [Estruch et al., NEJM 2018](${ESTRUCH_PREDIMED_URL}). The original 2013 paper was retracted and republished with corrected randomization. This is a pattern, not a license to drink oil.`,
      },
    },
    {
      type: "cards",
      title: "How to use the bottle",
      id: "oil-use",
      lede: "A tablespoon replacing butter is the swap. Pouring oil on an already fried plate is not.",
      cards: [
        {
          title: "Replace, do not add",
          body: "The LDL arithmetic in the AHA advisory is replacement of saturated fat. Extra oil on top of butter is more calories, not the trial.",
          graphic: "produce",
        },
        {
          title: "Smoke point is not LDL",
          body: "A high smoke point does not make coconut oil heart-healthy. Fatty-acid mix still drives the LDL change.",
          graphic: "salt",
        },
        {
          title: "Nuts and fish still count",
          body: "PREDIMED’s other arm used mixed nuts. The pattern included vegetables, fruit, legumes, and fish ([Martínez-González, Circulation 2015](${MARTINEZ_GONZALEZ_URL})).",
          graphic: "snapshot",
        },
        {
          title: "Keep prescribed medicines",
          body: "Oil swaps do not replace a statin you were told to take.",
          graphic: "office",
        },
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "oil-questions",
      items: [
        "Which fat on my usual plate should I replace first?",
        "Is extra-virgin olive oil, canola, or both a better fit for how I cook?",
        "How does this sit next to a Mediterranean or DASH pattern?",
        "When should we recheck LDL?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "oil-challenges",
      items: [
        { slug: "olive-oil-for-butter", name: "Swap Butter for Olive Oil", trials: "about 7 mg/dL · Sacks et al., 2017" },
        { slug: "mediterranean-diet", name: "Mediterranean Diet", trials: "HR 0.69 · PREDIMED 2018" },
        { slug: "handful-of-nuts-daily", name: "Handful of Nuts Daily", trials: "about 5 mg/dL · Del Gobbo et al., 2015" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Estruch et al., PREDIMED, N Engl J Med 2018", url: ESTRUCH_PREDIMED_URL },
    { label: "Sacks et al., Dietary fats and cardiovascular disease, Circulation 2017", url: SACKS_SATFAT_AHA_URL },
    { label: "Martínez-González et al., Mediterranean diet and cardiovascular health, Circulation 2015", url: MARTINEZ_GONZALEZ_URL },
  ],
};
