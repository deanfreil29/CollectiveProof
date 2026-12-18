import { isRetiredChallenge } from "./names.ts";

/** Draft or unpublished science-backed challenges. Medical and Learn pages must not link these. */
export const UNPUBLISHED_MISSION_SLUGS = new Set([
  "try-the-portfolio-diet",
  "switch-your-cooking-salt",
  "lift-twice-a-week",
  "take-an-alcohol-break",
]);

/**
 * Medical, Learn, and number pages may only link live + approved challenges, never unlisted.
 * When a live slug set from the catalog is provided, that set is the source of truth.
 */
export function isLinkableChallenge(slug: string, liveSlugs?: Set<string> | null) {
  if (!slug || isRetiredChallenge(slug)) {
    return false;
  }

  if (liveSlugs) {
    return liveSlugs.has(slug);
  }

  return !UNPUBLISHED_MISSION_SLUGS.has(slug);
}

export function linkableChallenges<T extends { slug: string }>(items: T[], liveSlugs?: Set<string> | null) {
  return items.filter((item) => isLinkableChallenge(item.slug, liveSlugs));
}
