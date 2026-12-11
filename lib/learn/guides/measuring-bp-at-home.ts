import {
  AHA_CRISIS_URL,
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
} from "../../bp/evidence.ts";
import type { GuideSpec } from "./types.ts";

const MUNTNER_URL = "https://doi.org/10.1161/HYP.0000000000000087";
const ISHIGAMI_URL = "https://doi.org/10.1001/jamainternmed.2023.3264";
const KALLIOINEN_URL = "https://doi.org/10.1097/HJH.0000000000001197";
const CIR_2025_URL = "https://doi.org/10.1161/CIR.0000000000001356";
const VALIDATE_BP_URL = "https://www.validatebp.org/";
const STRIDE_BP_URL = "https://www.stridebp.org/";
const AHA_HOME_URL =
  "https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home";

export const measuringBpAtHome: GuideSpec = {
  slug: "measuring-bp-at-home",
  title: "Get a home blood pressure reading you can trust",
  section: "lifestyle",
  condition: "blood_pressure",
  actionType: "start_mission",
  actionTarget: "30-minute-daily-walk",
  kicker: `Last updated Dec 10, 2026 · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: "19.5",
  heroUnit: "mm Hg",
  heroSide: "average systolic overestimate when a regular cuff is used on an arm that needs extra-large",
  meaningTitle: "The cuff has to match the arm",
  meaning: [
    `A home log is only as good as the setup. The [${GUIDELINE_SHORT}](${CIR_2025_URL}) uses out-of-office readings to confirm high blood pressure, so a rushed, talking, wrong-cuff reading can send the wrong message. Choose an automatic **upper-arm** device that has passed independent accuracy testing ([ValidateBP](${VALIDATE_BP_URL}) in the US, or [STRIDE-BP](${STRIDE_BP_URL})). Wrist and finger devices are more sensitive to position and are not the usual first choice ([Muntner et al., Hypertension 2019](${MUNTNER_URL})).`,
    `Measure the middle of your bare upper arm with a tape and compare that number with the range printed on the cuff. Two cuffs that both say “large” can cover different ranges. If you replace a cuff, it has to fit that specific monitor. For a number look-up, see [the blood pressure page](/bp). For what the two numbers mean, see [What your two blood pressure numbers mean](/learn/what-blood-pressure-numbers-mean).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "Four setup rules that change the number",
      id: "home-bp-rules",
      lede: `These steps come from the [2019 American Heart Association measurement statement](${MUNTNER_URL}) and the [${GUIDELINE_SHORT}](${CIR_2025_URL}).`,
      cards: [
        {
          title: "A cuff that fits",
          body: `In a randomized crossover trial, a regular cuff read about 19.5 mm Hg too high in people who needed extra-large ([Ishigami et al., JAMA Internal Medicine 2023](${ISHIGAMI_URL})). Do not “subtract 20” from old readings. Get the right cuff and measure again.`,
          graphic: "cuff",
        },
        {
          title: "Five quiet minutes",
          body: `Sit with your back supported, feet flat, and legs uncrossed. Rest the cuffed arm on a table at heart level. For 30 minutes before, skip caffeine, exercise, and smoking, and empty your bladder ([Muntner et al., 2019](${MUNTNER_URL})).`,
          graphic: "rest",
        },
        {
          title: "Two readings, one minute apart",
          body: "Stay still and silent while the cuff inflates. Save both readings, not the prettier one. A pair such as 138/82 and 132/80 is a teaching example: the average of the pair is the useful number, not the low or the high alone.",
          graphic: "snapshot",
        },
        {
          title: "Home is not the office",
          body: `Some people run higher in clinic (white-coat) and some run higher at home (masked). The [${GUIDELINE_SHORT}](${CIR_2025_URL}) treats a home series as part of the diagnosis, not as a replacement for emergency symptoms.`,
          graphic: "office",
        },
      ],
    },
    {
      type: "photo",
      photo: {
        src: "/learn/guides/measuring-bp-cuff-tape.jpg",
        alt: "An upper-arm cuff, home monitor, and cloth tape measure on linen.",
        caption:
          "Measure the middle of the bare upper arm and match that circumference to the range on the cuff. The tape in the photo is a still-life, not a recommended size.",
      },
    },
    {
      type: "chart",
      title: "How far a regular cuff can miss",
      id: "home-bp-cuff",
      lede: `Ishigami and colleagues fitted each person with the correct cuff, then repeated the reading with a regular adult cuff. The bars are the average systolic difference versus the right-size cuff.`,
      chart: {
        aria: "Bar chart of systolic error using a regular cuff: 0 millimeters of mercury with the right-size cuff, 3.6 too low when a small cuff was needed, 4.8 too high when a large cuff was needed, and 19.5 too high when an extra-large cuff was needed.",
        unit: "mm Hg systolic difference vs a correctly sized cuff",
        max: 22,
        bars: [
          { label: "Right-size cuff", value: 0, display: "0" },
          { label: "Regular, needed small", value: 3.6, display: "−3.6" },
          { label: "Regular, needed large", value: 4.8, display: "+4.8" },
          { label: "Regular, needed extra-large", value: 19.5, display: "+19.5" },
        ],
        footnote: `From [Ishigami et al., JAMA Internal Medicine 2023](${ISHIGAMI_URL}). Negative means the regular cuff read too low. These are group averages, not a number to subtract at home.`,
      },
    },
    {
      type: "table",
      title: "What else can throw a reading off",
      id: "home-bp-errors",
      lede: "A systematic review of measurement errors in clinic settings. Home readings have the same body-position problems if you skip the setup.",
      table: {
        columns: ["What happened", "Typical systolic change", "Source"],
        rows: [
          [
            "Talking during the reading",
            "+4 to +19 mm Hg",
            `[Kallioinen et al., 2017](${KALLIOINEN_URL})`,
          ],
          [
            "No quiet rest first",
            "+4.2 to +11.6 mm Hg",
            `[Kallioinen et al., 2017](${KALLIOINEN_URL})`,
          ],
          ["Legs crossed at the knees", "+2.5 to +14.9 mm Hg", `[Kallioinen et al., 2017](${KALLIOINEN_URL})`],
          ["Arm not supported", "+4.9 mm Hg", `[Kallioinen et al., 2017](${KALLIOINEN_URL})`],
          [
            "Arm lower than heart level",
            "+3.7 to +23 mm Hg",
            `[Kallioinen et al., 2017](${KALLIOINEN_URL})`,
          ],
          [
            "Regular cuff on an extra-large arm",
            "+19.5 mm Hg",
            `[Ishigami et al., 2023](${ISHIGAMI_URL})`,
          ],
        ],
        footnote: `Ranges are the statistically significant mean systolic effects in [Kallioinen et al., Journal of Hypertension 2017](${KALLIOINEN_URL}), Table 2. Unsupported arm is a single significant mean (+4.87 mm Hg). Individual readings vary. The [2019 AHA statement](${MUNTNER_URL}) is the step-by-step method to avoid these errors.`,
      },
    },
    {
      type: "table",
      title: "A schedule you can repeat",
      id: "home-bp-schedule",
      lede: `When a clinician asks for a home series to confirm a diagnosis, a commonly used protocol is two morning readings and two evening readings for seven days. The [2019 AHA statement](${MUNTNER_URL}) often discards day 1 and averages the rest.`,
      table: {
        columns: ["When", "What to do", "Why"],
        rows: [
          ["30 minutes before", "No caffeine, exercise, or smoking; empty your bladder", `[Muntner et al., 2019](${MUNTNER_URL})`],
          ["5 minutes before", "Sit quietly, back supported, feet flat, phone down", `[Muntner et al., 2019](${MUNTNER_URL})`],
          ["Each session", "Two readings at least 1 minute apart, same arm", `[Muntner et al., 2019](${MUNTNER_URL})`],
          ["Morning", "Often before breakfast and before morning medicine, if your clinician agrees", `[AHA home monitoring](${AHA_HOME_URL})`],
          ["Evening", "Same chair, same arm, before bed if that is the plan", `[AHA home monitoring](${AHA_HOME_URL})`],
          ["If you miss a slot", "Leave it blank; do not invent a number", "So the log matches what was measured"],
        ],
        footnote: `Ask which arm, which medicine timing, and which days they want. Take prescribed medicines on time. A missed reading is better left empty than filled in from memory.`,
      },
    },
    {
      type: "callout",
      title: "Bring the monitor to a visit",
      id: "home-bp-check",
      kind: "green",
      paragraphs: [
        `Bring the cuff, the device, and the log or phone export. Ask someone on the team to watch you take a reading and compare it with their equipment. A small change in arm height or cuff position is easier to spot in person ([Muntner et al., 2019](${MUNTNER_URL}); [AHA home monitoring](${AHA_HOME_URL})). Once the setup works, use the same chair and arm for a challenge so the change you are tracking is a fairer comparison.`,
      ],
    },
    {
      type: "callout",
      title: "When a home reading is an emergency",
      id: "home-bp-crisis",
      kind: "fh",
      paragraphs: [
        `If the top number is over 180 or the bottom is over 120 **and** you have chest pain, shortness of breath, new weakness, trouble speaking, or vision changes, call 911 in the US. If you feel well, repeat after at least one minute. If it is still that high, contact your clinician now ([American Heart Association crisis page](${AHA_CRISIS_URL})). Pregnancy has lower urgent thresholds; see [What your two blood pressure numbers mean](/learn/what-blood-pressure-numbers-mean).`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "home-bp-questions",
      items: [
        "Is my cuff the right size, and is this device on a validated list?",
        "Which arm, and should I measure before or after my morning medicine?",
        "Do you want seven days of morning and evening pairs, and should we drop day 1?",
        "What average should make me message you, and which symptoms mean 911?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "home-bp-challenges",
      items: [
        { slug: "30-minute-daily-walk", name: "30-Minute Daily Walk", trials: "about 5–8 mm Hg · 2017 ACC/AHA" },
        { slug: "cut-sodium", name: "Reduce Sodium", trials: "about 5–6 mm Hg · 2017 ACC/AHA" },
        { slug: "switch-your-cooking-salt", name: "Switch Your Cooking Salt", trials: "about 3.3 mm Hg · Neal et al., 2021" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "Muntner et al., AHA scientific statement on measuring blood pressure, Hypertension 2019", url: MUNTNER_URL },
    {
      label: "Ishigami et al., Effects of cuff size on the accuracy of blood pressure readings, JAMA Internal Medicine 2023",
      url: ISHIGAMI_URL,
    },
    {
      label: "Kallioinen et al., Sources of inaccuracy in measuring adult resting blood pressure, Journal of Hypertension 2017",
      url: KALLIOINEN_URL,
    },
    { label: "American Medical Association, US Blood Pressure Validated Device Listing (ValidateBP)", url: VALIDATE_BP_URL },
    { label: "STRIDE-BP, International list of validated blood pressure devices", url: STRIDE_BP_URL },
    { label: "American Heart Association, Monitoring your blood pressure at home", url: AHA_HOME_URL },
    { label: "American Heart Association, Hypertensive crisis: when you should call 911", url: AHA_CRISIS_URL },
  ],
};
