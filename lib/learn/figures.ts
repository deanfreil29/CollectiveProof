export type LearnFigureArt = {
  file: string;
  src: string;
  title: string;
  alt: string;
  steps: readonly string[];
};

// Captions are the "Read the graphic as text" lists from the Learn site.
// Infographic design notes (headline, suggested layout, panel text) are
// production briefs. The panel text is already the caption and the picture.
const figures = {
  "01-how-ldl-leads-to-plaque-in-your-arteries.svg": {
    file: "01-how-ldl-leads-to-plaque-in-your-arteries.svg",
    src: "/learn/01-how-ldl-leads-to-plaque-in-your-arteries.svg",
    title: "From LDL to plaque",
    alt: "From LDL to plaque. LDL travels in blood. Some particles enter the wall. Trapped particles help plaque grow. A clot can form if plaque breaks.",
    steps: [
      "LDL travels in blood.",
      "Some particles enter the wall.",
      "Trapped particles help plaque grow.",
      "A clot can form if plaque breaks.",
    ],
  },
  "02-how-to-read-your-cholesterol-panel.svg": {
    file: "02-how-to-read-your-cholesterol-panel.svg",
    src: "/learn/02-how-to-read-your-cholesterol-panel.svg",
    title: "One lab report, four clues",
    alt: "One lab report, four clues. Total cholesterol: 210 mg/dL HDL: 60 mg/dL Non-HDL: 210 − 60 = 150 mg/dL Find LDL on its own line.",
    steps: [
      "Total cholesterol: 210 mg/dL",
      "HDL: 60 mg/dL",
      "Non-HDL: 210 − 60 = 150 mg/dL",
      "Find LDL on its own line.",
    ],
  },
  "03-what-your-two-blood-pressure-numbers-mean.svg": {
    file: "03-what-your-two-blood-pressure-numbers-mean.svg",
    src: "/learn/03-what-your-two-blood-pressure-numbers-mean.svg",
    title: "One reading, two pressures",
    alt: "One reading, two pressures. Example: 132/76 mm Hg 132: pressure as the heart squeezes. 76: pressure between beats. 132 puts this reading in the stage 1 range.",
    steps: [
      "Example: 132/76 mm Hg",
      "132: pressure as the heart squeezes.",
      "76: pressure between beats.",
      "132 puts this reading in the stage 1 range.",
    ],
  },
  "04-get-a-home-blood-pressure-reading-you-can-trust.svg": {
    file: "04-get-a-home-blood-pressure-reading-you-can-trust.svg",
    src: "/learn/04-get-a-home-blood-pressure-reading-you-can-trust.svg",
    title: "Set up for a home reading",
    alt: "Set up for a home reading. Choose a cuff that fits. Avoid caffeine, exercise, and smoking for 30 minutes. Sit quietly for 5 minutes. Support your arm at heart level. Take 2 readings, at least 1 minute apart.",
    steps: [
      "Choose a cuff that fits.",
      "Avoid caffeine, exercise, and smoking for 30 minutes.",
      "Sit quietly for 5 minutes.",
      "Support your arm at heart level.",
      "Take 2 readings, at least 1 minute apart.",
    ],
  },
  "05-how-to-average-a-week-of-blood-pressure-readings.svg": {
    file: "05-how-to-average-a-week-of-blood-pressure-readings.svg",
    src: "/learn/05-how-to-average-a-week-of-blood-pressure-readings.svg",
    title: "Turn four readings into an average",
    alt: "Turn four readings into an average. Top: 140, 136, 132, 136 544 ÷ 4 = 136 Bottom: 84, 82, 80, 82 328 ÷ 4 = 82 Example average: 136/82 mm Hg",
    steps: [
      "Top: 140, 136, 132, 136",
      "544 ÷ 4 = 136",
      "Bottom: 84, 82, 80, 82",
      "328 ÷ 4 = 82",
      "Example average: 136/82 mm Hg",
    ],
  },
  "06-sodium-potassium-and-your-blood-pressure.svg": {
    file: "06-sodium-potassium-and-your-blood-pressure.svg",
    src: "/learn/06-sodium-potassium-and-your-blood-pressure.svg",
    title: "Change the mix in one lunch",
    alt: "Change the mix in one lunch. Start with familiar noodles. Use less of the seasoning packet. Add vegetables you enjoy. Check first if you have a potassium limit.",
    steps: [
      "Start with familiar noodles.",
      "Use less of the seasoning packet.",
      "Add vegetables you enjoy.",
      "Check first if you have a potassium limit.",
    ],
  },
  "07-how-to-spot-the-lower-sodium-choice-on-a-label.svg": {
    file: "07-how-to-spot-the-lower-sodium-choice-on-a-label.svg",
    src: "/learn/07-how-to-spot-the-lower-sodium-choice-on-a-label.svg",
    title: "Two cups change the math",
    alt: "Two cups change the math. Soup A: 480 mg per cup. Soup B: 290 mg per cup. Two cups: 960 mg or 580 mg. Same size bowl. Difference: 380 mg.",
    steps: [
      "Soup A: 480 mg per cup.",
      "Soup B: 290 mg per cup.",
      "Two cups: 960 mg or 580 mg.",
      "Same size bowl. Difference: 380 mg.",
    ],
  },
  "08-is-potassium-salt-a-good-fit-for-your-kitchen.svg": {
    file: "08-is-potassium-salt-a-good-fit-for-your-kitchen.svg",
    src: "/learn/08-is-potassium-salt-a-good-fit-for-your-kitchen.svg",
    title: "Before you change the shaker",
    alt: "Before you change the shaker. Do you add salt while cooking? Does the blend contain potassium chloride? Is it suitable for everyone eating? If suitable, replace usual salt with the same amount or less.",
    steps: [
      "Do you add salt while cooking?",
      "Does the blend contain potassium chloride?",
      "Is it suitable for everyone eating?",
      "If suitable, replace usual salt with the same amount or less.",
    ],
  },
  "09-build-a-dash-meal-from-foods-you-already-buy.svg": {
    file: "09-build-a-dash-meal-from-foods-you-already-buy.svg",
    src: "/learn/09-build-a-dash-meal-from-foods-you-already-buy.svg",
    title: "A DASH dinner from the pantry",
    alt: "A DASH dinner from the pantry. Start with rice or another grain. Add beans, fish, or chicken. Add frozen or fresh vegetables. Finish with herbs, lemon, or plain yogurt.",
    steps: [
      "Start with rice or another grain.",
      "Add beans, fish, or chicken.",
      "Add frozen or fresh vegetables.",
      "Finish with herbs, lemon, or plain yogurt.",
    ],
  },
  "10-order-a-lower-sodium-meal-you-still-look-forward-to.svg": {
    file: "10-order-a-lower-sodium-meal-you-still-look-forward-to.svg",
    src: "/learn/10-order-a-lower-sodium-meal-you-still-look-forward-to.svg",
    title: "Change one side at lunch",
    alt: "Change one side at lunch. Sandwich: 900 mg sodium. Soup: 650 mg. Fruit: 5 mg. Sandwich + soup: 1,550 mg. Sandwich + fruit: 905 mg.",
    steps: [
      "Sandwich: 900 mg sodium.",
      "Soup: 650 mg. Fruit: 5 mg.",
      "Sandwich + soup: 1,550 mg.",
      "Sandwich + fruit: 905 mg.",
    ],
  },
  "11-how-brisk-should-your-blood-pressure-walk-feel.svg": {
    file: "11-how-brisk-should-your-blood-pressure-walk-feel.svg",
    src: "/learn/11-how-brisk-should-your-blood-pressure-walk-feel.svg",
    title: "Try a short walking loop",
    alt: "Try a short walking loop. Start at an easy pace. Increase until you can talk but singing is hard. Turn back on a route you know. Ease down and log your minutes.",
    steps: [
      "Start at an easy pace.",
      "Increase until you can talk but singing is hard.",
      "Turn back on a route you know.",
      "Ease down and log your minutes.",
    ],
  },
  "12-strength-training-for-blood-pressure-one-set-at-a-time.svg": {
    file: "12-strength-training-for-blood-pressure-one-set-at-a-time.svg",
    src: "/learn/12-strength-training-for-blood-pressure-one-set-at-a-time.svg",
    title: "One controlled chair rise",
    alt: "One controlled chair rise. Sit with feet flat. Lean slightly forward. Breathe out and stand. Lower with control. Rest as needed.",
    steps: [
      "Sit with feet flat.",
      "Lean slightly forward.",
      "Breathe out and stand.",
      "Lower with control. Rest as needed.",
    ],
  },
  "13-alcohol-and-blood-pressure-what-changes-when-you-cut-back.svg": {
    file: "13-alcohol-and-blood-pressure-what-changes-when-you-cut-back.svg",
    src: "/learn/13-alcohol-and-blood-pressure-what-changes-when-you-cut-back.svg",
    title: "How much is one U.S. standard drink?",
    alt: "How much is one U.S. standard drink? 12 oz beer at 5% 5 oz wine at 12% 1.5 oz spirits at 40% Heavy daily drinking or past withdrawal? Ask before cutting back.",
    steps: [
      "12 oz beer at 5%",
      "5 oz wine at 12%",
      "1.5 oz spirits at 40%",
      "Heavy daily drinking or past withdrawal? Ask before cutting back.",
    ],
  },
  "14-how-soluble-fiber-can-lower-ldl.svg": {
    file: "14-how-soluble-fiber-can-lower-ldl.svg",
    src: "/learn/14-how-soluble-fiber-can-lower-ldl.svg",
    title: "From a fiber-rich bowl to LDL",
    alt: "From a fiber-rich bowl to LDL. Gel forms in the intestine. More bile acids leave in stool. The liver uses cholesterol to make more. LDL in the blood can fall over time.",
    steps: [
      "Gel forms in the intestine.",
      "More bile acids leave in stool.",
      "The liver uses cholesterol to make more.",
      "LDL in the blood can fall over time.",
    ],
  },
  "15-taking-psyllium-for-ldl-dose-water-and-timing.svg": {
    file: "15-taking-psyllium-for-ldl-dose-water-and-timing.svg",
    src: "/learn/15-taking-psyllium-for-ldl-dose-water-and-timing.svg",
    title: "Before your first psyllium drink",
    alt: "Before your first psyllium drink. Read grams of psyllium per serving. Use at least 8 fl oz liquid per powder dose. Stir and drink promptly. Never swallow dry. Ask about spacing from medicines.",
    steps: [
      "Read grams of psyllium per serving.",
      "Use at least 8 fl oz liquid per powder dose.",
      "Stir and drink promptly. Never swallow dry.",
      "Ask about spacing from medicines.",
    ],
  },
  "16-do-your-oats-have-enough-beta-glucan.svg": {
    file: "16-do-your-oats-have-enough-beta-glucan.svg",
    src: "/learn/16-do-your-oats-have-enough-beta-glucan.svg",
    title: "Read an oat label in three steps",
    alt: "Read an oat label in three steps. Find the dry serving size. Look for oat beta-glucan. Example: 1.5 g per serving. Two example servings supply 3 g.",
    steps: [
      "Find the dry serving size.",
      "Look for oat beta-glucan.",
      "Example: 1.5 g per serving.",
      "Two example servings supply 3 g.",
    ],
  },
  "17-a-scoop-of-beans-for-ldl-without-rushing-your-gut.svg": {
    file: "17-a-scoop-of-beans-for-ldl-without-rushing-your-gut.svg",
    src: "/learn/17-a-scoop-of-beans-for-ldl-without-rushing-your-gut.svg",
    title: "Make a bean portion work for you",
    alt: "Make a bean portion work for you. Start with a few spoonfuls if needed. Measure cooked, drained beans. Try lentils in sauce or beans in rice. Build toward your tolerated serving.",
    steps: [
      "Start with a few spoonfuls if needed.",
      "Measure cooked, drained beans.",
      "Try lentils in sauce or beans in rice.",
      "Build toward your tolerated serving.",
    ],
  },
  "18-lowering-saturated-fat-what-takes-its-place.svg": {
    file: "18-lowering-saturated-fat-what-takes-its-place.svg",
    src: "/learn/18-lowering-saturated-fat-what-takes-its-place.svg",
    title: "Describe both sides of the swap",
    alt: "Describe both sides of the swap. Butter in the pan → olive oil Creamy spread → white bean spread Nutrition label → grams per usual serving Log what changed and how often.",
    steps: [
      "Butter in the pan → olive oil",
      "Creamy spread → white bean spread",
      "Nutrition label → grams per usual serving",
      "Log what changed and how often.",
    ],
  },
  "19-olive-canola-or-coconut-pick-a-cooking-fat-for-the-job.svg": {
    file: "19-olive-canola-or-coconut-pick-a-cooking-fat-for-the-job.svg",
    src: "/learn/19-olive-canola-or-coconut-pick-a-cooking-fat-for-the-job.svg",
    title: "Choose oil for one familiar dish",
    alt: "Choose oil for one familiar dish. Tomato salad: try a flavorful olive oil. Skillet: try olive or canola oil. Spreads: compare saturated fat per serving. Track which fat the oil replaced.",
    steps: [
      "Tomato salad: try a flavorful olive oil.",
      "Skillet: try olive or canola oil.",
      "Spreads: compare saturated fat per serving.",
      "Track which fat the oil replaced.",
    ],
  },
  "20-coffee-and-ldl-does-your-brew-pass-through-paper.svg": {
    file: "20-coffee-and-ldl-does-your-brew-pass-through-paper.svg",
    src: "/learn/20-coffee-and-ldl-does-your-brew-pass-through-paper.svg",
    title: "Follow the last step into the cup",
    alt: "Follow the last step into the cup. French press: metal mesh. Paper drip: brewed coffee passes through paper. Cold brew: ask how it was filtered. At a café: “Is the batch brew paper-filtered?”",
    steps: [
      "French press: metal mesh.",
      "Paper drip: brewed coffee passes through paper.",
      "Cold brew: ask how it was filtered.",
      "At a café: “Is the batch brew paper-filtered?”",
    ],
  },
  "21-nuts-and-soy-two-practical-swaps-for-ldl.svg": {
    file: "21-nuts-and-soy-two-practical-swaps-for-ldl.svg",
    src: "/learn/21-nuts-and-soy-two-practical-swaps-for-ldl.svg",
    title: "Two swaps you can picture",
    alt: "Two swaps you can picture. Snack: pack unsalted nuts instead of a pastry. Dinner: use tofu in part of a stir-fry. 1 oz nuts is about 28 g. For tofu, check protein per serving.",
    steps: [
      "Snack: pack unsalted nuts instead of a pastry.",
      "Dinner: use tofu in part of a stir-fry.",
      "1 oz nuts is about 28 g.",
      "For tofu, check protein per serving.",
    ],
  },
  "22-plant-sterols-read-the-promise-and-the-portion.svg": {
    file: "22-plant-sterols-read-the-promise-and-the-portion.svg",
    src: "/learn/22-plant-sterols-read-the-promise-and-the-portion.svg",
    title: "Read a plant sterol product",
    alt: "Read a plant sterol product. Find added sterols per serving. 1,000 mg equals 1 g. Example: 2 servings at 1 g each = 2 g. Check suitability before use.",
    steps: [
      "Find added sterols per serving.",
      "1,000 mg equals 1 g.",
      "Example: 2 servings at 1 g each = 2 g.",
      "Check suitability before use.",
    ],
  },
  "23-the-portfolio-diet-four-ways-to-work-on-ldl.svg": {
    file: "23-the-portfolio-diet-four-ways-to-work-on-ldl.svg",
    src: "/learn/23-the-portfolio-diet-four-ways-to-work-on-ldl.svg",
    title: "The four foods in a Portfolio day",
    alt: "The four foods in a Portfolio day. Gel-forming fiber: oats. Nuts: unsalted walnuts. Plant protein: lentils or tofu. Plant sterols: a suitable fortified food.",
    steps: [
      "Gel-forming fiber: oats.",
      "Nuts: unsalted walnuts.",
      "Plant protein: lentils or tofu.",
      "Plant sterols: a suitable fortified food.",
    ],
  },
  "24-did-your-challenge-work-read-your-own-results-fairly.svg": {
    file: "24-did-your-challenge-work-read-your-own-results-fairly.svg",
    src: "/learn/24-did-your-challenge-work-read-your-own-results-fairly.svg",
    title: "Write a useful challenge review",
    alt: "Write a useful challenge review. Action: 4 walks a week for 6 weeks. Weekly average: 138/84 to 132/82 mm Hg. Context: a medicine changed halfway through. What helped: walking at lunch.",
    steps: [
      "Action: 4 walks a week for 6 weeks.",
      "Weekly average: 138/84 to 132/82 mm Hg.",
      "Context: a medicine changed halfway through.",
      "What helped: walking at lunch.",
    ],
  },
} as const satisfies Record<string, LearnFigureArt>;

// A challenge gets a picture when the source article's subject is that
// challenge, or when an existing challenge has no source protocol but the
// picture is that challenge's subject. Explainer pictures stay on articles.
const challengeFiles = {
  "psyllium-10g-a-day": ["15-taking-psyllium-for-ldl-dose-water-and-timing.svg"],
  "build-a-dash-plate": ["09-build-a-dash-meal-from-foods-you-already-buy.svg"],
  "30-minute-daily-walk": ["11-how-brisk-should-your-blood-pressure-walk-feel.svg"],
  "switch-to-filtered-coffee": ["20-coffee-and-ldl-does-your-brew-pass-through-paper.svg"],
  "cut-sodium": [
    "07-how-to-spot-the-lower-sodium-choice-on-a-label.svg",
    "10-order-a-lower-sodium-meal-you-still-look-forward-to.svg",
  ],
  "oats-every-morning": ["16-do-your-oats-have-enough-beta-glucan.svg"],
  "lift-twice-a-week": ["12-strength-training-for-blood-pressure-one-set-at-a-time.svg"],
  "add-a-scoop-of-beans": ["17-a-scoop-of-beans-for-ldl-without-rushing-your-gut.svg"],
  "olive-oil-for-butter": ["18-lowering-saturated-fat-what-takes-its-place.svg", "19-olive-canola-or-coconut-pick-a-cooking-fat-for-the-job.svg"],
  "take-an-alcohol-break": ["13-alcohol-and-blood-pressure-what-changes-when-you-cut-back.svg"],
  "switch-your-cooking-salt": ["08-is-potassium-salt-a-good-fit-for-your-kitchen.svg"],
  "try-the-portfolio-diet": ["23-the-portfolio-diet-four-ways-to-work-on-ldl.svg", "21-nuts-and-soy-two-practical-swaps-for-ldl.svg", "22-plant-sterols-read-the-promise-and-the-portion.svg"],
  "plant-sterols-2g-a-day": ["22-plant-sterols-read-the-promise-and-the-portion.svg"],
  "7-day-bp-baseline": ["04-get-a-home-blood-pressure-reading-you-can-trust.svg", "05-how-to-average-a-week-of-blood-pressure-readings.svg"],
} as const satisfies Record<string, readonly (keyof typeof figures)[]>;

const bySrc = new Map<string, LearnFigureArt>(
  Object.values(figures).map((figure) => [figure.src, figure]),
);

export function figureBySrc(src: string): LearnFigureArt | null {
  return bySrc.get(src) ?? null;
}

export function figuresForChallenge(slug: string): LearnFigureArt[] {
  const files = challengeFiles[slug as keyof typeof challengeFiles];
  if (!files) {
    return [];
  }

  return files.map((file) => figures[file]);
}
