import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../ldl/evidence.ts";
import { JEE_COFFEE_URL, UPDATED, URGESET_AJCN_URL, URGESET_JRSM_URL } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const CAFESTOL_PER_10MG_MMOL = 0.13;
const BOILED_FIVE_CUPS_MMOL = 0.2;
const LDL_MMOL_DIVISOR = 38.67;
const BOILED_MG = Math.round(BOILED_FIVE_CUPS_MMOL * LDL_MMOL_DIVISOR);

export const whyFrenchPressCoffee: GuideSpec = {
  slug: "why-french-press-coffee-raises-ldl",
  title: "Coffee and LDL: does your brew pass through paper?",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "switch-to-filtered-coffee",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: String(BOILED_MG),
  heroUnit: "mg/dL",
  heroSide: `about ${BOILED_FIVE_CUPS_MMOL} mmol/L higher cholesterol predicted from five 150 mL cups a day of boiled coffee, from its cafestol content`,
  meaningTitle: "The paper filter is the intervention. Caffeine is not.",
  meaning: [
    `Coffee beans contain oily diterpenes, mainly **cafestol and kahweol**. They raise LDL when they stay in the cup. A paper filter traps most of them. A French press, Turkish or Greek coffee, and Scandinavian boiled coffee leave more in the drink. Instant coffee is also low in diterpenes.`,
    `Every **10 mg of cafestol** raises serum cholesterol by about **${CAFESTOL_PER_10MG_MMOL} mmol/L**. Five 150 mL cups of Scandinavian boiled coffee supply about **15 mg of cafestol**, a predicted rise of about **${BOILED_FIVE_CUPS_MMOL} mmol/L** ([Urgert and Katan, J R Soc Med 1996](${URGESET_JRSM_URL})). Conversion: cholesterol mg/dL ≈ mmol/L × ${LDL_MMOL_DIVISOR}, so ${BOILED_FIVE_CUPS_MMOL} mmol/L is about **${BOILED_MG} mg/dL**. French press (plunger-pot) coffee sits in the same unfiltered family. A later trial showed cafestol, not kahweol, does most of the lipid-raising ([Urgert et al., Am J Clin Nutr 1997](${URGESET_AJCN_URL})). Decaf can still raise LDL if it is unfiltered. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) still treats food pattern as part of lipid care. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "Which brew keeps the oils in the cup",
      id: "coffee-brew",
      lede: "Serving size still matters. A small espresso is not five boiled cups. A large French-press mug, every day, is closer to the trial.",
      cards: [
        {
          title: "Paper drip or pour-over",
          body: "The filter holds back most cafestol. This is the switch in the coffee challenge.",
          graphic: "snapshot",
        },
        {
          title: "French press and boiled coffee",
          body: "Metal mesh and no filter leave diterpenes in the pot. Daily large servings are the LDL problem, not one café treat.",
          graphic: "salt",
        },
        {
          title: "Espresso and moka",
          body: "These contain diterpenes, but a 1–2 oz serving is smaller than a boiled mug. Total cups still add up.",
          graphic: "office",
        },
        {
          title: "Instant",
          body: "Instant is typically low in cafestol. It is a practical swap if you do not want a paper cone.",
          graphic: "produce",
        },
      ],
    },
    {
      type: "chart",
      title: "Boiled versus filtered, five cups a day",
      id: "coffee-chart",
      lede: "Teaching display of the Urgert boiled-coffee cholesterol difference.",
      chart: {
        aria: `Bar chart of cholesterol change: 0 milligrams per deciliter with paper-filtered coffee, about ${BOILED_MG} milligrams per deciliter with five cups of boiled coffee.`,
        unit: "mg/dL cholesterol (trial difference)",
        max: 24,
        bars: [
          { label: "Paper-filtered", value: 0, display: "0" },
          { label: "Boiled, 5 cups", value: BOILED_MG, display: String(BOILED_MG) },
        ],
        footnote: `[Urgert and Katan, 1996](${URGESET_JRSM_URL}): ${BOILED_FIVE_CUPS_MMOL} mmol/L × ${LDL_MMOL_DIVISOR} ≈ ${BOILED_MG} mg/dL for five boiled cups. French press is unfiltered in the same family.`,
      },
    },
    {
      type: "callout",
      title: "Caffeine is a separate question",
      id: "coffee-caffeine",
      kind: "green",
      paragraphs: [
        `Switching the filter does not change caffeine much. If coffee disturbs sleep, palpitations, or blood pressure, that is a dose-and-timing conversation, not a cafestol conversation.`,
        `Keep taking prescribed lipid medicines. A brew swap is an add-on.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "coffee-questions",
      items: [
        "Is my usual brew closer to filtered, French press, or espresso?",
        "Should I change the filter, the number of cups, or both?",
        "Does coffee timing matter for my blood pressure or sleep?",
        "When should we recheck LDL?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "coffee-challenges",
      items: [
        { slug: "switch-to-filtered-coffee", name: "Filtered or Instant Coffee", trials: "cafestol · Urgert et al., 1997" },
        { slug: "olive-oil-for-butter", name: "Swap Butter for Olive Oil", trials: "about 7 mg/dL · Sacks et al., 2017" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Urgert and Katan, The cholesterol-raising factor from coffee beans, J R Soc Med 1996", url: URGESET_JRSM_URL },
    { label: "Urgert et al., Cafestol versus kahweol, Am J Clin Nutr 1997", url: URGESET_AJCN_URL },
    { label: "Coffee consumption and plasma lipids (AJCN 2020 evidence summary)", url: JEE_COFFEE_URL },
  ],
};
