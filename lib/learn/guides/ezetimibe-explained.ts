import { cttFewerPercent } from "./math.ts";
import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL, LDL_MMOL_DIVISOR } from "../../ldl/evidence.ts";
import { IMPROVE_IT_NEJM_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const IMPROVE_IT_RRR = 6.4;
const EZETIMIBE_LDL_PCT = 20;

export const ezetimibeExplained: GuideSpec = {
  slug: "ezetimibe-explained",
  title: "Ezetimibe, explained",
  section: "medications",
  condition: "cholesterol",
  actionType: "see_reviews",
  actionTarget: "item/ezetimibe",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and outcome trials. This is not a prescription.`,
  heroValue: `${IMPROVE_IT_RRR}%`,
  heroUnit: "",
  heroSide: "relative drop in the composite of cardiovascular death, major coronary event, or nonfatal stroke when ezetimibe was added to simvastatin after acute coronary syndrome",
  meaningTitle: "It blocks cholesterol absorption in the gut, not the liver enzyme a statin blocks",
  meaning: [
    `Ezetimibe inhibits the **NPC1L1** transporter in the small intestine, so less cholesterol from food and bile is absorbed. The liver then pulls more LDL out of blood. Added to a statin, it typically lowers LDL by about another **${EZETIMIBE_LDL_PCT}%**. It is not a bile-acid resin and not a PCSK9 shot.`,
    `IMPROVE-IT randomized people after acute coronary syndrome to simvastatin plus ezetimibe versus simvastatin plus placebo. The primary composite fell with a hazard ratio of **0.936** (a **${IMPROVE_IT_RRR}%** relative reduction) over a median 6 years, with lower achieved LDL on the combination ([Cannon et al., NEJM 2015](${IMPROVE_IT_NEJM_URL})). That fits the broader rule from statin trials: about **${cttFewerPercent(1)}%** fewer major vascular events per ${LDL_MMOL_DIVISOR} mg/dL (1 mmol/L) lower LDL. The [${GUIDELINE_SHORT}](${GUIDELINE_URL}) uses ezetimibe when LDL stays above goal on a statin. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "How people actually take it",
      id: "eze-how",
      lede: "It is a once-daily tablet. It does not replace a statin you were told to take.",
      cards: [
        {
          title: "Add-on, not a contest",
          body: "The outcome evidence is on top of a statin after ACS. Some people who cannot take a statin use ezetimibe with other LDL drugs. That is a prescriber decision.",
          graphic: "snapshot",
        },
        {
          title: "Usually well tolerated",
          body: "Muscle aches are much less a class effect than with high-intensity statins. Report new unexplained muscle pain anyway.",
          graphic: "office",
        },
        {
          title: "Liver and gut",
          body: "Liver-enzyme checks still happen when it is paired with a statin. Diarrhea is possible. It is not an emergency on its own.",
          graphic: "produce",
        },
        {
          title: "Not a plant-sterol double",
          body: "Food sterols also block absorption a little. They do not replace this prescription. See [Plant sterols](/learn/plant-sterols-and-ldl).",
          graphic: "salt",
        },
      ],
    },
    {
      type: "chart",
      title: "IMPROVE-IT: remaining primary events",
      id: "eze-chart",
      lede: "Relative remaining risk of the trial’s primary composite versus simvastatin alone.",
      chart: {
        aria: `Bar chart of remaining IMPROVE-IT events: 100 percent on simvastatin plus placebo, ${100 - IMPROVE_IT_RRR} percent on simvastatin plus ezetimibe.`,
        unit: "% remaining primary events vs simvastatin alone",
        max: 100,
        bars: [
          { label: "Simvastatin", value: 100, display: "100%" },
          { label: "Simva + ezetimibe", value: 100 - IMPROVE_IT_RRR, display: `${(100 - IMPROVE_IT_RRR).toFixed(1)}%` },
        ],
        footnote: `Hazard ratio 0.936 in [Cannon et al., IMPROVE-IT, NEJM 2015](${IMPROVE_IT_NEJM_URL}). 1 − 0.936 = 0.064, or ${IMPROVE_IT_RRR}%. Median follow-up about 6 years after ACS.`,
      },
    },
    {
      type: "callout",
      title: "Do not stop this medicine on your own",
      id: "eze-stop",
      kind: "green",
      paragraphs: [
        `If you cannot swallow the tablet, think you are pregnant, or have new yellowing of the skin on combination therapy, call the prescriber. Collective Proof does not prescribe.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "eze-questions",
      items: [
        "Is my LDL still above the goal that would justify adding ezetimibe?",
        "Should this come before a PCSK9 inhibitor or bempedoic acid?",
        "How will we know it worked on the next panel?",
        "Any interactions with my other medicines?",
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Cannon et al., IMPROVE-IT, N Engl J Med 2015", url: IMPROVE_IT_NEJM_URL },
  ],
};
