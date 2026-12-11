import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
} from "../../bp/evidence.ts";
import { CIR_2025_URL, LIFE_URL, UPDATED, VALUE_LANCET_URL } from "./common.ts";
import type { GuideSpec } from "./types.ts";

export const arbsExplained: GuideSpec = {
  slug: "arbs-explained",
  title: "Angiotensin-receptor blockers, explained",
  section: "medications",
  condition: "blood_pressure",
  actionType: "see_reviews",
  actionTarget: "item/angiotensin-receptor-blocker",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and outcome trials. This is not a prescription.`,
  heroValue: "ARB",
  heroUnit: "",
  heroSide: "blocks the angiotensin II receptor rather than the ACE enzyme. Cough is less common than with ACE inhibitors.",
  meaningTitle: "Same hormone pathway, a different step",
  meaning: [
    `ARBs (names often ending in **-sartan**, such as losartan, valsartan, and candesartan) block the **AT1 receptor** that angiotensin II uses to tighten blood vessels. Blood pressure falls without the same bradykinin rise that causes ACE-inhibitor cough. The [${GUIDELINE_SHORT}](${CIR_2025_URL}) lists ARBs as first-line options, and they are the usual switch when ACE-inhibitor cough appears.`,
    `In LIFE, losartan-based therapy cut the primary composite of death, heart attack, or stroke versus atenolol-based therapy in people with high pressure and left-ventricular thickening (relative risk 0.87), with a larger stroke difference ([Dahlöf et al., Lancet 2002](${LIFE_URL})). VALUE compared valsartan-based and amlodipine-based therapy and found similar cardiac outcomes once blood pressure was controlled, with faster early control on amlodipine ([Julius et al., Lancet 2004](${VALUE_LANCET_URL})). Combining an ACE inhibitor and an ARB is generally avoided. Number look-up: [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "What to watch for on this class",
      id: "arb-watch",
      lede: "Labs still matter. Cough is less common, not impossible.",
      cards: [
        {
          title: "Potassium and creatinine",
          body: "Like ACE inhibitors, ARBs can raise potassium and change kidney numbers. Recheck labs after a start or a dose change, especially with a salt substitute or spironolactone.",
          graphic: "snapshot",
        },
        {
          title: "Pregnancy",
          body: "ARBs are not used in pregnancy. Ask about a different class before conceiving.",
          graphic: "office",
        },
        {
          title: "Angioedema history",
          body: "A history of ACE-inhibitor angioedema makes any renin-angiotensin drug a specialist conversation, not a casual switch.",
          graphic: "organ",
        },
        {
          title: "Do not stack ACE + ARB",
          body: "Two drugs on the same hormone pathway raise potassium and kidney risk without extra heart-attack prevention for most people.",
          graphic: "systolic",
        },
      ],
    },
    {
      type: "chart",
      title: "LIFE: remaining primary events versus atenolol",
      id: "arb-chart",
      lede: "Relative remaining risk of death, heart attack, or stroke in LIFE.",
      chart: {
        aria: "Bar chart of remaining LIFE primary events: 100 percent on atenolol-based therapy, 87 percent on losartan-based therapy.",
        unit: "% remaining primary events vs atenolol",
        max: 100,
        bars: [
          { label: "Atenolol-based", value: 100, display: "100%" },
          { label: "Losartan-based", value: 87, display: "87%" },
        ],
        footnote: `Relative risk 0.87 in [Dahlöf et al., LIFE, Lancet 2002](${LIFE_URL}). Participants had hypertension and left-ventricular hypertrophy. This is not a head-to-head with every beta blocker or every ARB dose.`,
      },
    },
    {
      type: "callout",
      title: "Do not stop this medicine on your own",
      id: "arb-stop",
      kind: "green",
      paragraphs: [
        `If dizziness, a lab change, or a planned pregnancy is the issue, call the prescriber. See [ACE inhibitors](/learn/ace-inhibitors-explained) if you are comparing cough.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "arb-questions",
      items: [
        "Is an ARB better than an ACE inhibitor for me because of cough, kidney disease, or both?",
        "When should potassium and creatinine be rechecked?",
        "Which other blood-pressure medicine should sit beside it?",
        "Is this class safe if I could become pregnant?",
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "Dahlöf et al., LIFE (losartan vs atenolol), Lancet 2002", url: LIFE_URL },
    { label: "Julius et al., VALUE (valsartan vs amlodipine), Lancet 2004", url: VALUE_LANCET_URL },
  ],
};
