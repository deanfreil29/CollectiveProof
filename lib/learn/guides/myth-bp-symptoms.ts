import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
} from "../../bp/evidence.ts";
import { AHA_CRISIS_URL, AHA_READINGS_URL, CIR_2025_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

export const mythBpSymptoms: GuideSpec = {
  slug: "myth-high-blood-pressure-has-symptoms",
  title: "High blood pressure usually has no symptoms",
  section: "lifestyle",
  condition: "blood_pressure",
  actionType: "start_mission",
  actionTarget: "30-minute-daily-walk",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: "No",
  heroUnit: "",
  heroSide: "reliable symptom that tells you today’s numbers. A cuff does.",
  meaningTitle: "Feeling well is not a reading",
  meaning: [
    `Most people with high blood pressure feel ordinary. Headaches, a “whooshing” in the ears, or a flushed face can have many causes and do not diagnose the numbers. The [${GUIDELINE_SHORT}](${CIR_2025_URL}) stages care from **repeated measurements**, not from how you feel in the waiting room.`,
    `A **hypertensive emergency** is different: very high readings **with** damage such as chest pain, breathlessness, weakness, vision loss, or trouble speaking. That is urgent care, not a lifestyle article ([AHA hypertensive crisis](${AHA_CRISIS_URL})). Feeling fine with a high home average still needs a plan. Number look-up: [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "What people mix up",
      id: "myth-mix",
      lede: "Symptoms can matter. They are not a substitute for a cuff.",
      cards: [
        {
          title: "No warning shot",
          body: "Years of high pressure can injure arteries, kidneys, the heart, and the brain while you feel well. That is why it is called silent.",
          graphic: "organ",
        },
        {
          title: "A headache is not a sphygmomanometer",
          body: "Treat a sudden worst-of-life headache as urgent. Do not wait for a headache to decide whether to take tonight’s tablet.",
          graphic: "systolic",
        },
        {
          title: "Crisis is numbers plus damage",
          body: "The [AHA](${AHA_CRISIS_URL}) treats 180/120 mm Hg with symptoms of organ damage as an emergency. Recheck a very high reading, then act on symptoms — do not drive yourself if you have stroke signs.",
          graphic: "office",
        },
        {
          title: "Home cuff is the symptom detector",
          body: "A validated upper-arm monitor answers the question a forehead cannot. See [measuring at home](/learn/measuring-bp-at-home).",
          graphic: "cuff",
        },
      ],
    },
    {
      type: "callout",
      title: "Keep taking prescribed medicines",
      id: "myth-meds",
      kind: "green",
      paragraphs: [
        `Stopping a medicine because you “feel fine” is a common way readings rebound. Ask before any change.`,
        `Staging table: [What your two blood pressure numbers mean](/learn/what-blood-pressure-numbers-mean).`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "myth-questions",
      items: [
        "Which symptoms should send me in urgently, versus which ones can wait for clinic?",
        "How often should I check at home if I feel well?",
        "Is my home average in a range that still needs a medicine change?",
        "Do any of my medicines hide or mimic symptoms?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "myth-challenges",
      items: [
        { slug: "30-minute-daily-walk", name: "30-Minute Daily Walk", trials: "about 5–8 mm Hg · 2017 ACC/AHA" },
        { slug: "cut-sodium", name: "Reduce Sodium", trials: "about 5–6 mm Hg · 2017 ACC/AHA" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "American Heart Association, Understanding blood pressure readings", url: AHA_READINGS_URL },
    { label: "American Heart Association, Hypertensive crisis", url: AHA_CRISIS_URL },
  ],
};
