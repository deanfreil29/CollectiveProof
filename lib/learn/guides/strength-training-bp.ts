import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
} from "../../bp/evidence.ts";
import { CIR_2025_URL, GUIDELINE_2017_URL, MACDONALD_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

export const strengthTrainingBp: GuideSpec = {
  slug: "strength-training-for-blood-pressure-one-set-at-a-time",
  title: "Strength training for blood pressure, one set at a time",
  section: "lifestyle",
  condition: "blood_pressure",
  actionType: "start_mission",
  actionTarget: "lift-twice-a-week",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: "4",
  heroUnit: "mm Hg",
  heroSide: "typical systolic drop from dynamic resistance training when blood pressure is already high",
  meaningTitle: "Weights and walking are different rows in the same table",
  meaning: [
    `Dynamic resistance training is ordinary strength work: lifting, pushing, or pulling through a range of motion. The [2017 ACC/AHA guideline](${GUIDELINE_2017_URL}) lists about **4 mm Hg** systolic when blood pressure is already high, and about **2 mm Hg** when it is not, for **90–150 minutes a week**.`,
    `Isometric handgrip — squeezing a device and holding — is a separate line: about **5 mm Hg** systolic, three days a week, in that same table. A later meta-analysis of isometric training also found meaningful systolic drops, with protocols that are not the same as a gym machine circuit ([Edwards / MacDonald reviews summarized in JAHA isometric work](${MACDONALD_URL})). The [${GUIDELINE_SHORT}](${CIR_2025_URL}) still treats activity as core care. Number look-up: [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "How to keep a set useful and safe",
      id: "lift-how",
      lede: "You do not need to fail a lift. You do need regular sessions you can repeat.",
      cards: [
        {
          title: "Breathe out on the effort",
          body: "Holding your breath (Valsalva) spikes pressure during the set. Exhale as you lift. Sit or stand up slowly afterward.",
          graphic: "systolic",
        },
        {
          title: "One hard set can count",
          body: "A simple start is one set of 8–12 slow repetitions for the major movements, two days a week, then add a second set when that feels ordinary.",
          graphic: "snapshot",
        },
        {
          title: "Handgrip is a protocol, not a fidget",
          body: "The 2017 handgrip row is four two-minute contractions, three days a week, not squeezing a stress ball at a desk. Ask before you copy a device protocol from a video.",
          graphic: "cuff",
        },
        {
          title: "Pain is not a training cue",
          body: "Chest pain, dizziness, or a sudden headache during a set is a stop. People with uncontrolled very high readings, a recent procedure, or an aneurysm need a personal plan first.",
          graphic: "organ",
        },
      ],
    },
    {
      type: "chart",
      title: "2017 ACC/AHA resistance rows",
      id: "lift-chart",
      lede: "Typical systolic drops when blood pressure is already high.",
      chart: {
        aria: "Bar chart of resistance systolic drops when blood pressure is already high: 4 millimeters of mercury for dynamic weights, 5 for isometric handgrip, 8 as the top of the aerobic range for comparison.",
        unit: "mm Hg systolic if BP is already high",
        max: 10,
        bars: [
          { label: "Dynamic weights", value: 4, display: "4" },
          { label: "Isometric handgrip", value: 5, display: "5" },
          { label: "Aerobic (for scale)", value: 8, display: "5–8" },
        ],
        footnote: `From the [2017 ACC/AHA guideline](${GUIDELINE_2017_URL}). Aerobic bar uses the top of the 5–8 mm Hg range. These are not stacked in one person as 4 + 5 + 8.`,
      },
    },
    {
      type: "callout",
      title: "Pair it with a walk, do not replace medicines",
      id: "lift-pair",
      kind: "green",
      paragraphs: [
        `Many people do both: a walk most days and two short strength sessions. That matches how the guideline table is written — separate rows, not a contest.`,
        `Keep taking prescribed medicines. Log home readings the same way at the start and end of a challenge. See [How brisk should your blood pressure walk feel?](/learn/walking-for-blood-pressure).`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "lift-questions",
      items: [
        "Is ordinary weight training safe with my readings and medicines?",
        "Should I use machines, bands, or a handgrip protocol first?",
        "How high is too high to train today?",
        "What home-average change would make you adjust the plan?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "lift-challenges",
      items: [
        { slug: "lift-twice-a-week", name: "Strength Training", trials: "about 4 mm Hg · 2017 ACC/AHA" },
        { slug: "30-minute-daily-walk", name: "30-Minute Daily Walk", trials: "about 5–8 mm Hg · 2017 ACC/AHA" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "Whelton et al., 2017 ACC/AHA High Blood Pressure Guideline, Hypertension 2018", url: GUIDELINE_2017_URL },
    { label: "Isometric exercise and blood pressure (JAHA isometric evidence summary)", url: MACDONALD_URL },
  ],
};
