const dietChallengeSlugs = new Set([
  "add-a-scoop-of-beans",
  "avoid-sugar-sweetened-drinks",
  "build-a-dash-plate",
  "cut-sodium",
  "fish-poultry-or-beans",
  "handful-of-nuts-daily",
  "low-fat-dairy",
  "mediterranean-diet",
  "oats-every-morning",
  "olive-oil-for-butter",
  "one-serving-of-soy",
  "potassium-rich-foods",
  "skip-trans-fat",
  "switch-to-filtered-coffee",
  "switch-your-cooking-salt",
  "try-the-portfolio-diet",
]);

export function proofCategory(slug: string, category: string) {
  if (dietChallengeSlugs.has(slug)) {
    return "diet";
  }

  return category;
}
