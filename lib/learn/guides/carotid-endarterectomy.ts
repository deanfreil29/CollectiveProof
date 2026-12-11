import { NASCET_NEJM_URL, UPDATED } from "./common.ts";
import { GUIDELINE_FULL as BP_FULL, GUIDELINE_URL as BP_URL } from "../../bp/evidence.ts";
import type { GuideSpec } from "./types.ts";

const NASCET_RRR = 17;
const STENOSIS = "70–99%";

export const carotidEndarterectomy: GuideSpec = {
  slug: "carotid-endarterectomy",
  title: "Carotid endarterectomy",
  section: "procedures",
  condition: "blood_pressure",
  actionType: "see_reviews",
  actionTarget: "item/ace-inhibitor",
  kicker: `Last updated ${UPDATED} · Summarizes the ${BP_FULL} context and landmark trials. This is not a referral.`,
  heroValue: `${NASCET_RRR}`,
  heroUnit: "points",
  heroSide: `percentage-point drop in the two-year ipsilateral stroke rate with surgery plus medicines versus medicines alone for symptomatic ${STENOSIS} stenosis in NASCET`,
  meaningTitle: "Clearing plaque from the neck artery that already caused a warning",
  meaning: [
    `Carotid endarterectomy (CEA) is an operation to remove atherosclerotic plaque from the **internal carotid artery** in the neck, the vessel that supplies much of the brain. It is for selected people with a tight narrowing, especially after a **TIA or stroke** on that side. It is not a wellness scrape for a noisy artery on a screening ultrasound.`,
    `NASCET enrolled people with a recent hemisphere TIA or non-disabling stroke and **${STENOSIS}** stenosis. Two-year ipsilateral stroke was **26%** with medical care and **9%** with CEA plus medical care — a **${NASCET_RRR}**-point absolute reduction ([North American Symptomatic Carotid Endarterectomy Trial Collaborators, NEJM 1991](${NASCET_NEJM_URL})). Benefit depends on surgical risk being low. Blood pressure, LDL, antiplatelet therapy, and smoking still matter after the scar. Number look-up: [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "chart",
      title: "NASCET: two-year ipsilateral stroke",
      id: "cea-chart",
      lede: "Percent with ipsilateral stroke at two years in symptomatic 70–99% stenosis.",
      chart: {
        aria: "Bar chart of two-year ipsilateral stroke in NASCET: 26 percent with medical care, 9 percent with carotid endarterectomy plus medical care.",
        unit: "% ipsilateral stroke at 2 years",
        max: 30,
        bars: [
          { label: "Medicines alone", value: 26, display: "26%" },
          { label: "CEA + medicines", value: 9, display: "9%" },
        ],
        footnote: `[NASCET, NEJM 1991](${NASCET_NEJM_URL}). 26 − 9 = ${NASCET_RRR} percentage points. Symptomatic high-grade stenosis; not a screening statistic for silent bruits.`,
      },
    },
    {
      type: "cards",
      title: "Who this is — and is not — for",
      id: "cea-who",
      lede: "Asymptomatic milder narrowings are a different, smaller-benefit conversation.",
      cards: [
        {
          title: "Symptoms on that side",
          body: "A TIA or stroke matching the artery is why NASCET’s benefit was large. An incidental 50% narrowing is not that trial.",
          graphic: "clot",
        },
        {
          title: "Surgeon’s complication rate",
          body: "If peri-operative stroke and death are not low, the benefit evaporates. Ask for the operator’s numbers.",
          graphic: "office",
        },
        {
          title: "Stent versus surgery",
          body: "Carotid stenting is an alternative in selected necks. It is not automatically gentler. Ask which complications each option trades.",
          graphic: "snapshot",
        },
        {
          title: "The artery can re-narrow",
          body: "Prevention after CEA is the same as after a stroke: LDL, pressure, antiplatelet therapy, smoking. The operation is not a vaccine.",
          graphic: "plaque",
        },
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "cea-questions",
      items: [
        "Is this narrowing symptomatic, and how tight is it on a reliable imaging test?",
        "What is this surgeon’s peri-operative stroke and death rate?",
        "Is stenting or continuing medicines the better alternative for my neck and surgical risk?",
        "What LDL and blood-pressure goals apply after the procedure?",
      ],
    },
  ],
  sources: [
    { label: `${BP_FULL}, Circulation 2025`, url: BP_URL },
    { label: "NASCET Collaborators, N Engl J Med 1991", url: NASCET_NEJM_URL },
  ],
};
