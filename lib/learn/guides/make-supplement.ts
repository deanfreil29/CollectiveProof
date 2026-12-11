import { UPDATED } from "./common.ts";
import type { GuideCard, GuideSource, GuideSpec } from "./types.ts";

export type SupplementCondition = "blood_pressure" | "cholesterol";

export type SupplementSeed = {
  slug: string;
  title: string;
  conditions: SupplementCondition[];
  heroValue: string;
  heroUnit: string;
  heroSide: string;
  meaningTitle: string;
  meaning: string[];
  cards: GuideCard[];
  sources: GuideSource[];
};

const questions = [
  "Is this capsule safe with my prescriptions, including a statin or blood-pressure medicine?",
  "Which brand and milligram amount, if any, is worth trying — and for how many weeks before we recheck labs?",
  "Would food, a challenge, or a prescribed medicine do this job more reliably?",
  "What side effects or lab changes should send me in?",
];

export function supplementGuide(seed: SupplementSeed): GuideSpec {
  const both = seed.conditions.length > 1;
  const topic = both
    ? "blood-pressure and lipid research. This is not a prescription"
    : seed.conditions[0] === "blood_pressure"
      ? "blood-pressure research. This is not a prescription"
      : "lipid research. This is not a prescription";

  return {
    slug: seed.slug,
    title: seed.title,
    section: "supplements",
    condition: both ? null : seed.conditions[0],
    actionType: null,
    actionTarget: null,
    kicker: `Last updated ${UPDATED} · DRAFT · Summarizes ${topic}`,
    heroValue: seed.heroValue,
    heroUnit: seed.heroUnit,
    heroSide: seed.heroSide,
    meaningTitle: seed.meaningTitle,
    meaning: seed.meaning,
    blocks: [
      {
        type: "cards",
        title: "What this bottle is claiming",
        id: `${seed.slug}-cards`,
        lede: "Collective Proof does not prescribe. A supplement is not a reason to stop a medicine you were given.",
        cards: seed.cards,
      },
      {
        type: "callout",
        title: "Tell the prescriber before you start",
        id: `${seed.slug}-stop`,
        kind: "green",
        paragraphs: [
          "Over-the-counter does not mean risk-free. Brands vary. Some products interact with statins, blood-pressure tablets, or blood thinners. If you are pregnant, have liver, kidney, or bleeding problems, or already take a prescription for pressure or cholesterol, ask first.",
        ],
      },
      {
        type: "questions",
        title: "Questions to bring to your visit",
        id: `${seed.slug}-questions`,
        items: questions,
      },
    ],
    sources: seed.sources,
  };
}
