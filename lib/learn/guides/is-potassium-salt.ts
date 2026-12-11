import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
} from "../../bp/evidence.ts";
import {
  AHA_SODIUM_URL,
  CIR_2025_URL,
  GUIDELINE_2017_URL,
  HARNACK_URL,
  SSASS_URL,
  UPDATED,
  WHO_SALT_URL,
  YIN_SALT_URL,
} from "./common.ts";
import type { GuideSpec } from "./types.ts";

export const isPotassiumSalt: GuideSpec = {
  slug: "is-potassium-salt-a-good-fit-for-your-kitchen",
  title: "Is potassium salt a good fit for your kitchen?",
  section: "diet",
  condition: "blood_pressure",
  actionType: "start_mission",
  actionTarget: "switch-your-cooking-salt",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: "3.34",
  heroUnit: "mm Hg",
  heroSide: "mean systolic difference in the Salt Substitute and Stroke Study (SSaSS)",
  meaningTitle: "It only changes the salt you add yourself",
  meaning: [
    `A potassium-enriched salt substitute is usually **75% sodium chloride and 25% potassium chloride** by weight, the blend used in the [Salt Substitute and Stroke Study (SSaSS)](${SSASS_URL}). It cannot un-salt bread, deli meat, or a restaurant sauce. In a 450-adult US sample, **70.9%** of sodium was already added outside the home ([Harnack et al., Circulation 2017](${HARNACK_URL})). If you rarely cook with a shaker, a new cellar will not move much.`,
    `SSaSS enrolled 20,995 adults in rural China (stroke history, or age 60 or older with high blood pressure). Villages used the blend or regular salt for 4.74 years. Stroke was lower (rate ratio **0.86**), and systolic pressure ran **3.34 mm Hg** lower ([Neal et al., NEJM 2021](${SSASS_URL})). The [${GUIDELINE_SHORT}](${CIR_2025_URL}) still treats less sodium as core care. See [Sodium, potassium, and your blood pressure](/learn/sodium-and-blood-pressure) and [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "Four checks before you buy a blend",
      id: "kcl-checks",
      lede: "Pink, sea, and kosher salt are still sodium chloride. The trial product is identified by potassium chloride on the ingredient list.",
      cards: [
        {
          title: "Look for potassium chloride",
          body: "Color and “sea” on the bag do not mean potassium has replaced sodium. Read sodium milligrams per teaspoon and the ingredient list.",
          graphic: "salt",
        },
        {
          title: "It only replaces what you add",
          body: `SSaSS worked in kitchens that cooked with a lot of added salt. Packaged-food sodium needs [label comparisons](/learn/how-to-spot-the-lower-sodium-choice-on-a-label) instead.`,
          graphic: "produce",
        },
        {
          title: "Ask about kidneys and medicines",
          body: "Kidney disease, a high potassium blood test, ACE inhibitors, ARBs, potassium-sparing diuretics, and potassium supplements can make extra potassium unsafe. The trial excluded serious kidney disease and potassium-sparing diuretics.",
          graphic: "organ",
        },
        {
          title: "Everyone at the table counts",
          body: `The [World Health Organization](${WHO_SALT_URL}) supports lower-sodium salt substitutes for many adults, not for children, pregnancy, or people who cannot clear potassium. If the household disagrees, season the pot with herbs and let people add their own salt.`,
          graphic: "office",
        },
      ],
    },
    {
      type: "chart",
      title: "What SSaSS changed besides the cuff",
      id: "kcl-ssass",
      lede: "Relative reductions versus regular salt. These are trial rate ratios, not a personal chance of avoiding a stroke.",
      chart: {
        aria: "Bar chart of SSaSS relative reductions: 14 percent fewer strokes, 13 percent fewer major cardiovascular events, 12 percent fewer deaths.",
        unit: "% fewer events vs regular salt",
        max: 20,
        bars: [
          { label: "Stroke", value: 14, display: "14%" },
          { label: "Major CV events", value: 13, display: "13%" },
          { label: "Death", value: 12, display: "12%" },
        ],
        footnote: `Stroke rate ratio 0.86, major cardiovascular events 0.87, death 0.88 ([Neal et al., NEJM 2021](${SSASS_URL})). Serious hyperkalemia was not significantly higher (rate ratio 1.04).`,
      },
    },
    {
      type: "table",
      title: "Who this swap is for",
      id: "kcl-who",
      lede: "A pooled look at salt-substitute trials also found lower blood pressure. Fit still depends on your kitchen and your labs.",
      table: {
        columns: ["Situation", "What the evidence supports"],
        rows: [
          [
            "You cook with a shaker or salt in the pot",
            `SSaSS used the blend for cooking, seasoning, and food preservation ([Neal et al., 2021](${SSASS_URL})). Use the same amount or less, not extra because the bag says lower sodium.`,
          ],
          [
            "Most of your sodium is packaged or restaurant food",
            `Work on labels first ([Harnack et al., 2017](${HARNACK_URL}); [AHA sodium page](${AHA_SODIUM_URL})).`,
          ],
          [
            "Kidney disease, high potassium, or potassium-raising medicines",
            `Ask before any potassium-chloride salt. A pharmacist can review the list ([WHO 2025](${WHO_SALT_URL})).`,
          ],
        ],
        footnote: `Other salt-substitute trials also lowered average blood pressure ([Yin et al., 2022](${YIN_SALT_URL})). A 1,000 mg sodium cut averaged about 5–6 mm Hg systolic when blood pressure was already high ([2017 ACC/AHA](${GUIDELINE_2017_URL})).`,
      },
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "kcl-questions",
      items: [
        "Is a 75% sodium chloride / 25% potassium chloride salt safe with my kidney tests and medicines?",
        "Does anyone else eating from this pot need a different rule?",
        "If I rarely add salt at home, which packaged food should I compare first?",
        "What change in my home blood-pressure average would make this worth continuing?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "kcl-challenges",
      items: [
        { slug: "switch-your-cooking-salt", name: "Switch Your Cooking Salt", trials: "about 3.3 mm Hg · SSaSS 2021" },
        { slug: "cut-sodium", name: "Reduce Sodium", trials: "about 5–6 mm Hg · 2017 ACC/AHA" },
        { slug: "build-a-dash-plate", name: "Build a DASH Plate", trials: "about 11 mm Hg · 2017 ACC/AHA" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "Neal et al., Salt Substitute and Stroke Study (SSaSS), NEJM 2021", url: SSASS_URL },
    { label: "Yin et al., Salt substitute trials and clinical outcomes, 2022", url: YIN_SALT_URL },
    { label: "World Health Organization, Guideline on lower-sodium salt substitutes, 2025", url: WHO_SALT_URL },
    { label: "Harnack et al., Sources of sodium in US adults, Circulation 2017", url: HARNACK_URL },
    { label: "Whelton et al., 2017 ACC/AHA High Blood Pressure Guideline, Hypertension 2018", url: GUIDELINE_2017_URL },
    { label: "American Heart Association, How much sodium should I eat per day?", url: AHA_SODIUM_URL },
  ],
};
