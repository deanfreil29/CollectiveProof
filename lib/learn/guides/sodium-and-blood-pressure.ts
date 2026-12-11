import {
  BPLTTC_URL,
  GUIDELINE_2017_URL,
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
  SSASS_URL,
} from "../../bp/evidence.ts";
import { bplttcFewerPercent } from "./math.ts";
import type { GuideSpec } from "./types.ts";

const CIR_2025_URL = "https://doi.org/10.1161/CIR.0000000000001356";
const DASH_SODIUM_URL = "https://doi.org/10.1056/NEJM200101043440101";
const HARNACK_URL = "https://doi.org/10.1161/CIRCULATIONAHA.116.024446";
const AHA_SODIUM_URL =
  "https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/sodium/how-much-sodium-should-i-eat-per-day";
const WHO_SALT_URL = "https://www.who.int/publications/i/item/9789240105591";

const HARNACK_OUTSIDE = 70.9;
const HARNACK_NATURAL = 14.2;
const HARNACK_COOKING = 5.6;
const HARNACK_TABLE = 4.9;
const DASH_HIGH_TO_MID = 2.1;
const DASH_MID_TO_LOW = 4.6;
const DASH_HIGH_TO_LOW = 6.7;
const DASH_COMBO_HTN = 11.5;
const DASH_COMBO_NO_HTN = 7.1;
const SSASS_SBP = 3.34;
const SSASS_STROKE_FEWER = Math.round((1 - 0.86) * 100);

export const sodiumAndBloodPressure: GuideSpec = {
  slug: "sodium-and-blood-pressure",
  title: "Sodium, potassium, and your blood pressure",
  section: "diet",
  condition: "blood_pressure",
  actionType: "start_mission",
  actionTarget: "cut-sodium",
  kicker: `Last updated Dec 10, 2026 · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: `${Math.round(HARNACK_OUTSIDE)}%`,
  heroUnit: "",
  heroSide: "of sodium in a 450-adult US sample was added outside the home, not from the shaker",
  meaningTitle: "The shaker is a small part of the sodium you eat",
  meaning: [
    `Sodium helps nerves and muscles work. When intake stays high, many people hold more fluid and blood pressure rises. In 450 US adults, **${HARNACK_OUTSIDE}%** of sodium had already been added in packaged food and restaurant cooking. Salt added at the table was ${HARNACK_TABLE}%, and salt used in home cooking was ${HARNACK_COOKING}% ([Harnack et al., Circulation 2017](${HARNACK_URL})). Putting the shaker away helps a little. Comparing labels is where most of the milligrams live: [How to spot the lower-sodium choice on a label](/learn/how-to-spot-the-lower-sodium-choice-on-a-label).`,
    `Potassium from food works in the other direction. The [${GUIDELINE_SHORT}](${CIR_2025_URL}) still treats less sodium and more food potassium as core lifestyle care, with a potassium-chloride salt substitute as an option for some people. For a number look-up, see [the blood pressure page](/bp). For what the two numbers mean, see [What your two blood pressure numbers mean](/learn/what-blood-pressure-numbers-mean).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "Four facts that change what you do in the kitchen",
      id: "na-k-facts",
      lede: "Cutting sodium and raising food potassium are separate moves. A salt substitute mixes both, and it is not safe for everyone.",
      cards: [
        {
          title: "Most sodium is already in the package",
          body: `${HARNACK_OUTSIDE}% came from sodium added outside the home. ${HARNACK_NATURAL}% was naturally in food. Table plus home cooking together were ${Number((HARNACK_COOKING + HARNACK_TABLE).toFixed(1))}% ([Harnack et al., 2017](${HARNACK_URL})).`,
          graphic: "salt",
        },
        {
          title: "A 1,000 mg cut is a real blood-pressure change",
          body: `If blood pressure is already high, cutting sodium by at least 1,000 mg a day averaged about 5–6 mm Hg systolic in the [2017 ACC/AHA guideline](${GUIDELINE_2017_URL}). The American Heart Association target is no more than 2,300 mg a day, with 1,500 mg as an ideal for most adults ([AHA sodium page](${AHA_SODIUM_URL})).`,
          graphic: "systolic",
        },
        {
          title: "Food potassium helps, if your kidneys can handle it",
          body: `Aiming for 3,500–5,000 mg of potassium a day from food averaged about 4–5 mm Hg systolic when blood pressure was already high ([2017 ACC/AHA](${GUIDELINE_2017_URL})). Beans, potatoes, yogurt, fruit, and vegetables count. A banana is one option among many.`,
          graphic: "produce",
        },
        {
          title: "Potassium-chloride salt is not a general-purpose swap",
          body: `The [Salt Substitute and Stroke Study (SSaSS)](${SSASS_URL}) used 75% sodium chloride and 25% potassium chloride. Ask first if you have kidney disease, a high potassium level, or take medicines that raise potassium.`,
          graphic: "organ",
        },
      ],
    },
    {
      type: "photo",
      photo: {
        src: "/learn/guides/sodium-potassium-foods.jpg",
        alt: "A salt cellar beside spinach, a banana, and a potato on linen.",
        caption:
          "Potassium is in many ordinary foods, not only bananas. The still-life is a reminder to look at the whole plate, including the salt that arrived before you cooked.",
      },
    },
    {
      type: "chart",
      title: "Where the sodium came from",
      id: "na-sources",
      lede: `Harnack and colleagues collected four diet recalls and duplicate samples of home and table salt from 450 adults in Birmingham, Palo Alto, and Minneapolis–St. Paul.`,
      chart: {
        aria: `Bar chart of sodium sources: ${HARNACK_OUTSIDE} percent added outside the home, ${HARNACK_NATURAL} percent naturally in food, ${HARNACK_COOKING} percent from home cooking, and ${HARNACK_TABLE} percent from table salt.`,
        unit: "% of sodium intake (Harnack et al., 2017)",
        max: 80,
        bars: [
          { label: "Added outside the home", value: HARNACK_OUTSIDE, display: `${HARNACK_OUTSIDE}` },
          { label: "Naturally in food", value: HARNACK_NATURAL, display: `${HARNACK_NATURAL}` },
          { label: "Home cooking", value: HARNACK_COOKING, display: `${HARNACK_COOKING}` },
          { label: "Table salt", value: HARNACK_TABLE, display: `${HARNACK_TABLE}` },
        ],
        footnote: `From [Harnack et al., Circulation 2017](${HARNACK_URL}). “Outside the home” means sodium added in commercial processing and restaurant cooking. Shares are the study sample, not a personal food log.`,
      },
    },
    {
      type: "chart",
      title: "What happened when sodium fell in DASH-Sodium",
      id: "na-dash-sodium",
      lede: `In a feeding trial of 412 adults, everyone ate a typical US control diet at three sodium targets: about 3,450 mg, 2,300 mg, and 1,150 mg a day (150, 100, and 50 mmol). Bars are how far systolic pressure fell versus the high-sodium stretch.`,
      chart: {
        aria: `Bar chart of systolic drop on a typical American diet in DASH-Sodium: 0 millimeters of mercury at high sodium, ${DASH_HIGH_TO_MID} at the intermediate target, and ${DASH_HIGH_TO_LOW} at the low target.`,
        unit: "mm Hg systolic lower vs high sodium (control diet)",
        max: 8,
        bars: [
          { label: "High (~3,450 mg)", value: 0, display: "0" },
          { label: "Intermediate (~2,300 mg)", value: DASH_HIGH_TO_MID, display: `−${DASH_HIGH_TO_MID}` },
          { label: "Low (~1,150 mg)", value: DASH_HIGH_TO_LOW, display: `−${DASH_HIGH_TO_LOW}` },
        ],
        footnote: `High to intermediate −${DASH_HIGH_TO_MID} mm Hg; intermediate to low another −${DASH_MID_TO_LOW} mm Hg; high to low −${DASH_HIGH_TO_LOW} mm Hg on the control diet ([Sacks et al., NEJM 2001](${DASH_SODIUM_URL})). On the DASH eating pattern the high-to-low drop was 3.0 mm Hg. Meals were provided. Home cooking will not match those milligrams exactly.`,
      },
    },
    {
      type: "table",
      title: "Typical systolic change from sodium, potassium, and DASH",
      id: "na-k-effects",
      lede: "Guideline averages for people who already have high blood pressure, plus the DASH-Sodium combination and SSaSS. Keep taking prescribed medicines.",
      table: {
        columns: ["Change", "Typical systolic drop", "Source"],
        rows: [
          [
            "Sodium cut by at least 1,000 mg a day",
            "about 5–6 mm Hg",
            `[2017 ACC/AHA](${GUIDELINE_2017_URL})`,
          ],
          [
            "Potassium 3,500–5,000 mg a day from food",
            "about 4–5 mm Hg",
            `[2017 ACC/AHA](${GUIDELINE_2017_URL})`,
          ],
          [
            "DASH eating pattern",
            "about 11 mm Hg",
            `[2017 ACC/AHA](${GUIDELINE_2017_URL})`,
          ],
          [
            `DASH plus low sodium vs a high-sodium typical diet`,
            `${DASH_COMBO_HTN} mm Hg if BP was already high; ${DASH_COMBO_NO_HTN} mm Hg if it was not`,
            `[Sacks et al., DASH-Sodium, 2001](${DASH_SODIUM_URL})`,
          ],
          [
            "Potassium-enriched salt substitute (75% NaCl / 25% KCl)",
            `${SSASS_SBP} mm Hg`,
            `[SSaSS, Neal et al., 2021](${SSASS_URL})`,
          ],
        ],
        footnote: `Drops are usually smaller if blood pressure is not already high. In outcome trials, ${bplttcFewerPercent(5)}% fewer major cardiovascular events were seen per 5 mm Hg lower systolic ([BPLTTC, Lancet 2021](${BPLTTC_URL})). DASH-Sodium measured blood pressure, not heart attacks.`,
      },
    },
    {
      type: "callout",
      title: "Salt substitute cut strokes in SSaSS — with a safety gate",
      id: "na-ssass",
      kind: "green",
      paragraphs: [
        `SSaSS enrolled 20,995 adults in rural China who already had a stroke history or were 60 or older with high blood pressure. Villages used a 75% sodium chloride / 25% potassium chloride salt instead of regular salt. Mean follow-up was 4.74 years. Stroke was lower (rate ratio 0.86, about ${SSASS_STROKE_FEWER}% fewer events), as were major cardiovascular events and deaths. Systolic pressure ran ${SSASS_SBP} mm Hg lower ([Neal et al., NEJM 2021](${SSASS_URL})).`,
        `The trial did not include people with serious kidney disease or those using potassium-sparing diuretics. Serious hyperkalemia was not significantly more common (rate ratio 1.04). The [World Health Organization](${WHO_SALT_URL}) supports lower-sodium salt substitutes for many adults, with the same kidney and medicine caveats. If that might be you, work on packaged sodium first and ask before you switch the salt cellar.`,
      ],
    },
    {
      type: "callout",
      title: "When extra potassium needs a conversation",
      id: "na-k-safety",
      kind: "fh",
      paragraphs: [
        `Kidneys normally remove extra potassium. Kidney disease, a high potassium blood test, ACE inhibitors, ARBs, potassium-sparing diuretics, and some other medicines can make extra potassium unsafe. A salt substitute is a concentrated dose. Food potassium still needs a personal plan if you have been given a potassium limit.`,
        `Someone who must limit potassium can still cut sodium: unsalted rice instead of a seasoning packet, salty condiments on the side, a lower-sodium bread. Taste is a poor meter. The milligrams on the label are the comparison.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "na-k-questions",
      items: [
        "How far should I try to get daily sodium toward 2,300 mg, or toward 1,500 mg?",
        "Is a potassium-chloride salt substitute safe with my kidney tests and medicines?",
        "Which packaged food that I eat often is the best first swap?",
        "Should I raise food potassium, or is that off-limits for me?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "na-k-challenges",
      items: [
        { slug: "cut-sodium", name: "Reduce Sodium", trials: "about 5–6 mm Hg · 2017 ACC/AHA" },
        { slug: "build-a-dash-plate", name: "Build a DASH Plate", trials: "about 11 mm Hg · 2017 ACC/AHA" },
        { slug: "switch-your-cooking-salt", name: "Switch Your Cooking Salt", trials: "about 3.3 mm Hg · SSaSS 2021" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "Whelton et al., 2017 ACC/AHA High Blood Pressure Guideline, Hypertension 2018", url: GUIDELINE_2017_URL },
    { label: "Harnack et al., Sources of sodium in US adults, Circulation 2017", url: HARNACK_URL },
    { label: "American Heart Association, How much sodium should I eat per day?", url: AHA_SODIUM_URL },
    { label: "Sacks et al., DASH-Sodium feeding trial, NEJM 2001", url: DASH_SODIUM_URL },
    { label: "Neal et al., Salt Substitute and Stroke Study (SSaSS), NEJM 2021", url: SSASS_URL },
    { label: "World Health Organization, Guideline on lower-sodium salt substitutes, 2025", url: WHO_SALT_URL },
    { label: "Blood Pressure Lowering Treatment Trialists’ Collaboration, Lancet 2021", url: BPLTTC_URL },
  ],
};
