import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
} from "../../bp/evidence.ts";
import { AHA_HOME_URL, CIR_2025_URL, MUNTNER_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const BEFORE = 142;
const AFTER = 136;
const READINGS = 24;
const DROP = BEFORE - AFTER;

export const didYourChallengeWork: GuideSpec = {
  slug: "did-your-challenge-work-read-your-own-results-fairly",
  title: "Did your challenge work? Read your own results fairly",
  section: "lifestyle",
  condition: "blood_pressure",
  actionType: "start_mission",
  actionTarget: "30-minute-daily-walk",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: String(DROP),
  heroUnit: "mm Hg",
  heroSide: `teaching example: home systolic average ${BEFORE} to ${AFTER} across ${READINGS} paired readings, with no medicine change`,
  meaningTitle: "A fair comparison is the same method, twice",
  meaning: [
    `One clinic reading at the start and one at the end is not a trial. Activity, talking, a full bladder, and cuff size can move a single number by more than many lifestyle changes. The [${GUIDELINE_SHORT}](${CIR_2025_URL}) and the [AHA scientific statement on home monitoring](${MUNTNER_URL}) treat a run of correct home readings as the useful picture.`,
    `A fair n-of-1 look uses the same cuff, the same arm, the same rest, and enough readings in each stretch to average out noise. See [measuring at home](/learn/measuring-bp-at-home). For LDL, compare the same calculated or measured line, in the same units, with the same medicines written down. Number look-up: [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "Rules that keep you from fooling yourself",
      id: "fair-rules",
      lede: "Write the method down before you start. Do not pick the nicest day afterward.",
      cards: [
        {
          title: "Same device, same arm",
          body: "A validated upper-arm cuff, bare skin, heart level. Switching to a wrist cuff in week four is a new experiment, not a result.",
          graphic: "cuff",
        },
        {
          title: "Two stretches, not two days",
          body: "A week of paired morning and evening readings before, and a matching week after, is closer to how home averages are used in care ([AHA home monitoring](${AHA_HOME_URL})).",
          graphic: "snapshot",
        },
        {
          title: "Write the medicines",
          body: "If a prescription changed, the challenge is no longer the only moving piece. Say so in the note you bring to clinic.",
          graphic: "office",
        },
        {
          title: "Do not cherry-pick",
          body: "Dropping the high Sunday reading because you were stressed is how a false win appears. Average all the correctly taken numbers, then talk about outliers.",
          graphic: "systolic",
        },
      ],
    },
    {
      type: "table",
      title: "Teaching template",
      id: "fair-template",
      lede: "Copy the structure. The millimetres are an example, not your result.",
      table: {
        columns: ["Piece", "Teaching example"],
        rows: [
          ["What changed", "Daily 30-minute walk, 28 days"],
          ["What stayed the same", "Lisinopril dose, cuff, morning/evening schedule"],
          ["Readings in each stretch", String(READINGS)],
          ["Home systolic average", `${BEFORE} → ${AFTER} mm Hg`],
        ],
        footnote: `Teaching example only: ${BEFORE} − ${AFTER} = ${DROP} mm Hg. A real note also includes diastolic averages and how many readings were unusable because of talking or a bad cuff position.`,
      },
    },
    {
      type: "chart",
      title: "The teaching averages",
      id: "fair-chart",
      lede: "Two home systolic averages, not a single lucky reading.",
      chart: {
        aria: `Bar chart of teaching home systolic averages: ${BEFORE} millimeters of mercury before, ${AFTER} after.`,
        unit: "mm Hg systolic (teaching home average)",
        max: 160,
        bars: [
          { label: "Before", value: BEFORE, display: String(BEFORE) },
          { label: "After", value: AFTER, display: String(AFTER) },
        ],
        footnote: "Teaching numbers. Your averages come from your log.",
      },
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "fair-questions",
      items: [
        "Is this before-and-after stretch long enough to count?",
        "Did any medicine, illness, or travel confound the comparison?",
        "What change in home average would make you adjust the plan?",
        "Should we add a clinic average or a lab test next?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "fair-challenges",
      items: [
        { slug: "30-minute-daily-walk", name: "30-Minute Daily Walk", trials: "about 5–8 mm Hg · 2017 ACC/AHA" },
        { slug: "cut-sodium", name: "Reduce Sodium", trials: "about 5–6 mm Hg · 2017 ACC/AHA" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "Muntner et al., AHA scientific statement on blood pressure measurement, Hypertension 2019", url: MUNTNER_URL },
    { label: "American Heart Association, Monitoring your blood pressure at home", url: AHA_HOME_URL },
  ],
};
