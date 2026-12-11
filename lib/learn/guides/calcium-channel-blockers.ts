import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
} from "../../bp/evidence.ts";
import { ALLHAT_JAMA_URL, ASCOT_LANCET_URL, CIR_2025_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

export const calciumChannelBlockers: GuideSpec = {
  slug: "calcium-channel-blockers-explained",
  title: "Calcium-channel blockers, explained",
  section: "medications",
  condition: "blood_pressure",
  actionType: "see_reviews",
  actionTarget: "item/calcium-channel-blocker",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and outcome trials. This is not a prescription.`,
  heroValue: "CCB",
  heroUnit: "",
  heroSide: "first-line blood-pressure class. Dihydropyridines (amlodipine) relax arteries. Non-dihydropyridines (diltiazem, verapamil) also slow the heart.",
  meaningTitle: "Two families, one calcium channel, different jobs",
  meaning: [
    `Calcium-channel blockers (CCBs) limit calcium entry into muscle cells of the heart and arteries. **Dihydropyridines** such as amlodipine and nifedipine mainly relax arteries. **Non-dihydropyridines** such as diltiazem and verapamil also slow heart rate and are used for some arrhythmias. Ankle swelling is the everyday dihydropyridine effect, not a kidney failure alarm on its own.`,
    `ALLHAT found that amlodipine-based therapy matched chlorthalidone-based therapy for the primary coronary end point, with more heart-failure hospitalizations on amlodipine ([ALLHAT Officers, JAMA 2002](${ALLHAT_JAMA_URL})). ASCOT-BPLA found fewer major cardiovascular events on an amlodipine-based regimen than an atenolol-based regimen ([Dahlöf et al., Lancet 2005](${ASCOT_LANCET_URL})). The [${GUIDELINE_SHORT}](${CIR_2025_URL}) still lists dihydropyridine CCBs as first-line. Number look-up: [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "What to watch for on this class",
      id: "ccb-watch",
      lede: "Swollen ankles are common on amlodipine. Grapefruit matters for some members of the class.",
      cards: [
        {
          title: "Ankle swelling",
          body: "Amlodipine can swell feet by widening capillaries, not by flooding the body with salt. Raising a diuretic does not always fix it. A dose change or a different class might.",
          graphic: "snapshot",
        },
        {
          title: "Heart-rate CCBs",
          body: "Verapamil and diltiazem can stack with beta blockers to slow the pulse too far. That pair needs a clinician, not a home experiment.",
          graphic: "diastolic",
        },
        {
          title: "Grapefruit and some DHPs",
          body: "Grapefruit juice can raise levels of some dihydropyridines (felodipine is the classic teaching example). Ask about food interactions for your specific drug.",
          graphic: "produce",
        },
        {
          title: "Short-acting nifedipine",
          body: "Immediate-release nifedipine capsules are not a home “bring the numbers down fast” tool. Long-acting once-daily dihydropyridines are the usual blood-pressure form.",
          graphic: "office",
        },
      ],
    },
    {
      type: "callout",
      title: "Do not stop this medicine on your own",
      id: "ccb-stop",
      kind: "green",
      paragraphs: [
        `If swelling, palpitations, or constipation (more with verapamil) is the issue, call the prescriber. Keep taking it until you have a replacement plan.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "ccb-questions",
      items: [
        "Is a dihydropyridine or a heart-rate CCB the right family for me?",
        "How should we handle ankle swelling if it appears?",
        "Which other blood-pressure medicines pair well with this one?",
        "Any food or grapefruit rules for my specific drug?",
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "ALLHAT Officers, ALLHAT, JAMA 2002", url: ALLHAT_JAMA_URL },
    { label: "Dahlöf et al., ASCOT-BPLA, Lancet 2005", url: ASCOT_LANCET_URL },
  ],
};
