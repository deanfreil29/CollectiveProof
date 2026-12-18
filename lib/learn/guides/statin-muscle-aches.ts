import { cttFewerPercent } from "./math.ts";
import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL, LDL_MMOL_DIVISOR } from "../../ldl/evidence.ts";
import { STOMP_JAMA_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const STOMP_STATIN = 9.4;
const STOMP_PLACEBO = 4.6;
const STOMP_DIFF = Math.round((STOMP_STATIN - STOMP_PLACEBO) * 10) / 10;

export const statinMuscleAches: GuideSpec = {
  slug: "statin-muscle-aches",
  title: "Statin muscle aches: what the research says",
  section: "medications",
  condition: "cholesterol",
  actionType: "see_reviews",
  actionTarget: "item/atorvastatin",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and blinded trials. This is not a prescription.`,
  heroValue: `${STOMP_DIFF}`,
  heroUnit: "points",
  heroSide: `percentage-point difference in muscle symptoms: ${STOMP_STATIN}% on atorvastatin 80 mg versus ${STOMP_PLACEBO}% on placebo in the STOMP trial`,
  meaningTitle: "Symptoms are real. The extra rate versus placebo is smaller than clinic stories suggest.",
  meaning: [
    `Statins lower LDL by blocking HMG-CoA reductase in the liver. Across 26 statin trials, each ${LDL_MMOL_DIVISOR} mg/dL (1 mmol/L) lower LDL meant about **${cttFewerPercent(1)}%** fewer major vascular events (heart attack, coronary death, stroke, or coronary revascularization). Muscle aches are the reason many people stop. In routine care the stop rate looks high. In blinded trials the gap versus placebo is modest.`,
    `STOMP randomly assigned people to atorvastatin 80 mg or placebo and examined them for muscle symptoms. Myalgia occurred in **${STOMP_STATIN}%** on atorvastatin and **${STOMP_PLACEBO}%** on placebo ([Parker et al., JAMA Intern Med 2013](${STOMP_JAMA_URL})). That is a **${STOMP_DIFF}**-point absolute difference, not “half of people.” Severe muscle injury with dark urine (rhabdomyolysis) is rare and needs same-day care. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) still treats statins as first-line LDL drugs. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "chart",
      title: "STOMP: muscle symptoms in a blinded trial",
      id: "stomp-chart",
      lede: "Percent of participants with myalgia on atorvastatin 80 mg versus placebo.",
      chart: {
        aria: `Bar chart of STOMP myalgia: ${STOMP_PLACEBO} percent on placebo, ${STOMP_STATIN} percent on atorvastatin 80 milligrams.`,
        unit: "% with myalgia",
        max: 12,
        bars: [
          { label: "Placebo", value: STOMP_PLACEBO, display: `${STOMP_PLACEBO}%` },
          { label: "Atorvastatin 80 mg", value: STOMP_STATIN, display: `${STOMP_STATIN}%` },
        ],
        footnote: `[Parker et al., STOMP, JAMA Intern Med 2013](${STOMP_JAMA_URL}). ${STOMP_STATIN} − ${STOMP_PLACEBO} = ${STOMP_DIFF} percentage points. High-intensity atorvastatin; other doses and other statins were not this trial.`,
      },
    },
    {
      type: "cards",
      title: "What to do instead of stopping in silence",
      id: "stomp-do",
      lede: "Call the prescriber. A different statin, a lower dose, or an every-other-day plan is a clinic decision.",
      cards: [
        {
          title: "Timing and other causes",
          body: "New gym work, thyroid disease, vitamin D deficiency, and other drugs (including some antibiotics and fibrates) can ache on their own. Write when the pain started.",
          graphic: "snapshot",
        },
        {
          title: "Dark urine is not sore legs",
          body: "Severe weakness, cola-colored urine, fever, or feeling very ill needs urgent care. That pattern is rare and is not ordinary stiffness.",
          graphic: "organ",
        },
        {
          title: "Nocebo is not “fake”",
          body: "Expecting aches can increase reported aches. Blinded trials still found a small extra rate on drug. Both can be true.",
          graphic: "office",
        },
        {
          title: "Keep the prevention",
          body: "Stopping a statin after a heart attack is a larger risk for many people than ordinary aches. Ask about ezetimibe, bempedoic acid, or a PCSK9 drug if you truly cannot take a statin.",
          graphic: "plaque",
        },
      ],
    },
    {
      type: "callout",
      title: "Do not stop this medicine on your own",
      id: "stomp-stop",
      kind: "green",
      paragraphs: [
        `Collective Proof does not prescribe. If muscle symptoms started after a statin, contact the prescriber before the next dose rather than quitting and saying nothing at the next visit.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "stomp-questions",
      items: [
        "Could this pain be the statin, the gym, or something else?",
        "Should we check creatine kinase, thyroid, or vitamin D?",
        "Is a different statin or a lower intensity reasonable?",
        "If I cannot take any statin, what is the next LDL drug?",
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Parker et al., STOMP, JAMA Internal Medicine 2013", url: STOMP_JAMA_URL },
  ],
};
