import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
} from "../../bp/evidence.ts";
import { bplttcFewerPercent } from "./math.ts";
import { BPLTTC_URL, CIR_2025_URL, CORNELISSEN_URL, GUIDELINE_2017_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

export const walkingForBloodPressure: GuideSpec = {
  slug: "walking-for-blood-pressure",
  title: "How brisk should your blood pressure walk feel?",
  section: "lifestyle",
  condition: "blood_pressure",
  actionType: "start_mission",
  actionTarget: "30-minute-daily-walk",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: "5–8",
  heroUnit: "mm Hg",
  heroSide: "typical systolic drop from 90–150 minutes a week of aerobic activity when blood pressure is already high",
  meaningTitle: "Brisk means you can talk, not sing",
  meaning: [
    `Aerobic activity is the walking, cycling, or swimming that raises breathing for minutes at a time. The [2017 ACC/AHA guideline](${GUIDELINE_2017_URL}) lists **90–150 minutes a week** of aerobic exercise as a best-proven non-drug step, averaging about **5–8 mm Hg** systolic when blood pressure is already high, and about **2–4 mm Hg** when it is not.`,
    `A pooled look at exercise trials found endurance training lowered resting systolic pressure by about **3.5 mm Hg** on average, with larger drops when blood pressure started higher ([Cornelissen and Smart, JAHA 2013](${CORNELISSEN_URL})). The [${GUIDELINE_SHORT}](${CIR_2025_URL}) still treats activity as core care. In outcome trials, ${bplttcFewerPercent(5)}% fewer major cardiovascular events were seen per 5 mm Hg lower systolic ([BPLTTC, Lancet 2021](${BPLTTC_URL})). Number look-up: [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "What “brisk” is asking of you",
      id: "walk-brisk",
      lede: "You do not need a gym watch. You do need minutes at a pace that feels like work.",
      cards: [
        {
          title: "Talk, do not sing",
          body: "At a moderate pace you can speak a sentence but you would rather not sing. If you can chat easily for blocks, pick up the pace a little.",
          graphic: "systolic",
        },
        {
          title: "Minutes add up",
          body: "Three 10-minute bouts count toward 90–150 minutes a week. The 2017 table is a weekly total, not a demand for one unbroken hour.",
          graphic: "rest",
        },
        {
          title: "Same route, same shoes",
          body: "A fair home-pressure comparison uses the same walking habit at the start and end of a challenge. See [measuring at home](/learn/measuring-bp-at-home).",
          graphic: "snapshot",
        },
        {
          title: "Chest pain is not training",
          body: "Stop and get urgent care for chest pain, new breathlessness at rest, or stroke symptoms. Ask before you start if you have untreated chest pain, fainting, or a recent procedure.",
          graphic: "organ",
        },
      ],
    },
    {
      type: "chart",
      title: "Guideline aerobic averages",
      id: "walk-chart",
      lede: "Typical systolic drops from 90–150 minutes a week of aerobic activity in the 2017 ACC/AHA table.",
      chart: {
        aria: "Bar chart of aerobic systolic drops: 8 millimeters of mercury when blood pressure is already high, 4 when it is not.",
        unit: "mm Hg systolic (2017 ACC/AHA aerobic row)",
        max: 10,
        bars: [
          { label: "Already high BP", value: 8, display: "5–8" },
          { label: "Not high BP", value: 4, display: "2–4" },
        ],
        footnote: `Ranges from the [2017 ACC/AHA guideline](${GUIDELINE_2017_URL}) best-proven non-drug interventions. Displayed bar heights use the top of each range so the chart stays readable.`,
      },
    },
    {
      type: "table",
      title: "How this sits next to other movement",
      id: "walk-table",
      lede: "Walking is aerobic. Strength training is a separate row in the same guideline table.",
      table: {
        columns: ["Activity", "If BP is already high", "Source"],
        rows: [
          ["Aerobic, 90–150 minutes a week", "about 5–8 mm Hg", `[2017 ACC/AHA](${GUIDELINE_2017_URL})`],
          ["Dynamic resistance (weights), 90–150 minutes a week", "about 4 mm Hg", `[2017 ACC/AHA](${GUIDELINE_2017_URL})`],
          ["Isometric handgrip, 4 × 2 minutes, 3 days a week", "about 5 mm Hg", `[2017 ACC/AHA](${GUIDELINE_2017_URL})`],
        ],
        footnote: `A 2013 meta-analysis of exercise training reported about 3.5 mm Hg systolic from endurance training across mixed starting pressures ([Cornelissen and Smart, 2013](${CORNELISSEN_URL})). Keep taking prescribed medicines.`,
      },
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "walk-questions",
      items: [
        "Is a 30-minute walk most days a safe start for me?",
        "Should I add strength training, or walk first?",
        "What home-average change would make you adjust the plan?",
        "Which symptoms mean I should stop and call?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "walk-challenges",
      items: [
        { slug: "30-minute-daily-walk", name: "30-Minute Daily Walk", trials: "about 5–8 mm Hg · 2017 ACC/AHA" },
        { slug: "lift-twice-a-week", name: "Strength Training", trials: "about 4 mm Hg · 2017 ACC/AHA" },
        { slug: "cut-sodium", name: "Reduce Sodium", trials: "about 5–6 mm Hg · 2017 ACC/AHA" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "Whelton et al., 2017 ACC/AHA High Blood Pressure Guideline, Hypertension 2018", url: GUIDELINE_2017_URL },
    { label: "Cornelissen and Smart, Exercise training for blood pressure, JAHA 2013", url: CORNELISSEN_URL },
    { label: "Blood Pressure Lowering Treatment Trialists’ Collaboration, Lancet 2021", url: BPLTTC_URL },
  ],
};
