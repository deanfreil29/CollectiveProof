import { GUIDELINE_FULL as BP_GUIDELINE_FULL } from "../../bp/evidence.ts";
import { COURAGE_NEJM_URL, ISCHEMIA_NEJM_URL, UPDATED } from "./common.ts";
import { GUIDELINE_FULL, GUIDELINE_URL } from "../../ldl/evidence.ts";
import type { GuideSpec } from "./types.ts";

export const pciStents: GuideSpec = {
  slug: "pci-stents-for-stable-coronary-disease",
  title: "PCI stents for stable coronary disease",
  section: "procedures",
  condition: "cholesterol",
  actionType: "see_reviews",
  actionTarget: "item/atorvastatin",
  kicker: `Last updated ${UPDATED} · Summarizes ${GUIDELINE_FULL} context and landmark trials. This is not a referral.`,
  heroValue: "OMT",
  heroUnit: "",
  heroSide: "optimal medical therapy. In stable coronary disease, opening a narrowed artery with a stent did not beat medicines for death or heart attack in COURAGE or ISCHEMIA.",
  meaningTitle: "A stent is plumbing for a blockage that is causing trouble now. It is not a substitute for LDL care.",
  meaning: [
    `PCI stands for **percutaneous coronary intervention**: a catheter, usually from the wrist or groin, inflates a balloon and often leaves a **stent** to hold an artery open. In a heart attack or unstable acute coronary syndrome, opening the culprit artery saves muscle. That emergency use is not the question this page is asking.`,
    `In **stable** coronary disease, COURAGE found that PCI plus optimal medical therapy did not reduce death or myocardial infarction versus medical therapy alone ([Boden et al., NEJM 2007](${COURAGE_NEJM_URL})). ISCHEMIA found the same for an invasive strategy versus a conservative strategy in people with moderate or severe ischemia ([Maron et al., NEJM 2020](${ISCHEMIA_NEJM_URL})). Stents can still help angina. They do not replace a statin, ezetimibe, or blood-pressure control. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "When PCI is the job, and when medicines are",
      id: "pci-when",
      lede: "The anatomy on an angiogram is not, by itself, a reason to stent a stable patient.",
      cards: [
        {
          title: "Acute blockage",
          body: "STEMI and many NSTE-ACS cases are about restoring flow now. That is a different evidence pile from stable angina.",
          graphic: "clot",
        },
        {
          title: "Stable symptoms",
          body: "COURAGE and ISCHEMIA say an upfront stent does not beat medicines for death or MI. It may still be offered for limiting angina after medicines.",
          graphic: "plaque",
        },
        {
          title: "The medicines are the prevention",
          body: "Antiplatelet therapy after a stent is mandatory for a defined time. Statins, blood-pressure drugs, and smoking cessation still do the long-term work.",
          graphic: "office",
        },
        {
          title: "Dual antiplatelet risk",
          body: "Two antiplatelet drugs raise bleeding. Do not stop them for a dental visit without the cardiologist’s plan.",
          graphic: "organ",
        },
      ],
    },
    {
      type: "table",
      title: "Two stable-disease trials",
      id: "pci-trials",
      lede: "Neither trial said stents are useless. Both said they are not better than medicines for death or MI in the groups they enrolled.",
      table: {
        columns: ["Trial", "Who", "What it found"],
        rows: [
          ["COURAGE, 2007", "Stable coronary disease", `PCI + medicines vs medicines: no death/MI reduction ([Boden et al.](${COURAGE_NEJM_URL}))`],
          ["ISCHEMIA, 2020", "Moderate or severe ischemia", `Invasive vs conservative: no reduction in ischemic events ([Maron et al.](${ISCHEMIA_NEJM_URL}))`],
        ],
      },
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "pci-questions",
      items: [
        "Is this angiogram being done for an acute syndrome or for stable symptoms?",
        "If my symptoms are stable, have we optimized medicines and LDL first?",
        "How long would I need two antiplatelet drugs after a stent?",
        "What is my LDL goal after this event?",
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: `${BP_GUIDELINE_FULL} still governs blood-pressure medicines around PCI`, url: "https://doi.org/10.1161/CIR.0000000000001356" },
    { label: "Boden et al., COURAGE, N Engl J Med 2007", url: COURAGE_NEJM_URL },
    { label: "Maron et al., ISCHEMIA, N Engl J Med 2020", url: ISCHEMIA_NEJM_URL },
  ],
};
