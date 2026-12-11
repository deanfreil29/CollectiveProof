import { namedMedicationGuides, otcSupplementGuides } from "@/lib/learn/guides";
import { proofCategory } from "@/lib/reviews/diet";
import { emptyScore } from "@/lib/reviews/present";
import type { ReviewListItem } from "@/lib/reviews/types";

export function presentProofCatalog(items: ReviewListItem[]): ReviewListItem[] {
  return expandProofSupplements(
    expandProofMedications(items.map((item) => ({ ...item, category: proofCategory(item.slug, item.category) }))),
  );
}

export function expandProofMedications(items: ReviewListItem[]): ReviewListItem[] {
  const bySlug = new Map(
    items.filter((item) => item.kind === "item").map((item) => [item.slug, item] as const),
  );

  const drugs = namedMedicationGuides().map((guide) => {
    const classSlug = guide.actionTarget?.startsWith("item/") ? guide.actionTarget.slice("item/".length) : null;
    const parent = (classSlug ? bySlug.get(classSlug) : undefined) ?? bySlug.get(guide.slug);

    return {
      kind: "item" as const,
      id: `learn:${guide.slug}`,
      slug: guide.slug,
      name: guide.title.replace(/, explained$/i, "").trim(),
      category: "med",
      type: parent?.type ?? "science_backed",
      conditions: guide.condition ? [guide.condition] : (parent?.conditions ?? []),
      target: parent?.target ?? "other",
      drugClass: null,
      score: parent?.score ?? emptyScore(),
      href: `/learn/${guide.slug}`,
    };
  });

  return [...items.filter((item) => item.category !== "med"), ...drugs];
}

function expandProofSupplements(items: ReviewListItem[]): ReviewListItem[] {
  const have = new Set(items.map((item) => item.slug));
  const extras = otcSupplementGuides
    .filter((guide) => !have.has(guide.slug))
    .map((guide) => ({
      kind: "item" as const,
      id: `learn:${guide.slug}`,
      slug: guide.slug,
      name: guide.title,
      category: "supplement",
      type: "science_backed",
      conditions: guide.condition ? [guide.condition] : ["blood_pressure", "cholesterol"],
      target: guide.condition === "blood_pressure" ? "blood_pressure" : "ldl",
      drugClass: null,
      score: emptyScore(),
      href: `/learn/${guide.slug}`,
    }));

  return [...items, ...extras];
}
