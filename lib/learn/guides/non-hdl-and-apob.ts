import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL, LDL_MMOL_DIVISOR } from "../../ldl/evidence.ts";
import { SNIDERMAN_APOB_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const EXAMPLE_TOTAL = 210;
const EXAMPLE_HDL = 60;
const EXAMPLE_NON_HDL = EXAMPLE_TOTAL - EXAMPLE_HDL;

export const nonHdlAndApob: GuideSpec = {
  slug: "non-hdl-and-apob",
  title: "Non-HDL cholesterol and ApoB",
  section: "diet",
  condition: "cholesterol",
  actionType: "start_mission",
  actionTarget: "psyllium-10g-a-day",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and published studies`,
  heroValue: String(EXAMPLE_NON_HDL),
  heroUnit: "mg/dL",
  heroSide: `teaching non-HDL: total ${EXAMPLE_TOTAL} minus HDL ${EXAMPLE_HDL}`,
  meaningTitle: "One is cholesterol cargo. One is particle count.",
  meaning: [
    `**Non-HDL cholesterol** is total cholesterol minus HDL. In the teaching example, ${EXAMPLE_TOTAL} − ${EXAMPLE_HDL} = **${EXAMPLE_NON_HDL} mg/dL**. It adds up the cholesterol in every apoB-containing particle (LDL, VLDL, remnants). You can calculate it from a standard panel. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) uses it as a secondary target, especially when triglycerides are high and calculated LDL is less reliable.`,
    `**Apolipoprotein B (ApoB)** is a protein. Each LDL, VLDL, and remnant particle carries one ApoB. The ApoB number is therefore a particle count. When LDL-C looks “okay” but particles are small and numerous, ApoB (or non-HDL) can stay high. Discordance between LDL-C and ApoB is a reason clinicians order the extra test ([Sniderman et al., JAMA Cardiology 2019](${SNIDERMAN_APOB_URL})). Number look-up: [the ApoB page](/apob) and [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "table",
      title: "Teaching panel arithmetic",
      id: "apob-math",
      lede: "Non-HDL is subtraction. ApoB is a separate lab order.",
      table: {
        columns: ["Line", "Teaching value"],
        rows: [
          ["Total cholesterol", `${EXAMPLE_TOTAL} mg/dL`],
          ["HDL cholesterol", `${EXAMPLE_HDL} mg/dL`],
          ["Non-HDL (total − HDL)", `${EXAMPLE_NON_HDL} mg/dL`],
          ["ApoB", "a separate milligrams-per-deciliter protein assay"],
        ],
        footnote: `${EXAMPLE_TOTAL} − ${EXAMPLE_HDL} = ${EXAMPLE_NON_HDL}. If the lab used mmol/L, convert cholesterol by × ${LDL_MMOL_DIVISOR} before you compare to a US goal.`,
      },
    },
    {
      type: "cards",
      title: "When the extra numbers help",
      id: "apob-when",
      lede: "LDL-C remains the primary US treatment target. These lines catch mixed pictures.",
      cards: [
        {
          title: "Triglycerides are high",
          body: "Friedewald-calculated LDL can mislead when triglycerides rise. Non-HDL still adds up. See [How to read your cholesterol panel](/learn/your-lipid-panel-decoded).",
          graphic: "travel",
        },
        {
          title: "LDL-C at goal, ApoB not",
          body: "Smaller particles can pack less cholesterol each. Particle number (ApoB) stays high. That discordance is the clinical use of ApoB.",
          graphic: "enter",
        },
        {
          title: "On treatment",
          body: "After a statin, ezetimibe, or PCSK9 inhibitor, ApoB and non-HDL show whether leftover atherogenic particles remain.",
          graphic: "snapshot",
        },
        {
          title: "Not a DIY diagnosis",
          body: "Lab reference ranges are not your personal goal. Goals follow risk in the 2026 US lipid guideline.",
          graphic: "office",
        },
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "apob-questions",
      items: [
        "Should my next panel include ApoB, or is non-HDL enough?",
        "Is my non-HDL at the secondary goal for my risk?",
        "Could high triglycerides be making calculated LDL look better than it is?",
        "Has lipoprotein(a) been checked?",
      ],
    },
    {
      type: "challenges",
      title: "Challenges that work on this gap",
      id: "apob-challenges",
      items: [
        { slug: "psyllium-10g-a-day", name: "Psyllium Husk Challenge", trials: "about 13 mg/dL · Jovanovski et al., 2018" },
        { slug: "olive-oil-for-butter", name: "Swap Butter for Olive Oil", trials: "about 7 mg/dL · Sacks et al., 2017" },
        { slug: "try-the-portfolio-diet", name: "Try the Portfolio Diet", trials: "about 17% · Chiavaroli et al., 2018" },
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Sniderman et al., ApoB in clinical care, JAMA Cardiology 2019", url: SNIDERMAN_APOB_URL },
  ],
};
