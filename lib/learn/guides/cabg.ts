import { FREEDOM_URL, SYNTAX_NEJM_URL, UPDATED } from "./common.ts";
import { GUIDELINE_FULL, GUIDELINE_URL } from "../../ldl/evidence.ts";
import type { GuideSpec } from "./types.ts";

export const cabg: GuideSpec = {
  slug: "cabg-bypass-surgery",
  title: "CABG bypass surgery",
  section: "procedures",
  condition: "cholesterol",
  actionType: "see_reviews",
  actionTarget: "item/atorvastatin",
  kicker: `Last updated ${UPDATED} · Summarizes ${GUIDELINE_FULL} context and landmark trials. This is not a referral.`,
  heroValue: "CABG",
  heroUnit: "",
  heroSide: "coronary artery bypass grafting. For some people with complex three-vessel or left-main disease, especially with diabetes, surgery beat PCI for long-term events.",
  meaningTitle: "New plumbing past a blockage, not a cleaning of the old pipe",
  meaning: [
    `CABG uses a piece of artery or vein to route blood **around** a narrowed coronary artery. It is open-chest surgery (or a less invasive variant), not a wrist-catheter stent. Recovery is weeks, not an afternoon.`,
    `SYNTAX compared CABG with PCI in complex coronary disease and found fewer repeat procedures and, in higher-complexity anatomy, fewer major events with surgery ([Serruys et al., NEJM 2009](${SYNTAX_NEJM_URL})). FREEDOM compared CABG with PCI in people with diabetes and multi-vessel disease and found fewer deaths and heart attacks with CABG ([Farkouh et al., NEJM 2012](${FREEDOM_URL})). After either procedure, LDL, blood pressure, antiplatelet therapy, and smoking still decide the next decade. Number look-up: [the LDL page](/ldl).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "What the operation is asking of you",
      id: "cabg-what",
      lede: "Heart-team decisions weigh anatomy, diabetes, surgical risk, and what you want from recovery.",
      cards: [
        {
          title: "Grafts, not a single stent",
          body: "Surgeons typically bypass several arteries in one operation. A mammary artery graft can last decades if prevention holds.",
          graphic: "plaque",
        },
        {
          title: "Diabetes changes the comparison",
          body: "FREEDOM is why many people with diabetes and multi-vessel disease are offered surgery instead of a handful of stents ([Farkouh et al., 2012](${FREEDOM_URL})).",
          graphic: "snapshot",
        },
        {
          title: "Stroke and wound risk",
          body: "CABG has a higher early stroke and wound-infection risk than PCI. PCI has more repeat procedures. Neither is “safer” in every person.",
          graphic: "organ",
        },
        {
          title: "Prevention after the scar heals",
          body: "Vein grafts atherosclerosis if LDL stays high. The operation does not retire the statin.",
          graphic: "office",
        },
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "cabg-questions",
      items: [
        "Is my anatomy in a SYNTAX range where surgery has an event advantage?",
        "Does diabetes push this toward CABG rather than PCI?",
        "What is the stroke and recovery tradeoff for me?",
        "What LDL goal applies after surgery?",
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2026`, url: GUIDELINE_URL },
    { label: "Serruys et al., SYNTAX, N Engl J Med 2009", url: SYNTAX_NEJM_URL },
    { label: "Farkouh et al., FREEDOM, N Engl J Med 2012", url: FREEDOM_URL },
  ],
};
