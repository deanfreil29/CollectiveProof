import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
} from "../../bp/evidence.ts";
import {
  CIR_2025_URL,
  DASH_SODIUM_URL,
  DASH_URL,
  GUIDELINE_2017_URL,
  NHLBI_DASH_URL,
  UPDATED,
} from "./common.ts";
import type { GuideSpec } from "./types.ts";

export const dashStyleEating: GuideSpec = {
  slug: "dash-style-eating",
  title: "Build a DASH meal from foods you already buy",
  section: "diet",
  condition: "blood_pressure",
  actionType: "start_mission",
  actionTarget: "build-a-dash-plate",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: "11.4",
  heroUnit: "mm Hg",
  heroSide: "systolic drop vs a typical US diet among people with high blood pressure in the original DASH feeding trial",
  meaningTitle: "DASH is a pattern of ordinary foods, not a branded product",
  meaning: [
    `DASH stands for **Dietary Approaches to Stop Hypertension**. In an eight-week feeding trial, researchers supplied meals rich in vegetables, fruit, and low-fat dairy, with more whole grains, beans, nuts, fish, and poultry and less saturated fat than a typical US control diet. Weight and sodium were held roughly steady so the pattern itself could be tested ([Appel et al., NEJM 1997](${DASH_URL})).`,
    `Overall, DASH lowered systolic pressure **5.5 mm Hg** and diastolic **3.0 mm Hg** versus control. Among the 133 people who already had high blood pressure, systolic fell **11.4 mm Hg** and diastolic **5.5 mm Hg** ([Appel et al., 1997](${DASH_URL})). The [2017 ACC/AHA guideline](${GUIDELINE_2017_URL}) lists about **11 mm Hg** as the typical systolic drop when blood pressure is already high. The [${GUIDELINE_SHORT}](${CIR_2025_URL}) still treats this pattern as core lifestyle care. Number look-up: [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "What goes on a DASH-style plate",
      id: "dash-plate",
      lede: "You do not need every food group at every meal. You do need vegetables, fruit, and a lower-saturated-fat protein more often than the usual US plate.",
      cards: [
        {
          title: "Vegetables and fruit",
          body: "Frozen peppers, a bag of salad, berries, or a banana all count. The original trial meals were built around produce, not juice as the main fruit.",
          graphic: "produce",
        },
        {
          title: "Low-fat dairy or a planned swap",
          body: "Plain yogurt, low-fat milk, or lactose-free low-fat dairy fit the trial pattern. If you avoid dairy, ask how to cover calcium without a high-sodium cheese habit.",
          graphic: "salt",
        },
        {
          title: "Beans, fish, poultry, nuts",
          body: "These replace some red meat and processed meat. Unsalted beans and unsalted nuts keep the sodium from undoing the pattern. See [sodium on a label](/learn/how-to-spot-the-lower-sodium-choice-on-a-label).",
          graphic: "snapshot",
        },
        {
          title: "Less saturated fat",
          body: "The comparison diet had more saturated fat. Switching the cooking fat is a separate, smaller LDL lever; here it is part of the blood-pressure pattern ([NHLBI DASH plan](${NHLBI_DASH_URL})).",
          graphic: "systolic",
        },
      ],
    },
    {
      type: "chart",
      title: "Systolic change in the original DASH trial",
      id: "dash-chart",
      lede: "Bars are how far systolic pressure fell versus the control diet. Meals were provided. Home cooking will not match those milligrams exactly.",
      chart: {
        aria: "Bar chart of DASH systolic drops versus control: 5.5 millimeters of mercury overall, 11.4 in people with high blood pressure, 3.5 in people without high blood pressure.",
        unit: "mm Hg systolic vs control diet",
        max: 14,
        bars: [
          { label: "All participants", value: 5.5, display: "5.5" },
          { label: "Already high BP", value: 11.4, display: "11.4" },
          { label: "Not high BP", value: 3.5, display: "3.5" },
        ],
        footnote: `From [Appel et al., NEJM 1997](${DASH_URL}). Diastolic drops were 3.0 mm Hg overall, 5.5 with high blood pressure, and 2.1 without. The 3.5 mm Hg figure for people without hypertension is the systolic contrast reported in that trial.`,
      },
    },
    {
      type: "table",
      title: "DASH and sodium are separate levers",
      id: "dash-sodium",
      lede: "DASH-Sodium then tested three sodium targets on both a typical US diet and DASH.",
      table: {
        columns: ["Change", "Typical systolic effect", "Source"],
        rows: [
          ["DASH vs a typical US diet, already high BP", "11.4 mm Hg", `[Appel et al., 1997](${DASH_URL})`],
          ["DASH, 2017 guideline average if BP is already high", "about 11 mm Hg", `[2017 ACC/AHA](${GUIDELINE_2017_URL})`],
          [
            "DASH plus low sodium vs high-sodium typical diet, already high BP",
            "11.5 mm Hg",
            `[Sacks et al., DASH-Sodium, 2001](${DASH_SODIUM_URL})`,
          ],
          [
            "Same combination if BP was not already high",
            "7.1 mm Hg",
            `[Sacks et al., 2001](${DASH_SODIUM_URL})`,
          ],
        ],
        footnote: `Keep taking prescribed medicines. If you have kidney disease or a potassium limit, ask which DASH foods and portions still fit.`,
      },
    },
    {
      type: "callout",
      title: "One dinner you can repeat",
      id: "dash-dinner",
      kind: "green",
      paragraphs: [
        `Rice or another grain, beans or chicken, frozen vegetables, and lemon, salsa, or plain yogurt is a DASH-shaped dinner from a freezer and pantry. Keep sodium in the sauce from undoing it.`,
        `Progress is the days you actually made that meal, plus a home blood-pressure average taken the same way. See [Get a home blood pressure reading you can trust](/learn/measuring-bp-at-home).`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "dash-questions",
      items: [
        "Which DASH foods conflict with my potassium, phosphorus, or allergy limits?",
        "If I already cut sodium, is adding vegetables and low-fat dairy still worth it?",
        "What home-average change would make you adjust medicines?",
        "Is lactose-free low-fat dairy a fair swap in this pattern for me?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "dash-challenges",
      items: [
        { slug: "build-a-dash-plate", name: "Build a DASH Plate", trials: "about 11 mm Hg · 2017 ACC/AHA" },
        { slug: "cut-sodium", name: "Reduce Sodium", trials: "about 5–6 mm Hg · 2017 ACC/AHA" },
        { slug: "add-a-scoop-of-beans", name: "Add a Scoop of Beans", trials: "LDL and potassium from food" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "Appel et al., Dietary Approaches to Stop Hypertension (DASH) trial, NEJM 1997", url: DASH_URL },
    { label: "Sacks et al., DASH-Sodium feeding trial, NEJM 2001", url: DASH_SODIUM_URL },
    { label: "Whelton et al., 2017 ACC/AHA High Blood Pressure Guideline, Hypertension 2018", url: GUIDELINE_2017_URL },
    { label: "National Heart, Lung, and Blood Institute, DASH eating plan", url: NHLBI_DASH_URL },
  ],
};
