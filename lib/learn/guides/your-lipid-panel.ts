import {
  displayedPercentile,
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
  LDL_MMOL_DIVISOR,
  NCHS_URL,
} from "../../ldl/evidence.ts";
import type { GuideSpec } from "./types.ts";

const EXAMPLE_TOTAL = 210;
const EXAMPLE_HDL = 60;
const EXAMPLE_TG = 110;
const EXAMPLE_VLDL = EXAMPLE_TG / 5;
const EXAMPLE_LDL = EXAMPLE_TOTAL - EXAMPLE_HDL - EXAMPLE_VLDL;
const EXAMPLE_NON_HDL = EXAMPLE_TOTAL - EXAMPLE_HDL;
const EXAMPLE_PERCENTILE = displayedPercentile(EXAMPLE_LDL);

const NORDESTGAARD_URL = "https://doi.org/10.1093/eurheartj/ehw152";
const MARTIN_URL = "https://doi.org/10.1001/jama.2013.280532";
const SAMPSON_URL = "https://doi.org/10.1001/jamacardio.2020.0013";
const FRIEDEWALD_URL = "https://pubmed.ncbi.nlm.nih.gov/4337382/";
const GUIDELINE_2018_URL = "https://doi.org/10.1161/CIR.0000000000000625";
const PSYLLIUM_URL = "https://pubmed.ncbi.nlm.nih.gov/30239559/";
const OATS_URL = "https://pubmed.ncbi.nlm.nih.gov/25411276/";
const HO_OATS_URL = "https://pubmed.ncbi.nlm.nih.gov/27724985/";
const PORTFOLIO_URL = "https://pubmed.ncbi.nlm.nih.gov/29807048/";
const TG_MMOL = 88.57;

export const yourLipidPanel: GuideSpec = {
  slug: "your-lipid-panel-decoded",
  title: "How to read your cholesterol panel",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "psyllium-10g-a-day",
  kicker: `Last updated Dec 10, 2026 · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: String(EXAMPLE_NON_HDL),
  heroUnit: "mg/dL",
  heroSide: `example non-HDL: total ${EXAMPLE_TOTAL} minus HDL ${EXAMPLE_HDL}`,
  meaningTitle: "What a lipid panel is actually reporting",
  meaning: [
    `A lipid panel measures several fats carried in blood. In the United States the units are usually milligrams per deciliter (mg/dL), the units used in the [${GUIDELINE_SHORT}](${GUIDELINE_URL}). If the lab used millimoles per liter, multiply cholesterol by ${LDL_MMOL_DIVISOR} and triglycerides by ${TG_MMOL} to get mg/dL (standard SI conversion: cholesterol molecular weight 386.7, triglycerides 885.7). Compare two reports only when the line and the units match.`,
    `Total cholesterol adds together the cholesterol in LDL, HDL, and triglyceride-rich particles. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) treats LDL as the main treatment target, with non-HDL and ApoB as extra checks when the picture is mixed. HDL is not a drug target. For a single-number look-up, see the [LDL page](/ldl), [triglycerides](/tg), [ApoB](/apob), and [HDL](/hdl).`,
  ],
  blocks: [
    {
      type: "table",
      title: "The lines that matter",
      id: "panel-lines",
      lede: "Use this as a map of the report, not as your personal goal. Lab “H” flags do not know whether you have already had a heart attack.",
      table: {
        columns: ["Line", "What it measures", "Why it is on the report"],
        rows: [
          [
            "Total cholesterol",
            "Cholesterol in every particle, added up",
            "A starting sum. Do not compare last year’s total with this year’s LDL.",
          ],
          [
            "LDL-C",
            "Cholesterol inside low-density (apoB) particles",
            `Primary target in the ${GUIDELINE_SHORT}. Often calculated, not measured.`,
          ],
          [
            "HDL-C",
            "Cholesterol inside high-density particles",
            "A risk marker. Raising it with drugs has not cut heart attacks. Not a treatment goal.",
          ],
          [
            "Triglycerides",
            "A different fat used to store and move energy",
            "A meal, alcohol, or diabetes can raise them. Very high values raise pancreatitis risk.",
          ],
          [
            "Non-HDL-C",
            "Total minus HDL",
            "All apoB-containing cholesterol. Useful when triglycerides are high or LDL is calculated.",
          ],
        ],
      },
    },
    {
      type: "stack",
      title: "An example panel, split into pieces",
      id: "panel-stack",
      lede: `Teaching numbers: total ${EXAMPLE_TOTAL}, HDL ${EXAMPLE_HDL}, triglycerides ${EXAMPLE_TG} mg/dL. [Friedewald](${FRIEDEWALD_URL}) estimates VLDL as triglycerides ÷ 5, then LDL as total − HDL − that estimate.`,
      stack: {
        aria: `Stacked bar of an example total cholesterol of ${EXAMPLE_TOTAL} milligrams per deciliter: LDL ${EXAMPLE_LDL}, estimated VLDL ${EXAMPLE_VLDL}, HDL ${EXAMPLE_HDL}.`,
        totalLabel: "mg/dL total cholesterol (example)",
        totalDisplay: String(EXAMPLE_TOTAL),
        segments: [
          { id: "ldl", label: "LDL-C", value: EXAMPLE_LDL, display: `${EXAMPLE_LDL} mg/dL`, tone: "ldl" },
          {
            id: "vldl",
            label: "VLDL estimate (TG ÷ 5)",
            value: EXAMPLE_VLDL,
            display: `${EXAMPLE_VLDL} mg/dL`,
            tone: "vldl",
          },
          { id: "hdl", label: "HDL-C", value: EXAMPLE_HDL, display: `${EXAMPLE_HDL} mg/dL`, tone: "hdl" },
        ],
        footnote: `Non-HDL is the LDL piece plus the VLDL estimate: ${EXAMPLE_LDL} + ${EXAMPLE_VLDL} = ${EXAMPLE_NON_HDL} mg/dL, which is also total minus HDL.`,
      },
    },
    {
      type: "photo",
      photo: {
        src: "/learn/guides/your-lipid-panel-example.jpg",
        alt: "A gold-capped blood tube beside a printed US lipid panel on linen.",
        caption:
          "A lipid panel is a snapshot of circulating fats, not a picture of plaque. Use the numbers on your own report.",
      },
    },
    {
      type: "callout",
      title: "LDL is often calculated",
      id: "panel-friedewald",
      kind: "green",
      paragraphs: [
        `The classic [Friedewald formula](${FRIEDEWALD_URL}) in mg/dL is **LDL-C = total − HDL − (triglycerides ÷ 5)**. In the example, ${EXAMPLE_TOTAL} − ${EXAMPLE_HDL} − (${EXAMPLE_TG} ÷ 5) = **${EXAMPLE_LDL}**. That estimate runs low when triglycerides are high and LDL is already low. Labs may use [Martin–Hopkins](${MARTIN_URL}) or the NIH ([Sampson](${SAMPSON_URL})) equation, or measure LDL directly. If triglycerides are above 400 mg/dL, ask whether the LDL on the slip is measured.`,
      ],
    },
    {
      type: "scale",
      title: "Where this example LDL sits",
      id: "panel-scale",
      lede: `An LDL of ${EXAMPLE_LDL} mg/dL is in the near-optimal band (100–129). Treatment goals in the [${GUIDELINE_SHORT}](${GUIDELINE_URL}) can be tighter than the lab’s reference range.`,
      value: EXAMPLE_LDL,
      currentId: "near-optimal",
    },
    {
      type: "compare",
      title: "Compared with other US adults",
      id: "panel-compare",
      lead: `This example LDL is higher than about ${EXAMPLE_PERCENTILE}% of US adults.`,
      note: `Estimated from the CDC's [NHANES 2015–2018](${NCHS_URL}) survey of adults 20 and older, including people already taking cholesterol medicine.`,
      value: EXAMPLE_LDL,
      percentile: EXAMPLE_PERCENTILE,
    },
    {
      type: "table",
      title: "LDL goal and the matching non-HDL number",
      id: "panel-goals",
      lede: `The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) restored LDL and non-HDL as treatment goals. Non-HDL is typically about 30 mg/dL higher than the LDL goal, a pairing carried forward from the [2018 cholesterol guideline](${GUIDELINE_2018_URL}).`,
      table: {
        columns: ["LDL goal", "Non-HDL goal", "Who it is for (2026 ACC/AHA)"],
        rows: [
          ["Under 100", "Under 130", "Most adults at lower 10-year risk; adults 40–75 with diabetes; anyone with calcium on a heart scan"],
          ["Under 70", "Under 100", "Adults whose 10-year PREVENT risk is 1 in 10 or higher"],
          ["Under 55", "Under 85", "People with heart attack, stroke, or other very-high-risk artery disease"],
        ],
        footnote: `ApoB is the particle count. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) uses it when LDL and non-HDL disagree, or when triglycerides are high. Lipoprotein(a) is a once-in-adulthood test; it is not on a routine panel.`,
      },
    },
    {
      type: "table",
      title: "Points are not the same as percent",
      id: "panel-change",
      lede: "When you compare two tests, write the actual numbers and dates. A pair of labs cannot split a change into food versus medicine.",
      table: {
        columns: ["", "April LDL", "June LDL", "Change"],
        rows: [
          ["mg/dL", "150", "135", "down 15 mg/dL"],
          ["Percent of the starting value", "100%", "90%", "a 10% drop, not 15%"],
        ],
        footnote: `After starting or increasing a cholesterol medicine, the [${GUIDELINE_SHORT}](${GUIDELINE_URL}) commonly rechecks in 4–12 weeks. A food challenge can end before that blood draw; you can still log the later result.`,
      },
    },
    {
      type: "callout",
      title: "Fasting is not always required",
      id: "panel-fasting",
      kind: "green",
      paragraphs: [
        `[Nordestgaard et al., Eur Heart J 2016](${NORDESTGAARD_URL}) concluded that a routine lipid panel can be done without fasting for most people. Triglycerides rise after a meal, so a very high triglyceride result, or a panel used to diagnose a triglyceride disorder, may still need a fasting sample. Follow the instructions on your order. If you ate before a test that was meant to be fasting, tell the lab or your clinician.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "panel-questions",
      items: [
        "Which line should I follow for my goal: LDL, non-HDL, or ApoB?",
        "Is my LDL measured or calculated, and were my triglycerides high enough to matter?",
        "Has lipoprotein(a) been checked at least once?",
        "When should we recheck, and what number would change the plan?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on these numbers",
      id: "panel-challenges",
      items: [
        { slug: "psyllium-10g-a-day", name: "Psyllium Husk 5-10 Grams", trials: "about 13 mg/dL at about 10 g/day · Jovanovski et al., 2018" },
        { slug: "oats-every-morning", name: "Eat More Oats or Barley", trials: "7–10 mg/dL at ≥3 g oat beta-glucan/day · Ho 2016 and Whitehead 2014" },
        { slug: "try-the-portfolio-diet", name: "Try the Portfolio Diet", trials: "about 17% · Chiavaroli et al., 2018" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    {
      label: "Grundy et al., 2018 AHA/ACC Guideline on the Management of Blood Cholesterol, Circulation 2019",
      url: GUIDELINE_2018_URL,
    },
    {
      label: "Nordestgaard et al., Fasting is not routinely required for a lipid profile, Eur Heart J 2016",
      url: NORDESTGAARD_URL,
    },
    { label: "Friedewald et al., Estimation of LDL cholesterol, Clin Chem 1972", url: FRIEDEWALD_URL },
    {
      label: "Martin et al., Comparison of a novel method vs the Friedewald equation, JAMA 2013",
      url: MARTIN_URL,
    },
    {
      label: "Sampson et al., A new equation for calculation of LDL-C, JAMA Cardiology 2020",
      url: SAMPSON_URL,
    },
    { label: "National Center for Health Statistics, Health Statistics Report No. 220, NHANES 2015–2018", url: NCHS_URL },
    { label: "Jovanovski et al., Am J Clin Nutr 2018 (psyllium)", url: PSYLLIUM_URL },
    { label: "Ho et al., Br J Nutr 2016 (oat beta-glucan, 0.19 mmol/L)", url: HO_OATS_URL },
    { label: "Whitehead et al., Am J Clin Nutr 2014 (oat beta-glucan, 0.25 mmol/L)", url: OATS_URL },
    { label: "Chiavaroli et al., Prog Cardiovasc Dis 2018 (portfolio diet)", url: PORTFOLIO_URL },
  ],
};
