import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../ldl/evidence.ts";
import { CHIAVAROLI_URL, DELGOBBO_URL, HO_OATS_URL, JOVANOVSKI_URL, RAS_STEROL_URL, UPDATED, WHITEHEAD_URL } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const PORTFOLIO_PCT = 17;

export const portfolioDiet: GuideSpec = {
  slug: "the-portfolio-diet-four-ways-to-work-on-ldl",
  title: "The Portfolio diet: four ways to work on LDL",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "try-the-portfolio-diet",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: `${PORTFOLIO_PCT}%`,
  heroUnit: "",
  heroSide: "typical LDL drop in free-living Portfolio diet trials versus a comparison diet",
  meaningTitle: "Four food groups, not a branded box",
  meaning: [
    `The Portfolio diet stacks four LDL-lowering foods: **gel-forming fiber** (oats, barley, beans, psyllium), **plant sterols**, **nuts**, and **soy or other plant protein**. In a systematic review of randomized trials, that pattern **added to a low-saturated-fat diet in people with high cholesterol** lowered LDL by about **${PORTFOLIO_PCT}%** (0.73 mmol/L, about 28 mg/dL) versus comparison diets ([Chiavaroli et al., Prog Cardiovasc Dis 2018](${CHIAVAROLI_URL})). Those two figures are the same result. Metabolic-ward studies that supplied all the food found larger drops. Real kitchens land closer to the ${PORTFOLIO_PCT}% figure.`,
    `You do not need all four pillars at every meal. You do need a day’s total that looks like the trial targets: about 20 g viscous fiber, about 2 g plant sterols, about 45 g nuts, and about 45 g plant protein from soy or beans. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) still treats food pattern as part of lipid care. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "The four pillars",
      id: "portfolio-pillars",
      lede: "Each pillar has its own trials. The Portfolio stacks them.",
      cards: [
        {
          title: "Gel-forming fiber",
          body: "Oats, barley, beans, and psyllium. See [soluble fiber](/learn/soluble-fiber-and-ldl), [oats](/learn/do-your-oats-have-enough-beta-glucan), and [psyllium](/learn/taking-psyllium-for-ldl-dose-water-and-timing).",
          graphic: "produce",
        },
        {
          title: "Plant sterols",
          body: "About 2 g from fortified foods. See [Plant sterols](/learn/plant-sterols-and-ldl).",
          graphic: "salt",
        },
        {
          title: "Nuts",
          body: "About 45 g a day of unsalted nuts. See [Nuts and soy](/learn/nuts-and-soy-two-practical-swaps-for-ldl).",
          graphic: "snapshot",
        },
        {
          title: "Soy or beans",
          body: "Plant protein in place of some meat. Tofu, soy milk, and pulses all count.",
          graphic: "office",
        },
      ],
    },
    {
      type: "chart",
      title: "Free-living Portfolio versus no extra pattern",
      id: "portfolio-chart",
      lede: "Percent LDL drop in the Chiavaroli review.",
      chart: {
        aria: `Bar chart of percent LDL drop: 0 percent with no Portfolio pattern, ${PORTFOLIO_PCT} percent in free-living Portfolio trials.`,
        unit: "% lower LDL",
        max: 22,
        bars: [
          { label: "Comparison diet", value: 0, display: "0%" },
          { label: "Portfolio, free-living", value: PORTFOLIO_PCT, display: `${PORTFOLIO_PCT}%` },
        ],
        footnote: `[Chiavaroli et al., 2018](${CHIAVAROLI_URL}). Not a promise that four foods replace a statin.`,
      },
    },
    {
      type: "table",
      title: "Why the pieces are not a mystery",
      id: "portfolio-parts",
      lede: "Each pillar’s own evidence is cited on its page. This table is a map.",
      table: {
        columns: ["Pillar", "A number you can look up", "Source"],
        rows: [
          ["Psyllium ~10 g", "about 13 mg/dL LDL", `[Jovanovski 2018](${JOVANOVSKI_URL})`],
          ["Oat β-glucan ≥3 g", "7–10 mg/dL LDL", `[Ho 2016](${HO_OATS_URL}); [Whitehead 2014](${WHITEHEAD_URL})`],
          ["Nuts ~1 oz", "about 5 mg/dL LDL", `[Del Gobbo 2015](${DELGOBBO_URL})`],
          ["Sterols ~2 g", "about 8% LDL", `[Ras 2014](${RAS_STEROL_URL})`],
        ],
        footnote: "These are separate study averages. They do not add as 13 + 10 + 5 + 8% in one person. The Portfolio trials measured the stacked pattern.",
      },
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "portfolio-questions",
      items: [
        "Which one pillar should I add first?",
        "Is a full Portfolio pattern realistic with my cooking and budget?",
        "How does this sit next to a statin or ezetimibe?",
        "When should we recheck LDL?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "portfolio-challenges",
      items: [
        { slug: "try-the-portfolio-diet", name: "Try the Portfolio Diet", trials: "about 17% · Chiavaroli et al., 2018" },
        { slug: "psyllium-10g-a-day", name: "Psyllium Husk 5-10 Grams", trials: "about 13 mg/dL at about 10 g/day · Jovanovski et al., 2018" },
        { slug: "plant-sterols-2g-a-day", name: "Eat More Plant Sterols", trials: "about 8% · Ras et al., 2014" },
        { slug: "handful-of-nuts-daily", name: "Handful of Nuts Daily", trials: "about 5 mg/dL · Del Gobbo et al., 2015" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Chiavaroli et al., Portfolio dietary pattern and LDL, Prog Cardiovasc Dis 2018", url: CHIAVAROLI_URL },
    { label: "Jovanovski et al., Psyllium and LDL, Am J Clin Nutr 2018", url: JOVANOVSKI_URL },
    { label: "Ho et al., Oat beta-glucan, Br J Nutr 2016", url: HO_OATS_URL },
    { label: "Whitehead et al., Oat beta-glucan, Am J Clin Nutr 2014", url: WHITEHEAD_URL },
    { label: "Del Gobbo et al., Nuts and lipids, Am J Clin Nutr 2015", url: DELGOBBO_URL },
    { label: "Ras et al., Plant sterols and LDL, Br J Nutr 2014", url: RAS_STEROL_URL },
  ],
};
