import { BASIL_LANCET_URL, UPDATED } from "./common.ts";
import { GUIDELINE_FULL, GUIDELINE_URL } from "../../ldl/evidence.ts";
import type { GuideSpec } from "./types.ts";

export const padStent: GuideSpec = {
  slug: "pad-stent-and-leg-artery-procedures",
  title: "PAD stents and other leg-artery procedures",
  section: "procedures",
  condition: "cholesterol",
  actionType: "see_reviews",
  actionTarget: "item/atorvastatin",
  kicker: `Last updated ${UPDATED} · Summarizes ${GUIDELINE_FULL} context and landmark trials. This is not a referral.`,
  heroValue: "Walk",
  heroUnit: "",
  heroSide: "supervised walking still treats claudication. A stent is for selected blockages, especially when the limb is in danger.",
  meaningTitle: "Peripheral artery disease is atherosclerosis in the legs",
  meaning: [
    `Peripheral artery disease (PAD) is plaque in arteries that supply the legs (and sometimes arms). The everyday symptom is **claudication**: cramping in the calf after a predictable walking distance that eases with rest. A stent, balloon, or bypass is a procedure to open or go around a blockage. It is not the first treatment for mild claudication.`,
    `BASIL compared bypass surgery with balloon angioplasty as first procedures in people with severe limb ischemia and found similar amputation-free survival overall, with surgery looking better in people who lived longer ([Adam et al., Lancet 2005](${BASIL_LANCET_URL})). Device generations have changed since 2005; the principle has not: **revascularize to save tissue**, walk and treat LDL to save the rest of the arteries. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "Claudication versus a threatened limb",
      id: "pad-when",
      lede: "Rest pain, ulcers, or gangrene is a different urgency from “I stop at two blocks.”",
      cards: [
        {
          title: "Supervised walking",
          body: "A structured walking program is first-line for claudication. A stent that is not needed still needs antiplatelet drugs and can re-narrow.",
          graphic: "systolic",
        },
        {
          title: "Limb-threatening ischemia",
          body: "Rest pain, non-healing ulcers, or gangrene needs urgent vascular assessment. That is when angioplasty, a stent, or bypass earns its keep.",
          graphic: "organ",
        },
        {
          title: "BASIL’s lesson",
          body: "For severe ischemia, a durable bypass can beat a balloon that does not last, if you are well enough for surgery ([Adam et al., 2005](${BASIL_LANCET_URL})).",
          graphic: "snapshot",
        },
        {
          title: "The same plaque is in the heart",
          body: "PAD is a coronary-risk equivalent in spirit: high-intensity LDL lowering, blood pressure, antiplatelet therapy, and smoking cessation. A leg stent does not treat the coronary arteries.",
          graphic: "plaque",
        },
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "pad-questions",
      items: [
        "Is this claudication or chronic limb-threatening ischemia?",
        "Have we tried a supervised walking program before a stent for claudication?",
        "If a procedure is needed, is a balloon, a stent, or a bypass the more durable option for this artery?",
        "What LDL and antiplatelet plan applies after?",
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Adam et al., BASIL, Lancet 2005", url: BASIL_LANCET_URL },
  ],
};
