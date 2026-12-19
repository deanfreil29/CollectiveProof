import {
  AHA_CRISIS_URL,
  BPLTTC_URL,
  displayedBpPercentile,
  GUIDELINE_2017_URL,
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
  NHANES_URL,
  SPRINT_URL,
  SSASS_URL,
} from "../../bp/evidence.ts";
import { bplttcFewerPercent } from "./math.ts";
import type { GuideSpec } from "./types.ts";

const EXAMPLE_SBP = 132;
const EXAMPLE_DBP = 76;
const EXAMPLE_READING = `${EXAMPLE_SBP}/${EXAMPLE_DBP}`;
const EXAMPLE_PERCENTILE = displayedBpPercentile(EXAMPLE_SBP);
const MUNTNER_URL = "https://doi.org/10.1161/HYP.0000000000000087";
const ACOG_URL = "https://pubmed.ncbi.nlm.nih.gov/30575639/";
const DASH_URL = "https://doi.org/10.1056/NEJM199704173361601";
const CIR_2025_URL = "https://doi.org/10.1161/CIR.0000000000001356";

export const whatBpNumbersMean: GuideSpec = {
  slug: "what-blood-pressure-numbers-mean",
  title: "What your two blood pressure numbers mean",
  section: "lifestyle",
  condition: "blood_pressure",
  actionType: "start_mission",
  actionTarget: "build-a-dash-plate",
  kicker: `Last updated Dec 10, 2026 · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: EXAMPLE_READING,
  heroUnit: "mm Hg",
  heroSide: "example: stage 1 because the top number is 132",
  meaningTitle: "Two numbers from one heartbeat",
  meaning: [
    `The top number is systolic pressure: the pressure in your arteries while the heart squeezes. The bottom number is diastolic pressure: the pressure between beats, while the heart fills. Blood pressure is written in millimeters of mercury (mm Hg). The pulse on the same screen is a different measurement: how many times the heart beats in a minute.`,
    `A single reading is a snapshot. Carrying groceries can raise it; sitting quietly answers a different question. The [${GUIDELINE_SHORT}](${CIR_2025_URL}) diagnoses high blood pressure from the average of measurements, often including home readings, not from one surprised glance at a pharmacy cuff. For a number look-up, see [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "What each number is doing",
      id: "bp-two-numbers",
      lede: `Either number can put a reading in a higher US category ([${GUIDELINE_SHORT}](${CIR_2025_URL})). The higher category applies.`,
      cards: [
        {
          title: "Systolic (top)",
          body: `Pressure as the heart squeezes. In the example, 132 mm Hg is already in the stage 1 range (130–139) in the [${GUIDELINE_SHORT}](${CIR_2025_URL}).`,
          graphic: "systolic",
        },
        {
          title: "Diastolic (bottom)",
          body: `Pressure between beats. 76 mm Hg is under 80, so it does not raise this example’s category. 84 would ([${GUIDELINE_SHORT}](${CIR_2025_URL})).`,
          graphic: "diastolic",
        },
        {
          title: "It changes all day",
          body: "Office and home readings differ. A useful log uses the same setup: seated, resting, cuff on the upper arm.",
          graphic: "snapshot",
        },
        {
          title: "You can feel well",
          body: "Sustained high pressure often has no symptoms. Over years it strains the heart, brain, kidneys, and arteries.",
          graphic: "organ",
        },
      ],
    },
    {
      type: "photo",
      photo: {
        src: "/learn/guides/what-bp-numbers-log.jpg",
        alt: "A home blood pressure cuff, monitor, notebook, and pen on linen.",
        caption: "A category describes one measurement. Your treatment goal also depends on your history and how you tolerate therapy.",
      },
    },
    {
      type: "table",
      title: "US adult categories (2025 AHA/ACC)",
      id: "bp-categories",
      lede: `Office categories for adults from the [${GUIDELINE_SHORT}](${CIR_2025_URL}). When the two numbers land in different rows, use the higher one. These name the reading, not your personal goal.`,
      table: {
        columns: ["Category", "Numbers", "Example"],
        rows: [
          ["Normal", "under 120 and under 80", "118/76"],
          ["Elevated", "120–129 and under 80", "126/78"],
          ["Stage 1 hypertension", "130–139 or 80–89", `${EXAMPLE_READING}, or 118/84`],
          ["Stage 2 hypertension", "140–180 or 90 or higher", "148/82"],
          ["Severe / crisis range", "over 180 or over 120", "See urgent steps below"],
        ],
        footnote: `Hypertension means high blood pressure. Confirmation usually needs more than one visit or a week of home readings, using a technique from the [2019 AHA measurement statement](${MUNTNER_URL}).`,
      },
    },
    {
      type: "scale",
      title: "Where this example systolic sits",
      id: "bp-scale",
      kind: "bp",
      value: EXAMPLE_SBP,
      currentId: "stage-1",
      lede: `A top number of ${EXAMPLE_SBP} mm Hg is stage 1 in the [${GUIDELINE_SHORT}](${CIR_2025_URL}) when the bottom number is under 80. The treatment goal for adults with high blood pressure is under 130/80. The guideline also encourages aiming toward under 120 when that is safe.`,
    },
    {
      type: "compare",
      title: "Compared with other US adults",
      id: "bp-compare",
      kind: "bp",
      value: EXAMPLE_SBP,
      percentile: EXAMPLE_PERCENTILE,
      lead: `This example systolic is higher than about ${EXAMPLE_PERCENTILE}% of US adults.`,
      note: `Estimated from [NHANES](${NHANES_URL}) adult systolic values, including people already treated for high blood pressure.`,
    },
    {
      type: "chart",
      title: "How much event reduction blood pressure trials reported",
      id: "bp-bplttc",
      lede: `The [Blood Pressure Lowering Treatment Trialists’ Collaboration, Lancet 2021](${BPLTTC_URL}) found a hazard ratio of 0.91 for major cardiovascular events per 5 mm Hg lower systolic. Stacking that ratio shows why larger drops matter.`,
      chart: {
        aria: `Bar chart of fewer major cardiovascular events: 0 percent with no change, ${bplttcFewerPercent(5)} percent with 5 millimeters of mercury lower systolic, ${bplttcFewerPercent(10)} percent with 10, and ${bplttcFewerPercent(15)} percent with 15.`,
        unit: "% fewer major heart attacks, strokes, or cardiovascular deaths",
        max: 30,
        bars: [
          { label: "No change", value: 0, display: "0%" },
          { label: "−5 mm Hg", value: bplttcFewerPercent(5), display: `${bplttcFewerPercent(5)}%` },
          { label: "−10 mm Hg", value: bplttcFewerPercent(10), display: `${bplttcFewerPercent(10)}%` },
          { label: "−15 mm Hg", value: bplttcFewerPercent(15), display: `${bplttcFewerPercent(15)}%` },
        ],
        footnote: `From the [BPLTTC meta-analysis, Lancet 2021](${BPLTTC_URL}). These are relative reductions, not a personal chance of avoiding an event. In [SPRINT](${SPRINT_URL}), a systolic target under 120 prevented more events than a target under 140 in adults at high risk.`,
      },
    },
    {
      type: "table",
      title: "How much could lifestyle change systolic pressure?",
      id: "bp-lifestyle",
      lede: `Averages from the [2017 ACC/AHA high blood pressure guideline](${GUIDELINE_2017_URL}) best-proven non-drug interventions, plus the [Salt Substitute and Stroke Study (SSaSS)](${SSASS_URL}). People who already have high blood pressure usually see larger drops. Keep taking prescribed medicines. Do not stop or change them.`,
      table: {
        columns: ["Change", "Typical drop if BP is already high", "Source"],
        rows: [
          ["DASH eating pattern", "about 11 mm Hg", `[2017 ACC/AHA](${GUIDELINE_2017_URL})`],
          ["Sodium cut by at least 1,000 mg a day", "about 5–6 mm Hg", `[2017 ACC/AHA](${GUIDELINE_2017_URL})`],
          ["Potassium 3,500–5,000 mg a day from food", "about 4–5 mm Hg", `[2017 ACC/AHA](${GUIDELINE_2017_URL})`],
          ["Aerobic exercise, 90–150 minutes a week", "about 5–8 mm Hg", `[2017 ACC/AHA](${GUIDELINE_2017_URL})`],
          ["Weight loss of about 5 kg (11 lb)", "about 5 mm Hg", `[2017 ACC/AHA](${GUIDELINE_2017_URL})`],
          ["Alcohol cut to 2 drinks a day or fewer (1 for women)", "about 4 mm Hg", `[2017 ACC/AHA](${GUIDELINE_2017_URL})`],
          [
            "Potassium-enriched salt substitute",
            "about 3.3 mm Hg",
            `[SSaSS, Neal et al., NEJM 2021](${SSASS_URL})`,
          ],
        ],
        footnote: `Drops are usually smaller if blood pressure is not already high. DASH is the eating pattern tested in the [DASH trial](${DASH_URL}). Salt substitutes are not safe for everyone, especially people with kidney disease or those on medicines that raise potassium.`,
      },
    },
    {
      type: "callout",
      title: "When a reading is an emergency",
      id: "bp-crisis",
      kind: "fh",
      paragraphs: [
        `For a non-pregnant adult, if the top number is over 180 or the bottom is over 120 **and** you have chest pain, shortness of breath, new weakness, trouble speaking, or vision changes, call 911 in the US. If you feel well, repeat after at least one minute. If it is still that high, contact your clinician now. Stroke or possible heart-attack symptoms warrant emergency help at any reading. See the [American Heart Association crisis page](${AHA_CRISIS_URL}).`,
        `Pregnancy and the weeks after delivery have lower urgent thresholds. Contact your maternity team immediately for a top number of 160 or higher or a bottom number of 110 or higher ([ACOG, 2019](${ACOG_URL})).`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "bp-questions",
      items: [
        "Should I confirm this with a week of home readings?",
        "How do I get under 130/80, and is a target toward under 120 safe for me?",
        "What average should make me message you, and which symptoms mean 911?",
        "Which lifestyle change would help me most from this starting point?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "bp-challenges",
      items: [
        { slug: "build-a-dash-plate", name: "Build a DASH Plate", trials: "about 11 mm Hg · 2017 ACC/AHA" },
        { slug: "cut-sodium", name: "Reduce Sodium", trials: "about 5–6 mm Hg · 2017 ACC/AHA" },
        { slug: "30-minute-daily-walk", name: "30-Minute Daily Walk", trials: "about 5–8 mm Hg · 2017 ACC/AHA" },
        { slug: "switch-your-cooking-salt", name: "Switch Your Cooking Salt", trials: "about 3.3 mm Hg · SSaSS 2021" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "Whelton et al., 2017 ACC/AHA High Blood Pressure Guideline, Hypertension 2018", url: GUIDELINE_2017_URL },
    { label: "Blood Pressure Lowering Treatment Trialists’ Collaboration, Lancet 2021", url: BPLTTC_URL },
    { label: "SPRINT Research Group, A randomized trial of intensive vs standard blood-pressure control, NEJM 2015", url: SPRINT_URL },
    { label: "Muntner et al., AHA scientific statement on measuring blood pressure, Hypertension 2019", url: MUNTNER_URL },
    { label: "American Heart Association, Hypertensive crisis: when you should call 911", url: AHA_CRISIS_URL },
    { label: "ACOG Committee Opinion, Emergency therapy for severe hypertension in pregnancy, 2019", url: ACOG_URL },
    { label: "Appel et al., DASH trial, NEJM 1997", url: DASH_URL },
    { label: "Neal et al., Salt Substitute and Stroke Study (SSaSS), NEJM 2021", url: SSASS_URL },
    { label: "CDC National Health and Nutrition Examination Survey (NHANES)", url: NHANES_URL },
  ],
};
