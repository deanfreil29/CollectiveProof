// Cover photos live in public/learn/covers, one file per guide, the same
// way challenge photos live in public/challenges.
const learnCovers: Record<string, string> = {
  "how-ldl-leads-to-plaque-in-your-arteries": "A sealed blood collection tube with a gold cap on linen",
  "your-lipid-panel-decoded": "A sealed blood collection tube with a gold cap on linen",
  "sodium-and-blood-pressure": "Salt, spinach, a banana, and a potato on a wooden board",
  "how-to-spot-the-lower-sodium-choice-on-a-label": "A salt cellar beside herbs and lemon",
  "is-potassium-salt-a-good-fit-for-your-kitchen": "A salt cellar beside herbs and lemon",
  "dash-style-eating": "A DASH plate with vegetables, fruit, lean protein, and low-fat dairy",
  "order-a-lower-sodium-meal-you-still-look-forward-to": "A Mediterranean plate with greens, tomatoes, and fish",
  "soluble-fiber-and-ldl": "Oatmeal, lentils, and an apple",
  "taking-psyllium-for-ldl-dose-water-and-timing": "Psyllium husk beside a glass of water",
  "do-your-oats-have-enough-beta-glucan": "A bowl of oats with blueberries",
  "a-scoop-of-beans-for-ldl-without-rushing-your-gut": "Grilled fish, skinless chicken, and a bowl of beans",
  "lowering-saturated-fat-what-takes-its-place": "Butter on a plate beside a cruet of olive oil",
  "olive-canola-or-coconut-pick-a-cooking-fat-for-the-job": "A glass cruet of olive oil",
  "why-french-press-coffee-raises-ldl": "Pour-over coffee with a paper filter",
  "nuts-and-soy-two-practical-swaps-for-ldl": "Walnuts and almonds on linen",
  "plant-sterols-and-ldl": "Plant spread with whole-grain bread",
  "the-portfolio-diet-four-ways-to-work-on-ldl": "A Mediterranean plate with greens, tomatoes, and fish",
  "non-hdl-and-apob": "A sealed blood collection tube with a gold cap on linen",
  "understanding-triglycerides": "Grilled salmon, olive oil, and walnuts",
  "do-eggs-raise-cholesterol": "Eggs in a bowl beside spinach",
  "what-blood-pressure-numbers-mean": "A home blood pressure monitor, cuff, notebook, and pen",
  "measuring-bp-at-home": "A home blood pressure cuff on a table",
  "walking-for-blood-pressure": "A tree-lined walking path",
  "strength-training-for-blood-pressure-one-set-at-a-time": "A wooden chair and a pair of dumbbells",
  "alcohol-and-blood-pressure-what-changes-when-you-cut-back": "A glass of wine beside a glass of water with lemon",
  "did-your-challenge-work-read-your-own-results-fairly": "A home blood pressure monitor, cuff, notebook, and pen",
  "understanding-systolic-and-diastolic": "A folded blood pressure cuff and its tubing",
  "myth-high-blood-pressure-has-symptoms": "A home blood pressure cuff on a table",
  "myth-healthy-weight-means-healthy-cholesterol": "A modest plate of fish, vegetables, and a glass of water",
  "ace-inhibitors-explained": "White tablets in a small dish beside a glass of water",
  "arbs-explained": "Pale capsules beside an amber glass bottle",
  "calcium-channel-blockers-explained": "Peach tablets on a small plate",
  "ezetimibe-explained": "A white tablet beside a blank blister pack",
  "statin-muscle-aches": "Two tablets and a glass of water on a bedside table",
  "mediterranean-diet-and-heart-risk": "A Mediterranean plate with greens, tomatoes, and fish",
  "intermittent-fasting-blood-pressure-and-cholesterol": "A modest plate of fish, vegetables, and a glass of water",
  "low-carb-diets-ldl-and-blood-pressure": "A glass cruet of olive oil",
  "energy-drinks-blood-pressure-and-heart-rhythm": "A glass of wine beside a glass of water with lemon",
  "pci-stents-for-stable-coronary-disease": "A sealed blood collection tube with a gold cap on linen",
  "cabg-bypass-surgery": "A sealed blood collection tube with a gold cap on linen",
  "carotid-endarterectomy": "A folded blood pressure cuff and its tubing",
  "pad-stent-and-leg-artery-procedures": "A tree-lined walking path",
  "renal-denervation": "A home blood pressure monitor, cuff, notebook, and pen",
  "ldl-apheresis-and-plasmapheresis": "A sealed blood collection tube with a gold cap on linen",
};

export function learnCover(slug: string) {
  const alt = learnCovers[slug];

  if (alt) {
    return { src: `/learn/covers/${slug}.jpg`, alt };
  }

  return {
    src: "/learn/covers/ace-inhibitors-explained.jpg",
    alt: "Tablets in a small dish beside a glass of water",
  };
}
