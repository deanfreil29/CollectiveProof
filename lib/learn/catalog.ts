import { isLearnSection, type LearnSection } from "@/lib/learn/types";

/** Slugs retired from Learn even if a draft row is still in the database. */
export const retiredLearnSlugs = new Set([
  "how-to-average-a-week-of-blood-pressure-readings",
]);

// Known Learn slugs. Rows that still carry an older section name use this
// map. The same pairs are set in supabase/migrations/20261130220000_learn_sections.sql.
export const knownLearnSections: Record<string, LearnSection> = {
  "how-ldl-leads-to-plaque-in-your-arteries": "diet",
  "your-lipid-panel-decoded": "diet",
  "sodium-and-blood-pressure": "diet",
  "how-to-spot-the-lower-sodium-choice-on-a-label": "diet",
  "is-potassium-salt-a-good-fit-for-your-kitchen": "diet",
  "dash-style-eating": "diet",
  "order-a-lower-sodium-meal-you-still-look-forward-to": "diet",
  "soluble-fiber-and-ldl": "diet",
  "taking-psyllium-for-ldl-dose-water-and-timing": "diet",
  "do-your-oats-have-enough-beta-glucan": "diet",
  "a-scoop-of-beans-for-ldl-without-rushing-your-gut": "diet",
  "lowering-saturated-fat-what-takes-its-place": "diet",
  "olive-canola-or-coconut-pick-a-cooking-fat-for-the-job": "diet",
  "why-french-press-coffee-raises-ldl": "diet",
  "nuts-and-soy-two-practical-swaps-for-ldl": "diet",
  "plant-sterols-and-ldl": "diet",
  "the-portfolio-diet-four-ways-to-work-on-ldl": "diet",
  "non-hdl-and-apob": "diet",
  "understanding-triglycerides": "diet",
  "do-eggs-raise-cholesterol": "diet",
  "what-blood-pressure-numbers-mean": "lifestyle",
  "measuring-bp-at-home": "lifestyle",
  "walking-for-blood-pressure": "lifestyle",
  "strength-training-for-blood-pressure-one-set-at-a-time": "lifestyle",
  "alcohol-and-blood-pressure-what-changes-when-you-cut-back": "lifestyle",
  "did-your-challenge-work-read-your-own-results-fairly": "lifestyle",
  "understanding-systolic-and-diastolic": "lifestyle",
  "myth-high-blood-pressure-has-symptoms": "lifestyle",
  "myth-healthy-weight-means-healthy-cholesterol": "lifestyle",
  "ace-inhibitors-explained": "medications",
  "arbs-explained": "medications",
  "calcium-channel-blockers-explained": "medications",
  "ezetimibe-explained": "medications",
  "statin-muscle-aches": "medications",
  "mediterranean-diet-and-heart-risk": "diet",
  "intermittent-fasting-blood-pressure-and-cholesterol": "diet",
  "low-carb-diets-ldl-and-blood-pressure": "diet",
  "energy-drinks-blood-pressure-and-heart-rhythm": "diet",
  "pci-stents-for-stable-coronary-disease": "procedures",
  "cabg-bypass-surgery": "procedures",
  "carotid-endarterectomy": "procedures",
  "pad-stent-and-leg-artery-procedures": "procedures",
  "renal-denervation": "procedures",
  "ldl-apheresis-and-plasmapheresis": "procedures",
};

export function resolveLearnSection(section: string, slug: string): LearnSection | null {
  if (isLearnSection(section)) {
    return section;
  }

  return knownLearnSections[slug] ?? null;
}
