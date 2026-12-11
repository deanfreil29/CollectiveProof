import { UPDATED } from "./common.ts";
import type { GuideBlock, GuideCard, GuideChart, GuideSource, GuideSpec, GuideTable } from "./types.ts";

export type MedicationSeed = {
  slug: string;
  title: string;
  condition: "blood_pressure" | "cholesterol";
  actionTarget: string;
  heroValue: string;
  heroUnit: string;
  heroSide: string;
  meaningTitle: string;
  meaning: string[];
  cards: GuideCard[];
  chart?: { title: string; id: string; lede: string; chart: GuideChart };
  table?: { title: string; id: string; lede?: string; table: GuideTable };
  related?: { href: string; label: string };
  questions: string[];
  sources: GuideSource[];
};

export function medicationGuide(seed: MedicationSeed): GuideSpec {
  const blocks: GuideBlock[] = [
    {
      type: "cards",
      title: "What this medicine is doing",
      id: `${seed.slug}-cards`,
      lede: "Collective Proof does not prescribe. Keep taking the tablet you were given until the prescriber changes it.",
      cards: seed.cards,
    },
  ];

  if (seed.chart) {
    blocks.push({ type: "chart", title: seed.chart.title, id: seed.chart.id, lede: seed.chart.lede, chart: seed.chart.chart });
  }

  if (seed.table) {
    blocks.push({ type: "table", title: seed.table.title, id: seed.table.id, lede: seed.table.lede, table: seed.table.table });
  }

  blocks.push({
    type: "callout",
    title: "Do not stop this medicine on your own",
    id: `${seed.slug}-stop`,
    kind: "green",
    paragraphs: [
      seed.related
        ? `Class background: [${seed.related.label}](${seed.related.href}). If side effects, pregnancy plans, or a lab change is the issue, call the prescriber.`
        : "If side effects, pregnancy plans, or a lab change is the issue, call the prescriber. Collective Proof does not prescribe.",
    ],
  });

  blocks.push({
    type: "questions",
    title: "Questions to bring to your visit",
    id: `${seed.slug}-questions`,
    items: seed.questions,
  });

  const kickerTopic =
    seed.condition === "blood_pressure"
      ? "the 2025 AHA/ACC blood pressure guideline and outcome trials. This is not a prescription"
      : "the 2026 ACC/AHA lipid guideline and outcome trials. This is not a prescription";

  return {
    slug: seed.slug,
    title: seed.title,
    section: "medications",
    condition: seed.condition,
    actionType: "see_reviews",
    actionTarget: seed.actionTarget,
    kicker: `Last updated ${UPDATED} · Summarizes ${kickerTopic}`,
    heroValue: seed.heroValue,
    heroUnit: seed.heroUnit,
    heroSide: seed.heroSide,
    meaningTitle: seed.meaningTitle,
    meaning: seed.meaning,
    blocks,
    sources: seed.sources,
  };
}
