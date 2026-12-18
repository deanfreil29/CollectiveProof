import { CTT_URL, GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL, LDL_MMOL_DIVISOR, NCHS_URL } from "../../ldl/evidence.ts";
import { cttFewerPercent } from "./math.ts";
import type { GuideSpec } from "./types.ts";

const FERENCE_URL = "https://doi.org/10.1093/eurheartj/ehx144";
const GLAGOV_URL = "https://doi.org/10.1001/jama.2016.16951";
const RETENTION_URL = "https://doi.org/10.1161/CIRCULATIONAHA.106.660670";
const SACKS_URL = "https://doi.org/10.1161/CIR.0000000000000510";
const CDC_FH_URL = "https://blogs.cdc.gov/genomics/2021/01/25/how-common-is-fh/";
const PSYLLIUM_URL = "https://pubmed.ncbi.nlm.nih.gov/30239559/";
const STEROL_URL = "https://pmc.ncbi.nlm.nih.gov/articles/PMC4071994";
const OATS_URL = "https://pubmed.ncbi.nlm.nih.gov/25411276/";
const HO_OATS_URL = "https://pubmed.ncbi.nlm.nih.gov/27724985/";
const NUTS_URL = "https://pubmed.ncbi.nlm.nih.gov/26561616/";
const PORTFOLIO_URL = "https://pubmed.ncbi.nlm.nih.gov/29807048/";

export const howLdlLeadsToPlaque: GuideSpec = {
  slug: "how-ldl-leads-to-plaque-in-your-arteries",
  title: "How LDL leads to plaque in your arteries",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "olive-oil-for-butter",
  kicker: `Last updated Dec 10, 2026 · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: `${cttFewerPercent(1)}%`,
  heroUnit: "",
  heroSide: `fewer major vascular events (heart attack, coronary death, stroke, or coronary revascularization) per ${LDL_MMOL_DIVISOR} mg/dL (1 mmol/L) lower LDL in statin trials`,
  meaningTitle: "What LDL is doing in the artery",
  meaning: [
    `LDL is cholesterol packed into apoB-containing particles so it can travel in blood. Some of those particles slip into the inner lining of an artery, get stuck, and set off an immune response. Over years that trapped material becomes plaque. This process is atherosclerosis. It happens inside the wall, so a picture of greasy food coating a pipe is the wrong model ([Tabas, Williams and Borén, Circulation 2007](${RETENTION_URL})).`,
    `Most people with high LDL feel well. A blood test is how you see the exposure. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) treats LDL as a cause of atherosclerotic heart attack and stroke, not just a marker, and sets goals from overall risk: under 100 mg/dL for most adults, under 70 when 10-year risk is 1 in 10 or higher, and under 55 after a heart attack, stroke, or other very-high-risk artery disease.`,
  ],
  blocks: [
    {
      type: "scale",
      title: "LDL bands used in US practice",
      id: "guide-scale",
      lede: `These bands are the usual lab categories. Treatment goals in the [${GUIDELINE_SHORT}](${GUIDELINE_URL}) are tighter than “high” versus “normal,” and they depend on your history, not on the lab flag alone.`,
    },
    {
      type: "compare",
      title: "Compared with other US adults",
      id: "guide-compare",
      lead: "US adult LDL is spread around 108 mg/dL.",
      note: `Estimated from the CDC's [NHANES 2015–2018](${NCHS_URL}) survey of adults 20 and older, including people already taking cholesterol medicine.`,
    },
    {
      type: "cards",
      title: "From a particle in blood to a plaque that can break",
      id: "guide-steps",
      lede: "Plaque is not a one-meal event. It is years of particles retained in the wall.",
      cards: [
        {
          title: "LDL travels in blood",
          body: "Each LDL particle has one apoB protein and a cholesterol cargo. The lab’s LDL-C number estimates that cargo.",
          graphic: "travel",
        },
        {
          title: "Some particles enter the wall",
          body: "Particles small enough to cross the endothelium can be trapped by artery-wall proteins. Retention, not “stickiness of food,” is the starting step.",
          graphic: "enter",
        },
        {
          title: "Trapped particles help plaque grow",
          body: "Modified LDL draws in macrophages that become foam cells. Smooth muscle, debris, and cholesterol form a patch in the wall.",
          graphic: "plaque",
        },
        {
          title: "A clot can form if plaque breaks",
          body: "If the surface of a plaque ruptures, a clot can cut off blood to the heart or brain. A single LDL reading cannot show whether plaque is already there.",
          graphic: "clot",
        },
      ],
    },
    {
      type: "photo",
      photo: {
        src: "/learn/guides/how-ldl-leads-to-plaque-lab.jpg",
        alt: "A gold-capped blood tube beside a printed lipid panel on linen.",
        caption: "LDL-C is one line on a lipid panel. It is a snapshot of circulating cholesterol, not a picture of plaque.",
      },
    },
    {
      type: "table",
      title: "Why clinicians treat LDL as a cause, not a coincidence",
      id: "guide-evidence",
      lede: "Three independent lines of evidence line up. That is why lowering apoB-containing LDL is a prevention target, not a lifestyle hobby.",
      table: {
        columns: ["Kind of evidence", "What it shows", "Source"],
        rows: [
          [
            "Genetics",
            "People born with lifelong lower LDL (or fewer apoB particles) have fewer heart attacks. The benefit tracks the size and duration of the LDL difference.",
            `[Ference et al., Eur Heart J 2017](${FERENCE_URL})`,
          ],
          [
            "Drug trials",
            `Across 26 statin trials, each ${LDL_MMOL_DIVISOR} mg/dL (1 mmol/L) lower LDL meant about ${cttFewerPercent(1)}% fewer major vascular events (heart attack, coronary death, stroke, or coronary revascularization) over about 5 years.`,
            `[CTT Collaboration, Lancet 2010](${CTT_URL})`,
          ],
          [
            "Imaging",
            "Lowering LDL further with a PCSK9 inhibitor on top of a statin shrank coronary plaque volume on intravascular ultrasound.",
            `[Nicholls et al., GLAGOV, JAMA 2016](${GLAGOV_URL})`,
          ],
          [
            "Guideline",
            "The 2026 US lipid guideline states that LDL causes atherosclerotic cardiovascular disease and sets risk-based LDL goals.",
            `[2026 ACC/AHA Guideline](${GUIDELINE_URL})`,
          ],
        ],
        footnote:
          "Relative reductions in trials are averages. The benefit for one person depends on baseline risk, how much LDL actually falls, and how long it stays down. Collective Proof does not give medical advice.",
      },
    },
    {
      type: "chart",
      title: "How much event reduction the statin trials reported",
      id: "guide-ctt",
      lede: `The [Cholesterol Treatment Trialists’ analysis, Lancet 2010](${CTT_URL}) found a rate ratio of 0.78 per ${LDL_MMOL_DIVISOR} mg/dL lower LDL. Stacking that ratio shows why larger, longer LDL drops matter.`,
      chart: {
        aria: `Bar chart of fewer major vascular events in statin trials: 0 percent with no LDL drop, ${cttFewerPercent(1)} percent with 1 millimole per liter lower LDL, ${cttFewerPercent(2)} percent with 2, and ${cttFewerPercent(3)} percent with 3.`,
        unit: "% fewer major vascular events",
        max: 60,
        bars: [
          { label: "No change", value: 0, display: "0%" },
          { label: `−${LDL_MMOL_DIVISOR} mg/dL`, value: cttFewerPercent(1), display: `${cttFewerPercent(1)}%` },
          { label: `−${LDL_MMOL_DIVISOR * 2} mg/dL`, value: cttFewerPercent(2), display: `${cttFewerPercent(2)}%` },
          { label: `−${Math.round(LDL_MMOL_DIVISOR * 3)} mg/dL`, value: cttFewerPercent(3), display: `${cttFewerPercent(3)}%` },
        ],
        footnote: `From the [CTT Collaboration, Lancet 2010](${CTT_URL}). These are relative reductions over about 5 years, not a personal chance of avoiding an event.`,
      },
    },
    {
      type: "chart",
      title: "Why the years of exposure matter",
      id: "guide-years",
      lede: "Two people can share today’s LDL and still have very different lifetime exposure. Genetic studies treat LDL much like smoking pack-years: level × time.",
      chart: {
        aria: "Bar chart of teaching LDL-years: 160 milligrams per deciliter for 10 years is 1,600, the same LDL for 40 years is 6,400, and 100 milligrams per deciliter for 40 years is 4,000.",
        unit: "LDL-years (mg/dL × years)",
        max: 6400,
        bars: [
          { label: "160 × 10 years", value: 1600, display: "1,600" },
          { label: "100 × 40 years", value: 4000, display: "4,000" },
          { label: "160 × 40 years", value: 6400, display: "6,400" },
        ],
        footnote: `Teaching picture of cumulative exposure, not a risk calculator. See [Ference et al., Eur Heart J 2017](${FERENCE_URL}).`,
      },
    },
    {
      type: "callout",
      title: "Could it be inherited? Familial hypercholesterolemia (FH)",
      id: "guide-fh",
      kind: "fh",
      paragraphs: [
        `FH is an inherited condition that keeps LDL high from birth. It affects roughly 1 in 250 to 1 in 300 people, and according to the [CDC](${CDC_FH_URL}) most people who have it have not been diagnosed. Lifetime LDL-years are high even when today’s reading is the first one anyone has written down.`,
        `The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) recommends genetic testing for adults with LDL over 190 mg/dL when no other cause is found, and checking close relatives.`,
      ],
      bullets: [
        "Your LDL has been 190 mg/dL or higher",
        "A parent, brother, sister, or child has very high LDL or has been diagnosed with FH",
        "A close relative had a heart attack or stroke before 55 in men or 65 in women",
      ],
    },
    {
      type: "table",
      title: "How much could lifestyle change LDL?",
      id: "guide-lifestyle",
      lede: "Averages from controlled trials. Individual results vary, and stacking changes adds up to less than the sum. Keep taking prescribed medicines. Do not stop or change them.",
      table: {
        columns: ["Change", "Average LDL drop in trials", "Main source"],
        rows: [
          ["Psyllium, about 10 g a day", "about 13 mg/dL", `[Jovanovski et al., 2018](${PSYLLIUM_URL})`],
          ["Plant sterols or stanols, 2 g a day", "about 8% (12% at 3 g)", `[Ras et al., 2014](${STEROL_URL})`],
          ["Oat beta-glucan, 3 g or more a day", "7–10 mg/dL", `[Ho et al., 2016](${HO_OATS_URL}); [Whitehead et al., 2014](${OATS_URL})`],
          ["Nuts, 1–2 oz a day", "about 5 mg/dL per ounce", `[Del Gobbo et al., 2015](${NUTS_URL})`],
          ["Saturated fat from 12% to 7% of calories", "about 7 mg/dL", `[Sacks et al., AHA 2017](${SACKS_URL})`],
          ["Portfolio diet (fiber, nuts, soy, sterols)", "about 17%", `[Chiavaroli et al., 2018](${PORTFOLIO_URL})`],
        ],
        footnote:
          "These drops are much smaller than a statin or a PCSK9 inhibitor. Food changes still add up, especially when LDL is only modestly above goal.",
      },
    },
    {
      type: "photo",
      photo: {
        src: "/learn/guides/how-ldl-leads-to-plaque-olive.jpg",
        alt: "A dish of butter beside a glass cruet of olive oil on linen.",
        caption:
          `Replacing butter with olive or canola oil is one repeatable swap. The [AHA advisory on dietary fats](${SACKS_URL}) found that swapping saturated fat for unsaturated fat lowers LDL on average.`,
      },
    },
    {
      type: "callout",
      title: "Why lower, for longer, matters",
      id: "guide-longer",
      kind: "green",
      paragraphs: [
        `In the [CTT analysis](${CTT_URL}), each ${LDL_MMOL_DIVISOR} mg/dL lower LDL cut major vascular events (heart attack, coronary death, stroke, or coronary revascularization) by about ${cttFewerPercent(1)}%. A person whose LDL has been 160 since young adulthood has already accumulated more plaque risk than someone who reached 160 last year. That is why family history, old lab slips, and age at first high reading belong in the visit, not only today’s number.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "guide-questions",
      items: [
        "Given my history, is my LDL goal 100, 70, or 55 mg/dL?",
        "Has my lipoprotein(a) been checked at least once?",
        "Could this be familial hypercholesterolemia, and should relatives be tested?",
        "If we change food, medicine, or both, when should we recheck, and what number would change the plan?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "guide-challenges",
      items: [
        { slug: "olive-oil-for-butter", name: "Swap Butter for Olive Oil", trials: "about 7 mg/dL · Sacks et al., 2017" },
        { slug: "oats-every-morning", name: "Eat More Oats or Barley", trials: "7–10 mg/dL at ≥3 g oat beta-glucan/day · Ho 2016 and Whitehead 2014" },
        { slug: "psyllium-10g-a-day", name: "Psyllium Husk 5-10 Grams", trials: "about 13 mg/dL at about 10 g/day · Jovanovski et al., 2018" },
        { slug: "try-the-portfolio-diet", name: "Try the Portfolio Diet", trials: "about 17% · Chiavaroli et al., 2018" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    {
      label: "Ference et al., Low-density lipoproteins cause atherosclerotic cardiovascular disease, Eur Heart J 2017",
      url: FERENCE_URL,
    },
    { label: "Cholesterol Treatment Trialists’ Collaboration, Lancet 2010", url: CTT_URL },
    { label: "Nicholls et al., GLAGOV, Effect of evolocumab on progression of coronary disease, JAMA 2016", url: GLAGOV_URL },
    { label: "Tabas, Williams and Borén, Subendothelial lipoprotein retention, Circulation 2007", url: RETENTION_URL },
    { label: "Sacks et al., AHA Presidential Advisory on dietary fats, Circulation 2017", url: SACKS_URL },
    { label: "CDC Office of Genomics, How Common Is Familial Hypercholesterolemia?, 2021", url: CDC_FH_URL },
    { label: "National Center for Health Statistics, Health Statistics Report No. 220, NHANES 2015–2018", url: NCHS_URL },
    { label: "Jovanovski et al., Am J Clin Nutr 2018 (psyllium)", url: PSYLLIUM_URL },
    { label: "Ras et al., Br J Nutr 2014 (plant sterols)", url: STEROL_URL },
    { label: "Ho et al., Br J Nutr 2016 (oat beta-glucan, 0.19 mmol/L)", url: HO_OATS_URL },
    { label: "Whitehead et al., Am J Clin Nutr 2014 (oat beta-glucan, 0.25 mmol/L)", url: OATS_URL },
    { label: "Del Gobbo et al., Am J Clin Nutr 2015 (nuts)", url: NUTS_URL },
    { label: "Chiavaroli et al., Prog Cardiovasc Dis 2018 (portfolio diet)", url: PORTFOLIO_URL },
  ],
};
