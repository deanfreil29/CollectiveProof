import { GUIDELINE_FULL, GUIDELINE_SHORT, GUIDELINE_URL } from "../../bp/evidence.ts";
import { CIR_2025_URL, SPYRAL_LANCET_URL, SPYRAL_ONMED_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const SPYRAL_OFF_SBP = 3.9;
const SPYRAL_OFFICE = 6.5;

export const renalDenervation: GuideSpec = {
  slug: "renal-denervation",
  title: "Renal denervation",
  section: "procedures",
  condition: "blood_pressure",
  actionType: "see_reviews",
  actionTarget: "item/renal-denervation",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and sham-controlled trials. This is not a referral.`,
  heroValue: String(SPYRAL_OFF_SBP),
  heroUnit: "mm Hg",
  heroSide: "extra drop in 24-hour systolic pressure versus a sham procedure in SPYRAL HTN-OFF MED Pivotal, with no blood-pressure medicines",
  meaningTitle: "Burning or blocking kidney-nerve signals is an add-on, not a first tablet",
  meaning: [
    `The kidneys and brain talk over sympathetic nerves that run along the renal arteries. **Renal denervation** uses a catheter to interrupt those nerves, aiming to lower blood pressure without a daily pill — or on top of pills that are not enough. Early unblinded studies looked dramatic. Sham-controlled trials were more modest and more honest.`,
    `SPYRAL HTN-OFF MED Pivotal found a **${SPYRAL_OFF_SBP} mm Hg** greater drop in 24-hour systolic pressure versus sham at 3 months in people not on medicines, and a **${SPYRAL_OFFICE} mm Hg** greater drop in office systolic pressure ([Böhm et al., Lancet 2020](${SPYRAL_LANCET_URL})). SPYRAL HTN-ON MED tested the procedure on top of therapy; results were mixed across analyses as medicine use varied ([Mahfoud et al., Lancet 2022](${SPYRAL_ONMED_URL})). The [${GUIDELINE_SHORT}](${CIR_2025_URL}) treats this as a specialist option for selected resistant hypertension, not a substitute for chlorthalidone, an ACE inhibitor, or a CCB. Number look-up: [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "chart",
      title: "SPYRAL HTN-OFF MED: extra 24-hour systolic drop",
      id: "rdn-chart",
      lede: "Millimetres of mercury versus sham at 3 months, off medicines.",
      chart: {
        aria: `Bar chart of extra 24-hour systolic drop: 0 millimeters of mercury for sham, ${SPYRAL_OFF_SBP} for renal denervation.`,
        unit: "mm Hg extra 24-hour systolic vs sham",
        max: 8,
        bars: [
          { label: "Sham", value: 0, display: "0" },
          { label: "Denervation", value: SPYRAL_OFF_SBP, display: String(SPYRAL_OFF_SBP) },
        ],
        footnote: `[Böhm et al., Lancet 2020](${SPYRAL_LANCET_URL}). 3-month 24-hour systolic difference. Not a promise that you can stop medicines.`,
      },
    },
    {
      type: "cards",
      title: "Who even gets considered",
      id: "rdn-who",
      lede: "Resistant hypertension means the numbers are still high on a well-chosen three-drug mix, often including a thiazide-like diuretic.",
      cards: [
        {
          title: "Medicines first",
          body: "A specialist will look for leftover sodium, leftover alcohol, leftover OSA, and leftover non-adherence before offering a catheter to the kidney arteries.",
          graphic: "office",
        },
        {
          title: "Sham matters",
          body: "People’s readings fall when they join a trial. That is why a blinded sham arm is the evidence that counts here.",
          graphic: "snapshot",
        },
        {
          title: "Not a one-time cure",
          body: "Some people still need two or three medicines afterward. Plan for that instead of a procedure-shaped holiday.",
          graphic: "systolic",
        },
        {
          title: "Artery and kidney risk",
          body: "Any renal-artery catheter can injure the vessel. This belongs in a high-volume center with a clear indication.",
          graphic: "organ",
        },
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "rdn-questions",
      items: [
        "Have we truly optimized a three-drug regimen, including a thiazide-like diuretic and an MRA if needed?",
        "Is my hypertension confirmed on 24-hour monitoring?",
        "What 24-hour systolic change did sham-controlled trials show, and is that worth the procedural risk for me?",
        "Would I still need medicines afterward?",
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "Böhm et al., SPYRAL HTN-OFF MED, Lancet 2020", url: SPYRAL_LANCET_URL },
    { label: "Mahfoud et al., SPYRAL HTN-ON MED, Lancet 2022", url: SPYRAL_ONMED_URL },
  ],
};
