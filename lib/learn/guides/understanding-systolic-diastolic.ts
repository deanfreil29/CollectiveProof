import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
} from "../../bp/evidence.ts";
import { AHA_READINGS_URL, CIR_2025_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const EXAMPLE_SYS = 148;
const EXAMPLE_DIA = 72;
const PULSE_PRESSURE = EXAMPLE_SYS - EXAMPLE_DIA;

export const understandingSystolicDiastolic: GuideSpec = {
  slug: "understanding-systolic-and-diastolic",
  title: "Systolic and diastolic pressure, explained",
  section: "lifestyle",
  condition: "blood_pressure",
  actionType: "start_mission",
  actionTarget: "30-minute-daily-walk",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: String(PULSE_PRESSURE),
  heroUnit: "mm Hg",
  heroSide: `teaching pulse pressure: ${EXAMPLE_SYS} minus ${EXAMPLE_DIA}`,
  meaningTitle: "Two numbers from one heartbeat cycle",
  meaning: [
    `**Systolic** pressure is the peak while the heart squeezes. **Diastolic** pressure is the trough while the heart relaxes and the coronary arteries fill. A reading is always a pair, such as 128/78 mm Hg. The [American Heart Association](${AHA_READINGS_URL}) and the [${GUIDELINE_SHORT}](${CIR_2025_URL}) stage care from both numbers, not from a vibe about which one “matters more.”`,
    `In older adults, **isolated systolic hypertension** is common: the top number is high while the bottom number is not. Stiffer large arteries raise systolic pressure and widen the gap between the two numbers (pulse pressure). That pattern still needs treatment when it is confirmed. For the staging table, see [What your two blood pressure numbers mean](/learn/what-blood-pressure-numbers-mean). Number look-up: [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "What each number is telling you",
      id: "sys-dia-cards",
      lede: "Neither number is optional. A high top with a “nice” bottom is still high blood pressure if it holds up on repeat readings.",
      cards: [
        {
          title: "Systolic (top)",
          body: "Peak pressure in the arteries as the heart ejects. It tends to rise with age as the aorta stiffens.",
          graphic: "systolic",
        },
        {
          title: "Diastolic (bottom)",
          body: "Pressure while the heart relaxes. Very low diastolic pressure with a high systolic pressure is a reason to ask about overtreatment, not a trophy.",
          graphic: "diastolic",
        },
        {
          title: "Pulse pressure",
          body: `Systolic minus diastolic. Teaching example: ${EXAMPLE_SYS} − ${EXAMPLE_DIA} = ${PULSE_PRESSURE} mm Hg. A wide gap in older adults often tracks stiff arteries, not a stronger heart.`,
          graphic: "snapshot",
        },
        {
          title: "One pair is a snapshot",
          body: "Talking, a full bladder, or a cuff over clothing can move both numbers. Confirm with repeats. See [measuring at home](/learn/measuring-bp-at-home).",
          graphic: "cuff",
        },
      ],
    },
    {
      type: "chart",
      title: "Teaching pair: isolated systolic pattern",
      id: "sys-dia-chart",
      lede: "A high top with a lower bottom still stages as high blood pressure when it is confirmed.",
      chart: {
        aria: `Bar chart of a teaching reading: systolic ${EXAMPLE_SYS} millimeters of mercury, diastolic ${EXAMPLE_DIA}, pulse pressure ${PULSE_PRESSURE}.`,
        unit: "mm Hg (teaching reading)",
        max: 160,
        bars: [
          { label: "Systolic", value: EXAMPLE_SYS, display: String(EXAMPLE_SYS) },
          { label: "Diastolic", value: EXAMPLE_DIA, display: String(EXAMPLE_DIA) },
          { label: "Pulse pressure", value: PULSE_PRESSURE, display: String(PULSE_PRESSURE) },
        ],
        footnote: `Teaching example: ${EXAMPLE_SYS} − ${EXAMPLE_DIA} = ${PULSE_PRESSURE}. Staging still uses the [${GUIDELINE_SHORT}](${CIR_2025_URL}) thresholds, not pulse pressure alone.`,
      },
    },
    {
      type: "callout",
      title: "Keep taking prescribed medicines",
      id: "sys-dia-meds",
      kind: "green",
      paragraphs: [
        `Do not stop a medicine because the bottom number “looks good.” Ask before any change, especially if you have dizziness on standing.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "sys-dia-questions",
      items: [
        "Is my pattern isolated systolic hypertension?",
        "How low is too low for my diastolic pressure on this medicine?",
        "Should we treat the home average or the clinic pair?",
        "What change in either number would make you adjust the plan?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "sys-dia-challenges",
      items: [
        { slug: "30-minute-daily-walk", name: "30-Minute Daily Walk", trials: "about 5–8 mm Hg · 2017 ACC/AHA" },
        { slug: "cut-sodium", name: "Reduce Sodium", trials: "about 5–6 mm Hg · 2017 ACC/AHA" },
        { slug: "build-a-dash-plate", name: "Build a DASH Plate", trials: "about 11 mm Hg · 2017 ACC/AHA" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "American Heart Association, Understanding blood pressure readings", url: AHA_READINGS_URL },
  ],
};
