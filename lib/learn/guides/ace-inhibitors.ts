import {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
} from "../../bp/evidence.ts";
import { CIR_2025_URL, HOPE_NEJM_URL, LAW_MRHA_URL, UPDATED } from "./common.ts";
import type { GuideSpec } from "./types.ts";

const HOPE_RRR = 22;

export const aceInhibitors: GuideSpec = {
  slug: "ace-inhibitors-explained",
  title: "ACE inhibitors, explained",
  section: "medications",
  condition: "blood_pressure",
  actionType: "see_reviews",
  actionTarget: "item/ace-inhibitor",
  kicker: `Last updated ${UPDATED} · Summarizes the ${GUIDELINE_FULL} and outcome trials. This is not a prescription.`,
  heroValue: `${HOPE_RRR}%`,
  heroUnit: "",
  heroSide: "relative drop in the combined end point of cardiovascular death, heart attack, or stroke with ramipril versus placebo in the HOPE trial",
  meaningTitle: "They block a hormone step that tightens blood vessels",
  meaning: [
    `ACE stands for **angiotensin-converting enzyme**. ACE inhibitors (names often ending in **-pril**, such as lisinopril, ramipril, and enalapril) slow the conversion of angiotensin I to angiotensin II, a peptide that tightens arteries and signals the adrenal gland to hold salt. Blood pressure falls. The kidneys and heart also see less of that signal, which is why this class is used after some heart attacks and in many people with diabetes or protein in the urine.`,
    `In the HOPE trial, ramipril 10 mg daily cut the combined rate of cardiovascular death, heart attack, or stroke by **${HOPE_RRR}%** versus placebo in high-risk people (relative risk 0.78) ([Yusuf et al., NEJM 2000](${HOPE_NEJM_URL})). Across blood-pressure drug classes, similar millimetre-of-mercury drops produce similar event reductions ([Law et al., BMJ 2009](${LAW_MRHA_URL})). The [${GUIDELINE_SHORT}](${CIR_2025_URL}) still lists ACE inhibitors as first-line options. Number look-up: [the blood pressure page](/bp).`,
  ],
  blocks: [
    {
      type: "cards",
      title: "What to watch for on this class",
      id: "ace-watch",
      lede: "A dry cough is common. Swelling of the face or tongue is an emergency.",
      cards: [
        {
          title: "Dry cough",
          body: "Bradykinin rises when ACE is blocked. A tickly cough can appear weeks later. Many people then switch to an angiotensin-receptor blocker (ARB). See [ARBs](/learn/arbs-explained).",
          graphic: "systolic",
        },
        {
          title: "Angioedema",
          body: "Sudden lip, tongue, or throat swelling is a reason to stop the drug and get emergency care. Do not retry another ACE inhibitor.",
          graphic: "organ",
        },
        {
          title: "Potassium and creatinine",
          body: "These drugs can raise potassium and change the kidney filtration number. That is why labs are checked after a start or a dose change, especially with a potassium-sparing diuretic or a salt substitute.",
          graphic: "snapshot",
        },
        {
          title: "Pregnancy",
          body: "ACE inhibitors are not used in pregnancy. If pregnancy is possible, ask about a different class before conceiving.",
          graphic: "office",
        },
      ],
    },
    {
      type: "chart",
      title: "HOPE: remaining combined events",
      id: "ace-chart",
      lede: "Relative remaining risk of cardiovascular death, heart attack, or stroke versus placebo.",
      chart: {
        aria: `Bar chart of remaining HOPE events: 100 percent on placebo, ${100 - HOPE_RRR} percent on ramipril.`,
        unit: "% remaining combined events vs placebo",
        max: 100,
        bars: [
          { label: "Placebo", value: 100, display: "100%" },
          { label: "Ramipril", value: 100 - HOPE_RRR, display: `${100 - HOPE_RRR}%` },
        ],
        footnote: `Relative risk 0.78 in [Yusuf et al., HOPE, NEJM 2000](${HOPE_NEJM_URL}). High-risk participants; not a promise for every person started on lisinopril at a lower dose.`,
      },
    },
    {
      type: "callout",
      title: "Do not stop this medicine on your own",
      id: "ace-stop",
      kind: "green",
      paragraphs: [
        `Missing doses lets pressure rebound. If cough, dizziness, or a lab change is the issue, call the prescriber. Collective Proof does not prescribe.`,
      ],
    },
    {
      type: "questions",
      title: "Questions to bring to your visit",
      id: "ace-questions",
      items: [
        "Is an ACE inhibitor the right first medicine for my kidneys, heart, and pressure?",
        "When should potassium and creatinine be rechecked?",
        "What should I do if a cough starts?",
        "Is this class safe if I could become pregnant?",
      ],
    },
  ],
  sources: [
    { label: `${GUIDELINE_FULL}, Circulation 2025`, url: CIR_2025_URL },
    { label: "Full text via ScienceDirect (same 2025 AHA/ACC blood pressure guideline)", url: GUIDELINE_URL },
    { label: "Yusuf et al., HOPE (ramipril), N Engl J Med 2000", url: HOPE_NEJM_URL },
    { label: "Law, Morris and Wald, Blood pressure reduction and events, BMJ 2009", url: LAW_MRHA_URL },
  ],
};
