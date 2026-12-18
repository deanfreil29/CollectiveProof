import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../ldl/evidence.ts";
import {
  BROWN_FIBER_URL,
  CIR_2026_LIPIDS_URL,
  HA_PULSES_URL,
  HO_OATS_URL,
  JOVANOVSKI_URL,
  UPDATED,
  WHITEHEAD_URL,
} from "./common.ts";
import type { GuideSpec } from "./types.ts";

const PSYLLIUM_MG = 13;
const OATS_MG_LOW = 7;
const OATS_MG_HIGH = 10;
const BEANS_MMOL = 0.17;
const BEANS_MG = Math.round(BEANS_MMOL * 38.67);

export const solubleFiberAndLdl: GuideSpec = {
  slug: "soluble-fiber-and-ldl",
  title: "How soluble fiber can lower LDL",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "psyllium-10g-a-day",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: String(PSYLLIUM_MG),
  heroUnit: "mg/dL",
  heroSide: "typical LDL drop from about 10 g a day of psyllium in a review of randomized trials",
  meaningTitle: "Gel-forming fiber is the piece with the LDL trials",
  meaning: [
    `Dietary fiber is the part of plant food the small intestine does not fully digest. Some fiber adds bulk. Some feeds gut bacteria. **Viscous, gel-forming soluble fiber** is the type with the clearest LDL trials. The gel binds bile acids in the gut. The liver uses cholesterol to replace those bile acids, and circulating LDL can fall ([Brown et al., Am J Clin Nutr 1999](${BROWN_FIBER_URL})).`,
    `A 2018 review of randomized psyllium trials found about **${PSYLLIUM_MG} mg/dL** lower LDL at a typical study dose of about 10 g a day ([Jovanovski et al., 2018](${JOVANOVSKI_URL})). Oat beta-glucan at **3 g a day or more** lowered LDL by about **7 to 10 mg/dL** ([Ho et al., 2016](${HO_OATS_URL}) 0.19 mmol/L; [Whitehead et al., 2014](${WHITEHEAD_URL}) 0.25 mmol/L). One extra daily serving of pulses lowered LDL by about **0.17 mmol/L (about ${BEANS_MG} mg/dL)** ([Ha et al., 2014](${HA_PULSES_URL})). The [${GUIDELINE_SHORT}](${CIR_2026_LIPIDS_URL}) still treats diet pattern as part of lipid care. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "Not every “high fiber” box is the same trial",
      id: "fiber-kinds",
      lede: "Total fiber grams on a label mix several fibers. Match the ingredient to the study when LDL is the goal.",
      cards: [
        {
          title: "Psyllium husk",
          body: `About 10 g a day of the husk, mixed with water, is the dose behind the ${PSYLLIUM_MG} mg/dL figure. Flavored scoops often weigh more than the husk inside them.`,
          graphic: "produce",
        },
        {
          title: "Oat and barley beta-glucan",
          body: "The trial target is at least 3 g of oat beta-glucan, not 3 g of total cereal fiber. See [Do your oats have enough beta-glucan?](/learn/do-your-oats-have-enough-beta-glucan).",
          graphic: "salt",
        },
        {
          title: "Beans and lentils",
          body: `One extra serving a day is the pulse-trial unit. Start smaller if your gut is unused to beans. See [A scoop of beans for LDL](/learn/a-scoop-of-beans-for-ldl-without-rushing-your-gut).`,
          graphic: "snapshot",
        },
        {
          title: "Wheat bran is a different job",
          body: "Insoluble cereal fiber helps stool bulk. It is not a substitute for the gel-forming fibers in the LDL reviews.",
          graphic: "office",
        },
      ],
    },
    {
      type: "chart",
      title: "Three gel-forming examples, side by side",
      id: "fiber-chart",
      lede: "Average LDL drops from the reviews cited here. They are not stacked in one person as 13 + 7–10 + 7.",
      chart: {
        aria: `Bar chart of LDL drops: ${PSYLLIUM_MG} milligrams per deciliter from psyllium, ${OATS_MG_LOW} to ${OATS_MG_HIGH} from oat beta-glucan, ${BEANS_MG} from an extra daily serving of pulses.`,
        unit: "mg/dL lower LDL (review averages)",
        max: 16,
        bars: [
          { label: "Psyllium ~10 g", value: PSYLLIUM_MG, display: String(PSYLLIUM_MG) },
          { label: "Oat β-glucan ≥3 g", value: (OATS_MG_LOW + OATS_MG_HIGH) / 2, display: `${OATS_MG_LOW}–${OATS_MG_HIGH}` },
          { label: "Pulses +1 serving", value: BEANS_MG, display: String(BEANS_MG) },
        ],
        footnote: `[Jovanovski 2018](${JOVANOVSKI_URL}); [Ho 2016](${HO_OATS_URL}) 0.19 mmol/L ≈ ${OATS_MG_LOW} mg/dL; [Whitehead 2014](${WHITEHEAD_URL}) 0.25 mmol/L ≈ ${OATS_MG_HIGH} mg/dL; [Ha 2014](${HA_PULSES_URL}) 0.17 mmol/L ≈ ${BEANS_MG} mg/dL using × 38.67.`,
      },
    },
    {
      type: "callout",
      title: "Water, swallowing, and medicines",
      id: "fiber-safety",
      kind: "green",
      paragraphs: [
        `Powdered gel-forming fiber needs a full glass of liquid. Do not swallow it dry. People with swallowing trouble, a bowel blockage, or a tight fluid limit need a personal plan first. Space oral medicines by about two hours unless your clinician says otherwise. See [Taking psyllium for LDL](/learn/taking-psyllium-for-ldl-dose-water-and-timing).`,
        `Keep taking prescribed lipid medicines. Fiber is an add-on, not a replacement for a statin you were told to take.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "fiber-questions",
      items: [
        "Which gel-forming fiber is the safest first step for me?",
        "Should I change food, a powder, or both?",
        "How will we know it worked on my next lipid panel?",
        "Do I need to space this from my other medicines?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "fiber-challenges",
      items: [
        { slug: "psyllium-10g-a-day", name: "Psyllium Husk 5-10 Grams", trials: "about 13 mg/dL at about 10 g/day · Jovanovski et al., 2018" },
        { slug: "oats-every-morning", name: "Eat More Oats or Barley", trials: "7–10 mg/dL at ≥3 g oat beta-glucan/day · Ho 2016 and Whitehead 2014" },
        { slug: "add-a-scoop-of-beans", name: "Add a Scoop of Beans", trials: "about 7 mg/dL · Ha et al., 2014" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Brown et al., Cholesterol-lowering effects of dietary fiber, Am J Clin Nutr 1999", url: BROWN_FIBER_URL },
    { label: "Jovanovski et al., Psyllium and LDL, Am J Clin Nutr 2018", url: JOVANOVSKI_URL },
    { label: "Ho et al., Oat beta-glucan and LDL, Br J Nutr 2016", url: HO_OATS_URL },
    { label: "Whitehead et al., Oat beta-glucan and cholesterol, Am J Clin Nutr 2014", url: WHITEHEAD_URL },
    { label: "Ha et al., Pulses and LDL, CMAJ 2014", url: HA_PULSES_URL },
  ],
};
