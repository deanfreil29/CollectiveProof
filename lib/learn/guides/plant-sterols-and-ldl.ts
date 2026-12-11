import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../ldl/evidence.ts";
import { FDA_STEROL_URL, RAS_STEROL_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const STEROL_G = 2;
const STEROL_PCT = 8;
const STEROL_3G_PCT = 12;

export const plantSterolsAndLdl: GuideSpec = {
  slug: "plant-sterols-and-ldl",
  title: "Plant sterols: read the promise and the portion",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "plant-sterols-2g-a-day",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: `${STEROL_PCT}%`,
  heroUnit: "",
  heroSide: `typical LDL drop at about ${STEROL_G} g a day of plant sterols or stanols in a meta-analysis of trials`,
  meaningTitle: "The labeled milligrams have to add up to grams",
  meaning: [
    `Plant sterols and stanols are compounds in vegetable oils, nuts, and fortified spreads. They compete with cholesterol for absorption in the gut. A meta-analysis found about **${STEROL_PCT}%** lower LDL at **${STEROL_G} g a day**, and about **${STEROL_3G_PCT}%** at 3 g a day, with little extra benefit above that ([Ras et al., Br J Nutr 2014](${RAS_STEROL_URL})).`,
    `A U.S. health-claim notice for phytosterols is tied to a daily amount in the region of **2 g**, split with meals ([FDA phytosterols health-claim notice](${FDA_STEROL_URL})). Ordinary fruit and vegetables do not supply 2 g. You need a fortified spread, yogurt drink, or labeled supplement and you need to add the labeled milligrams. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) still treats food pattern as part of lipid care. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "table",
      title: "Teaching arithmetic to 2 g",
      id: "sterol-math",
      lede: "Labels often list milligrams per serving. 2,000 mg is 2 g.",
      table: {
        columns: ["Labeled serving", "Teaching count to 2 g"],
        rows: [
          ["800 mg sterols", "three servings (2,400 mg)"],
          ["1,000 mg (1 g)", "two servings"],
          ["2,000 mg (2 g)", "one serving if the label truly says 2 g"],
        ],
        footnote: `Teaching examples. Add the labeled plant sterol or stanol milligrams from the products you actually eat. [Ras et al., 2014](${RAS_STEROL_URL}) used gram doses, not “a buttery spread” as a slogan.`,
      },
    },
    {
      type: "chart",
      title: "Dose and LDL in the Ras meta-analysis",
      id: "sterol-chart",
      lede: "Percent LDL drop at 2 g and 3 g a day.",
      chart: {
        aria: `Bar chart of percent LDL drop from plant sterols: ${STEROL_PCT} percent at 2 grams a day, ${STEROL_3G_PCT} percent at 3 grams a day.`,
        unit: "% lower LDL",
        max: 14,
        bars: [
          { label: `${STEROL_G} g a day`, value: STEROL_PCT, display: `${STEROL_PCT}%` },
          { label: "3 g a day", value: STEROL_3G_PCT, display: `${STEROL_3G_PCT}%` },
        ],
        footnote: `[Ras et al., Br J Nutr 2014](${RAS_STEROL_URL}). Little additional average LDL lowering was seen above about 3 g.`,
      },
    },
    {
      type: "cards",
      title: "How to use a fortified food",
      id: "sterol-how",
      lede: "Take them with a meal that contains some fat. A dry pill on an empty stomach is a weaker match for the trials.",
      cards: [
        {
          title: "Read milligrams, add them up",
          body: "Two “heart health” products can still leave you at 0.8 g. Write the milligrams until they reach about 2,000.",
          graphic: "snapshot",
        },
        {
          title: "With a meal",
          body: "Sterols work in the gut while food cholesterol is being absorbed. Pair the serving with breakfast or dinner.",
          graphic: "produce",
        },
        {
          title: "Sitosterolemia is a stop",
          body: "People with sitosterolemia should not take extra plant sterols. Ask if you have that rare diagnosis.",
          graphic: "organ",
        },
        {
          title: "Not a statin replacement",
          body: "Keep taking prescribed lipid medicines. Sterols are a Portfolio piece, not a substitute for a drug you were told to take.",
          graphic: "office",
        },
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "sterol-questions",
      items: [
        "Is a fortified spread or yogurt drink a sensible add-on for me?",
        "Do I have sitosterolemia or another reason to avoid extra sterols?",
        "How should this sit next to a statin or ezetimibe?",
        "When should we recheck LDL?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "sterol-challenges",
      items: [
        { slug: "plant-sterols-2g-a-day", name: "Eat More Plant Sterols", trials: "about 8% · Ras et al., 2014" },
        { slug: "try-the-portfolio-diet", name: "Try the Portfolio Diet", trials: "about 17% · Chiavaroli et al., 2018" },
        { slug: "psyllium-10g-a-day", name: "Psyllium Husk Challenge", trials: "about 13 mg/dL · Jovanovski et al., 2018" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Ras et al., Plant sterols and LDL, Br J Nutr 2014", url: RAS_STEROL_URL },
    { label: "U.S. Food and Drug Administration, phytosterols health-claim notice", url: FDA_STEROL_URL },
  ],
};
