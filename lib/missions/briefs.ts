export type ChallengeBrief = {
  instruction: string;
  scienceBefore: string;
  scienceLink: string;
  scienceHref: string;
  scienceAfter: string;
  scienceAlso?: { before: string; link: string; href: string; after: string };
  scienceMore?: { before: string; link: string; href: string; after: string }[];
  sources?: { label: string; href: string }[];
  advice: string[];
  adviceImage?: { src: string; alt: string };
};

const briefs: Record<string, ChallengeBrief> = {
  "30-minute-daily-walk": {
    instruction: "Walk briskly for 30 minutes or more on most days, at least 150 minutes a week.",
    scienceBefore: "Brisk walking is associated with ",
    scienceLink: "about 4 to 5 mmHg",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
    scienceAfter: " lower blood pressure, ",
    scienceMore: [
      {
        before: "",
        link: "4 to 12 mg/dL",
        href: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
        after: " lower triglycerides, and ",
      },
      {
        before: "",
        link: "3 to 4 mg/dL",
        href: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
        after: " lower LDL.",
      },
    ],
    sources: [
      {
        label: "AHA physical activity statement, 2021",
        href: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
      },
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
      },
      {
        label: "JAMA hypertension review, 2022",
        href: "https://doi.org/10.1001/jama.2022.19590",
      },
    ],
    advice: [
      "Start with 10 comfortable minutes per walk. As that gets easier, add about five minutes at a time until you reach 30 brisk minutes, at a pace where you can talk but singing is hard.",
      "Shorter walks count. Two 15-minute walks can make the 30 minutes. Pick an indoor route when it is too hot or wet, or invite someone along so conversation helps you keep the pace.",
    ],
  },
  "cut-sodium": {
    instruction: "Keep sodium under 2,300 mg a day. Under 1,500 mg is the ideal.",
    scienceBefore: "Cutting sodium is associated with ",
    scienceLink: "5.4 to 8 mmHg",
    scienceHref: "https://pubmed.ncbi.nlm.nih.gov/11136953/",
    scienceAfter: " lower blood pressure, and the drop adds to the DASH pattern and weight loss.",
    sources: [
      {
        label: "DASH-Sodium trial, 2001",
        href: "https://pubmed.ncbi.nlm.nih.gov/11136953/",
      },
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
    ],
    advice: [
      "Cook at home, and limit restaurant, fast-food, and packaged meals. Those foods supply most of the sodium in a typical U.S. diet.",
      "Other high-sodium foods can include burgers, burritos and tacos, deli meats, eggs and omelets, pasta mixed dishes, pizza, chicken or turkey, savory snacks (such as chips, crackers, popcorn), and soups.",
      "Read the label. Use garlic, lemon, vinegar, and herbs in place of salt.",
    ],
  },
  "handful-of-nuts-daily": {
    instruction:
      "Eat a small handful of unsalted nuts most days, in place of a less healthy snack. A common serving is about 1 ounce (28 grams) — for example a small handful of almonds, walnuts, pecans, or cashews.",
    scienceBefore: "A small daily handful of tree nuts is linked with about ",
    scienceLink: "4.8 mg/dL",
    scienceHref: "https://pubmed.ncbi.nlm.nih.gov/26561616/",
    scienceAfter: " lower LDL (the cholesterol that can clog arteries).",
    sources: [
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
      },
      {
        label: "Tree nut review, 2015",
        href: "https://pubmed.ncbi.nlm.nih.gov/26561616/",
      },
    ],
    advice: [
      "A small handful is about 1 ounce, or 28 grams. Some examples may include almonds, walnuts, pecans, and cashews.",
      "Choose unsalted nuts and use them instead of a snack you already eat, such as a pastry, rather than adding them on top.",
    ],
    adviceImage: {
      src: "/challenges/handful-of-nuts-portion.jpg",
      alt: "One handful of almonds, walnuts, pecans, and cashews",
    },
  },
  "mediterranean-diet": {
    instruction:
      "Build meals around vegetables, fruit, beans, whole grains, fish, and olive oil, and cut back on processed food. Common servings include about ½ cup cooked vegetables or beans, 1 cup raw leafy greens, one medium fruit, about 1 tablespoon olive oil when you cook or dress food, a small handful of unsalted nuts (~1 ounce), and about 3 to 4 ounces cooked fish when you have seafood.",
    scienceBefore: "The Mediterranean diet is associated with ",
    scienceLink: "0.7 to 2 mmHg",
    scienceHref: "https://pubmed.ncbi.nlm.nih.gov/33143083/",
    scienceAfter: " lower blood pressure and ",
    scienceAlso: {
      before: "",
      link: "3 to 13.5 mg/dL",
      href: "https://pubmed.ncbi.nlm.nih.gov/33143083/",
      after: " lower LDL.",
    },
    advice: [
      "This is a pattern of everyday meals, not a special product. Vegetables, fruit, beans, lentils, and whole grains such as oats, brown rice, or whole-wheat bread make up most of the plate.",
      "Olive oil is the usual fat, in place of butter, for the pan and for vegetables.",
      "Have fish or seafood about twice a week. On other days, poultry, eggs, yogurt, or cheese can fill out the meal.",
      "A small handful of unsalted nuts most days fits this pattern. Some examples may include almonds, walnuts, and pistachios.",
      "Red meat, sweets, sugary drinks, and processed foods, such as packaged meals and pastries, are occasional rather than the base of the day. Water is the usual drink.",
    ],
  },
  "oats-every-morning": {
    instruction:
      "Eat oatmeal, oat bran, or barley every day. A common breakfast is about ½ cup dry rolled oats (about 40 g) cooked with water or a nut-based milk — that usually supplies about 1.5–2 g of oat beta-glucan. Guidance often aims for about 3 g across the day, so have a second oat serving later or use oat bran (about ⅓ cup dry is denser in beta-glucan).",
    scienceBefore:
      "The soluble fiber in oats (beta-glucan) helps your body clear some cholesterol from the blood. About three oat servings a day are linked with ",
    scienceLink: "under 5 mg/dL",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
    scienceAfter: " lower LDL (the cholesterol that can clog arteries).",
    sources: [
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
      },
      {
        label: "Functional foods review, 2017",
        href: "https://doi.org/10.1038/nrendo.2016.210",
      },
    ],
    advice: [
      "Cook about ½ cup dry rolled oats for breakfast, or stir oat bran into yogurt or soup. Barley works the same way at lunch or dinner.",
      "Weigh a dry serving once, then mark the fill line on a scoop so the next bowls match without measuring again.",
    ],
  },
  "olive-oil-for-butter": {
    instruction:
      "Cook with olive oil or canola oil instead of butter, lard, coconut oil, or palm oil. For a swap, a common amount is about 1 tablespoon of oil in place of a similar spoonful of butter.",
    scienceBefore: "Replacing those saturated fats with olive or canola oil is associated with ",
    scienceLink: "lower LDL",
    scienceHref: "https://pubmed.ncbi.nlm.nih.gov/41824590/",
    scienceAfter: ". The drop is larger as more of the saturated fat is replaced.",
    sources: [
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: "https://pubmed.ncbi.nlm.nih.gov/41824590/",
      },
      {
        label: "JACC commentary on supplements and LDL, 2023",
        href: "https://pubmed.ncbi.nlm.nih.gov/36599607/",
      },
    ],
    advice: [
      "Use about 1 tablespoon of the oil in the pan, on toast, or over cooked vegetables. Swap the amount you already use, rather than adding oil on top.",
      "Pick one meal you repeat, such as eggs for breakfast, so you practice the swap most days.",
    ],
  },
  "plant-sterols-2g-a-day": {
    instruction:
      "Aim for about 2 g of plant sterols or stanols a day with meals. Ordinary fruits, vegetables, and nuts only supply tiny amounts, so use fortified foods labeled with plant sterols or stanols — spreads, yogurts, yogurt drinks, or juices. One gram is 1,000 mg. Typical labeled servings: about 0.5–1 g per tablespoon of fortified spread (often about 2–4 tablespoons across the day), about 2 g in one fortified yogurt drink bottle, or about 1 g per cup of fortified juice (two cups). Add the labeled amounts until you reach about 2 g.",
    scienceBefore:
      "Plant sterols block some cholesterol from food from getting into your blood. About 2 grams a day is linked with ",
    scienceLink: "5% to 15%",
    scienceHref: "https://doi.org/10.1038/nrendo.2016.210",
    scienceAfter:
      " lower LDL (the cholesterol that can clog arteries). That drop can add to what a cholesterol medicine already does — keep taking prescribed medicine.",
    sources: [
      {
        label: "Functional foods review, 2017",
        href: "https://doi.org/10.1038/nrendo.2016.210",
      },
      {
        label: "National Lipid Association nutrition guidance, 2023",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S1933-2874(23)00185-X",
      },
    ],
    advice: [
      "Shop the margarine/spread aisle and the dairy case for packs that say “plant sterols” or “plant stanols” on the front, then check the Nutrition Facts for grams (or mg) per serving. One gram is 1,000 mg. If one serving lists 1 g, two servings make about 2 g; a 400 mg serving is under half a gram.",
      "Eat or drink the fortified food with a meal, not alone. A single yogurt-drink bottle that lists about 2 g covers the day; otherwise split spread or juice across breakfast and dinner until the label math adds up to about 2 g.",
    ],
  },
  "psyllium-10g-a-day": {
    instruction:
      "Take psyllium fiber every day with a full glass of water (at least 8 ounces). A common daily amount is about 5 to 10 grams of psyllium husk; a common starting amount is about 3.4 grams (often one rounded teaspoon of plain husk powder, or one labeled scoop of a flavored mix) at breakfast.",
    scienceBefore:
      "Psyllium is a gel-forming fiber that helps pull some cholesterol out of the body. About 5 to 10 grams a day is linked with ",
    scienceLink: "4% to 8%",
    scienceHref: "https://pubmed.ncbi.nlm.nih.gov/36599607/",
    scienceAfter: " lower LDL (the cholesterol that can clog arteries).",
    sources: [
      {
        label: "JACC commentary on supplements and LDL, 2023",
        href: "https://pubmed.ncbi.nlm.nih.gov/36599607/",
      },
      {
        label: "National Lipid Association nutrition guidance, 2023",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S1933-2874(23)00185-X",
      },
    ],
    advice: [
      "A full glass is at least 8 ounces. Stir the psyllium in and drink it right away. Work up to about 10 grams a day: start with 3.4 grams at breakfast, then add a lunch dose and a dinner dose after a few comfortable days.",
      "Separate psyllium from oral medications by about 2 hours.",
      "Check the label for grams of psyllium husk. A 5-gram scoop of flavored powder may contain less than 5 grams of husk.",
    ],
  },
  "switch-to-filtered-coffee": {
    instruction: "Drink paper-filtered or instant coffee instead of French press, boiled, or Turkish coffee.",
    scienceBefore: "About 6 cups a day of unfiltered coffee is associated with ",
    scienceLink: "17.8 mg/dL",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001454",
    scienceAfter: " higher LDL than paper-filtered coffee.",
    sources: [
      {
        label: "AHA caffeine statement, 2026",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001454",
      },
      {
        label: "Coffee, caffeine, and health, 2020",
        href: "https://www.nejm.org/doi/full/10.1056/NEJMra1816604",
      },
    ],
    advice: [
      "Use a paper-lined drip machine, a pour-over cone, or instant coffee. You can also pour finished French press coffee through a paper-lined cone.",
      "The LDL figure above is for about 6 cups a day. Keep your usual cup size and daily amount.",
    ],
  },
  "build-a-dash-plate": {
    instruction:
      "Fill half the plate with vegetables and fruit at every meal, and use low-fat dairy. For someone eating about 2,000 calories a day, aim for about 4–5 vegetable servings, 4–5 fruit servings, and 2–3 low-fat dairy servings. A common serving is ½ cup cooked vegetables, 1 cup raw leafy greens, one medium fruit, or 1 cup milk or yogurt.",
    scienceBefore: "The DASH pattern is associated with ",
    scienceLink: "5.5/3.0 mmHg",
    scienceHref: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
    scienceAfter: " lower blood pressure and ",
    scienceMore: [
      {
        before: "",
        link: "about 4 mg/dL",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
        after: " lower LDL.",
      },
    ],
    sources: [
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
      {
        label: "JAMA hypertension review, 2022",
        href: "https://doi.org/10.1001/jama.2022.19590",
      },
    ],
    advice: [
      "Half the plate is vegetables and fruit. A serving can be ½ cup of cooked vegetables, one medium fruit, or 1 cup of milk or yogurt. Switch whole milk, cream, and full-fat cheese to fat-free or low-fat dairy.",
      "Choose whole grains most often, and try beans or fish in place of fatty meat. Frozen berries and plain frozen vegetables let you use a little at a time.",
    ],
  },
  "lift-twice-a-week": {
    instruction: "Do strength exercises, such as weights, bands, push-ups, or squats, on 2 or 3 days a week.",
    scienceBefore: "Strength training is associated with ",
    scienceLink: "2 to 3.5 mmHg",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
    scienceAfter: " lower blood pressure, ",
    scienceMore: [
      {
        before: "",
        link: "6 mg/dL",
        href: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
        after: " lower LDL, and ",
      },
      {
        before: "",
        link: "8 mg/dL",
        href: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
        after: " lower triglycerides.",
      },
    ],
    sources: [
      {
        label: "AHA physical activity statement, 2021",
        href: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
      },
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
      },
      {
        label: "JAMA hypertension review, 2022",
        href: "https://doi.org/10.1001/jama.2022.19590",
      },
    ],
    advice: [
      "Leave a rest day between sessions. Warm up with five minutes of easy walking. Do 8–12 slow repetitions of squats or chair stands, push-ups or wall push-ups, and a band or weight move such as rows or arm curls. Breathe out as you lift, and rest a minute or two between moves.",
      "Use a sturdy chair without wheels for chair stands and balance. Water bottles can stand in for light weights.",
    ],
  },
  "add-a-scoop-of-beans": {
    instruction:
      "Eat beans, lentils, or chickpeas on most days. A common serving is about ½ to ⅔ cup cooked beans (roughly 130 grams), used in place of part of a usual grain or meat portion.",
    scienceBefore: "Beans, lentils, and chickpeas are linked with about ",
    scienceLink: "3 to 7 mg/dL",
    scienceHref: "https://pubmed.ncbi.nlm.nih.gov/42132198/",
    scienceAfter: " lower LDL (the cholesterol that can clog arteries).",
    sources: [
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: "https://pubmed.ncbi.nlm.nih.gov/41824590/",
      },
      {
        label: "Whole pulses review, 2026",
        href: "https://pubmed.ncbi.nlm.nih.gov/42132198/",
      },
    ],
    advice: [
      "A studied portion is about 130 grams of cooked beans, lentils, or chickpeas, roughly ⅔ cup. At lunch or dinner, replace part of your usual rice or meat. If you rarely eat beans, start with ¼ cup and work up as your stomach feels comfortable.",
      "Drain and rinse canned beans for a serving you can add straight to a meal.",
    ],
  },
  "take-an-alcohol-break": {
    instruction: "Aim for zero alcoholic drinks each day for 30 days.",
    scienceBefore: "Cutting back from about 2½ drinks a day is associated with ",
    scienceLink: "0 to 2.3 mmHg",
    scienceHref: "https://pubmed.ncbi.nlm.nih.gov/29253389/",
    scienceAfter: " lower blood pressure.",
    advice: [
      "If you drink heavily most days or have felt shaky or sweaty when alcohol wears off, get medical advice before trying an alcohol-free day.",
      "At the time you would usually pour a drink, pour something you enjoy, such as iced tea with lemon or a drink labeled 0.0% alcohol.",
    ],
  },
  "switch-your-cooking-salt": {
    instruction: "Replace regular table salt with a potassium-enriched salt substitute.",
    scienceBefore: "Potassium-enriched salt is associated with about ",
    scienceLink: "5 mmHg",
    scienceHref: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
    scienceAfter: " lower blood pressure on the top number and ",
    scienceMore: [
      {
        before: "",
        link: "1.5 mmHg",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
        after: " on the bottom number.",
      },
    ],
    sources: [
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
    ],
    advice: [
      "Each time you would salt food, use the same measured amount of the blend or less. Leave meals you already enjoy unsalted.",
      "Read the ingredients and percentages. A common blend is about 75% table salt and 25% potassium chloride. Some products are nearly all potassium chloride. People with kidney disease should ask their clinician before using one.",
    ],
  },
  "wall-sits": {
    instruction: "Do wall sits on 3 days a week: 4 holds of 2 minutes, with a rest between holds.",
    scienceBefore: "Isometric training, including wall sits, is associated with ",
    scienceLink: "6.7 mmHg",
    scienceHref: "https://pubmed.ncbi.nlm.nih.gov/41846839/",
    scienceAfter: " lower blood pressure on the top number and ",
    scienceMore: [
      {
        before: "",
        link: "2.7 mmHg",
        href: "https://pubmed.ncbi.nlm.nih.gov/41846839/",
        after: " on the bottom number.",
      },
    ],
    sources: [
      {
        label: "Isometric training meta-analysis, 2025",
        href: "https://pubmed.ncbi.nlm.nih.gov/41846839/",
      },
      {
        label: "Isometric exercise review, 2024",
        href: "https://doi.org/10.1007/s40279-024-02036-x",
      },
    ],
    advice: [
      "Stand with your back on a wall and your feet forward. Slide down until your knees are bent, as if sitting in a chair. Hold for 2 minutes, stand and rest, then repeat until you have done 4 holds.",
      "Breathe steadily through each hold. If 2 minutes is too hard, hold for less time or stay higher on the wall, and add time as it gets easier.",
      "Stop for chest pain, severe shortness of breath, or dizziness. People with a heart condition should ask their clinician before starting wall sits.",
    ],
  },
  "try-the-portfolio-diet": {
    instruction:
      "Each day, aim for about 45 g of nuts (a generous handful or two small handfuls), about 45 g of plant protein such as soy or beans (for example roughly ½ cup tofu plus beans across meals), about 20 g of gel-forming fiber from oats, barley, beans, or psyllium, and about 2 g of plant sterols from fortified spreads, yogurts, yogurt drinks, or juices labeled with plant sterols or stanols (add labeled amounts until you reach about 2 g).",
    scienceBefore: "The Portfolio diet is associated with ",
    scienceLink: "22 to 34 mg/dL",
    scienceHref: "https://pubmed.ncbi.nlm.nih.gov/29807048/",
    scienceAfter: " lower LDL.",
    advice: [
      "Split unsalted nuts between a snack and a meal. For plant protein, try soy or beans. Build the fiber with oats, beans, barley, or psyllium, and use a fortified food for the plant sterols.",
      "If you already do the oat or bean challenge, count those foods toward today's targets. Use these foods to replace butter or fatty meat.",
    ],
  },
  "lose-5-to-10-percent": {
    instruction: "If you are overweight, lose 5% to 10% of your body weight.",
    scienceBefore: "Losing excess weight is associated with ",
    scienceLink: "20% to 30%",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
    scienceAfter: " lower triglycerides and about ",
    scienceMore: [
      {
        before: "",
        link: "1 mmHg",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
        after: " lower blood pressure per kilogram lost.",
      },
    ],
    sources: [
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
      },
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
      {
        label: "Hypertension review, Annals of Internal Medicine, 2026",
        href: "https://doi.org/10.7326/annals-26-01311",
      },
    ],
    advice: [
      "Five to ten percent is the goal, not a crash diet. A pound or two a week is a steady pace. Use the food challenges you already follow, and keep portions a little smaller than usual.",
      "Skip this challenge if you are not overweight, or if you have an eating disorder. Ask your clinician before starting if you have diabetes or take blood pressure medicine.",
    ],
  },
  "fish-poultry-or-beans": {
    instruction:
      "Choose fish, skinless poultry, or beans instead of red and processed meat. A common cooked fish or poultry serving is about 3 to 4 ounces; for beans, about ½ cup cooked is a usual serving. Make one swap a day.",
    scienceBefore: "Plant protein instead of meat is associated with ",
    scienceLink: "7.7 mg/dL",
    scienceHref: "https://pubmed.ncbi.nlm.nih.gov/41824590/",
    scienceAfter: " lower LDL.",
    sources: [
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: "https://pubmed.ncbi.nlm.nih.gov/41824590/",
      },
    ],
    advice: [
      "Make one swap a day. Processed meat includes bacon, sausage, hot dogs, and deli meat. Skinless chicken or turkey, fish, and beans can take that place.",
      "Keep the cooking method simple. Frying the swap in butter puts the saturated fat back.",
    ],
  },
  "low-fat-dairy": {
    instruction:
      "Switch from whole milk, cream, and full-fat cheese to fat-free or low-fat dairy. A common dairy serving is about 1 cup of milk or yogurt, or about 1½ ounces of cheese.",
    scienceBefore: "The swap cuts saturated fat and is part of the DASH pattern, which is associated with ",
    scienceLink: "lower LDL and blood pressure",
    scienceHref: "https://pubmed.ncbi.nlm.nih.gov/41824590/",
    scienceAfter: ".",
    sources: [
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: "https://pubmed.ncbi.nlm.nih.gov/41824590/",
      },
      {
        label: "JAMA hypertension review, 2022",
        href: "https://doi.org/10.1001/jama.2022.19590",
      },
    ],
    advice: [
      "Start with the dairy you use most, such as milk in coffee or cheese on a sandwich. Fat-free or 1% milk, low-fat yogurt, and reduced-fat cheese are the swaps.",
      "Cream in cooking can move to low-fat milk or yogurt. Use the amount you already use.",
    ],
  },
  "skip-trans-fat": {
    instruction: "Avoid foods that list partially hydrogenated oil on the label.",
    scienceBefore: "Avoiding trans fat has ",
    scienceLink: "strong evidence",
    scienceHref: "https://doi.org/10.7326/aitc202306200",
    scienceAfter: " for lower LDL.",
    sources: [
      {
        label: "Dyslipidemia review, Annals of Internal Medicine, 2023",
        href: "https://doi.org/10.7326/aitc202306200",
      },
      {
        label: "ESC/EAS dyslipidemia guidelines, 2019",
        href: "https://doi.org/10.1093/eurheartj/ehz455",
      },
    ],
    advice: [
      "Read the ingredient list, not only the front of the package. Partially hydrogenated oil is the phrase to skip.",
      "It still shows up in some packaged pastries, frosting, and imported foods. Pick a product that does not list it.",
    ],
  },
  "one-serving-of-soy": {
    instruction:
      "Replace one serving of meat or dairy a day with soy, such as tofu, edamame, or soy milk. One serving is about ½ cup tofu, ½ cup shelled edamame, or about 1 cup soy milk.",
    scienceBefore: "Soy is one part of the Portfolio pattern. The combined pattern is associated with ",
    scienceLink: "about 26 mg/dL",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
    scienceAfter: " lower LDL.",
    sources: [
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
      },
    ],
    advice: [
      "One serving can be about ½ cup of tofu, a cup of edamame, or a cup of soy milk. Use it where you would have had meat or dairy.",
      "The 26 mg/dL figure is for the whole Portfolio pattern, not for soy by itself. Nuts, viscous fiber, and plant sterols are the other parts.",
    ],
  },
  "potassium-rich-foods": {
    instruction:
      "Eat potassium-rich foods every day, such as beans, leafy greens, potatoes, bananas, or yogurt. Common servings include one medium banana, about 1 cup cooked beans or yogurt, one medium potato, or about 1 cup cooked leafy greens.",
    scienceBefore: "More potassium from food is associated with about ",
    scienceLink: "2.4 mmHg",
    scienceHref: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
    scienceAfter: " lower blood pressure for each 50 mmol a day. That is about 2,000 mg of potassium.",
    sources: [
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
      {
        label: "JAMA hypertension review, 2022",
        href: "https://doi.org/10.1001/jama.2022.19590",
      },
    ],
    advice: [
      "Add one of these foods to a meal you already eat. A potato, a cup of beans, a banana, a bowl of yogurt, or a serving of leafy greens all count.",
      "This is food, not a potassium pill. People with kidney disease should ask their clinician before raising potassium.",
    ],
  },
  "daily-meditation": {
    instruction: "Meditate every day. Transcendental meditation has the strongest evidence.",
    scienceBefore: "Daily meditation is associated with ",
    scienceLink: "a modest drop",
    scienceHref: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
    scienceAfter: " in blood pressure, as an addition to the other steps.",
    sources: [
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
      {
        label: "AHA/ACC guideline summary, American Family Physician, 2026",
        href: "https://www.aafp.org/pubs/afp/issues/2026/1000/p432.html",
      },
    ],
    advice: [
      "Sit quietly for about 15 minutes and repeat a calming word or phrase. Transcendental meditation is a specific taught practice and is the form studied most often for blood pressure.",
      "Use it alongside the eating and activity steps. It is not a replacement for prescribed medicine.",
    ],
  },
  "slow-breathing": {
    instruction: "Practice slow, deep breathing every day.",
    scienceBefore: "Slow breathing is associated with ",
    scienceLink: "a modest drop",
    scienceHref: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
    scienceAfter: " in blood pressure, as an addition to the other steps.",
    sources: [
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
      {
        label: "Hypertension review, Annals of Internal Medicine, 2026",
        href: "https://doi.org/10.7326/annals-26-01311",
      },
    ],
    advice: [
      "Sit comfortably and breathe slowly and deeply for about 10 minutes. A quiet time you already have, such as before breakfast, makes it easier to repeat.",
      "Stop if you feel dizzy. This adds to the other steps and does not replace prescribed medicine.",
    ],
  },
  "yoga-or-tai-chi": {
    instruction: "Do yoga or tai chi several times a week.",
    scienceBefore: "Yoga or tai chi is associated with ",
    scienceLink: "a modest drop",
    scienceHref: "https://doi.org/10.1186/s13643-024-02744-5",
    scienceAfter: " in blood pressure. In one comparison, tai chi plus other lifestyle changes ranked highest.",
    sources: [
      {
        label: "Network meta-analysis of lifestyle approaches, 2024",
        href: "https://doi.org/10.1186/s13643-024-02744-5",
      },
      {
        label: "Hypertension review, Annals of Internal Medicine, 2026",
        href: "https://doi.org/10.7326/annals-26-01311",
      },
    ],
    advice: [
      "A beginner class or a short follow-along session is enough. Aim for several days a week, and skip any pose that hurts.",
      "Tai chi is slow and can be done in a small space. Use it with the eating and walking steps.",
    ],
  },
  "check-for-sleep-apnea": {
    instruction: "If you snore loudly or feel sleepy in the daytime, get tested for sleep apnea. Use CPAP every night if it is prescribed.",
    scienceBefore: "CPAP, when prescribed for sleep apnea, is associated with about ",
    scienceLink: "2 to 3 mmHg",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000000988",
    scienceAfter: " lower blood pressure.",
    sources: [
      {
        label: "AHA statement on sleep apnea and heart disease, 2021",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000000988",
      },
      {
        label: "Sleep apnea and cardiovascular disease review, 2023",
        href: "https://doi.org/10.1038/s41569-023-00846-6",
      },
    ],
    advice: [
      "Loud snoring plus daytime sleepiness is a reason to ask your clinician about a sleep study. The test, not this app, decides whether you have sleep apnea.",
      "If you are prescribed CPAP, wear it for the full night. Do not change the pressure settings yourself.",
    ],
  },
  "sleep-7-9-hours": {
    instruction: "Plan a sleep window that gives you 7 to 9 hours in bed most nights.",
    scienceBefore: "Getting enough sleep is recommended for ",
    scienceLink: "heart-healthy blood pressure habits",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001064",
    scienceAfter: ". Short sleep is linked with higher cardiovascular risk.",
    sources: [
      {
        label: "AHA sleep and cardiovascular health statement, 2022",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001064",
      },
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
    ],
    advice: [
      "Keep a steady bedtime and wake time when you can. Dim screens in the hour before bed, and keep the room cool and dark.",
      "Loud snoring plus daytime sleepiness is a reason to ask about a sleep study. This challenge does not treat sleep apnea.",
    ],
  },
  "avoid-sugar-sweetened-drinks": {
    instruction: "Do not drink sugar-sweetened soda, sweet tea, energy drinks, or juice drinks with added sugar. Choose water or unsweetened drinks instead.",
    scienceBefore: "Limiting sugar-sweetened drinks is recommended in ",
    scienceLink: "heart and cholesterol guidance",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
    scienceAfter: " because these drinks add sugar and are linked with weight gain and higher triglycerides.",
    sources: [
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
      },
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
    ],
    advice: [
      "Keep a filled water bottle where you usually reach for a sweet drink. Sparkling water with lemon can stand in for soda.",
      "Check labels on bottled teas and sports drinks for added sugar.",
    ],
  },
  "quit-smoking": {
    instruction:
      "Do not smoke cigarettes, cigars, or other smoked tobacco today. Pair that with a quit plan: coaching, an app, and medicine when they fit you.",
    scienceBefore: "Quitting smoking is one of the strongest steps for ",
    scienceLink: "lower cardiovascular risk",
    scienceHref: "https://www.cdc.gov/tobacco/about/how-to-quit.html",
    scienceAfter:
      ". Counseling plus FDA-approved medicine gives the best chance of quitting for good. This challenge supports quitting; it does not promise a specific blood pressure or cholesterol change.",
    sources: [
      {
        label: "CDC: How to quit smoking",
        href: "https://www.cdc.gov/tobacco/about/how-to-quit.html",
      },
      {
        label: "Smokefree.gov (NCI)",
        href: "https://smokefree.gov/",
      },
      {
        label: "CDC: combining quit-smoking medicines",
        href: "https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/quit-smoking-medications/how-to-use-quit-smoking-medicines/how-to-combine-medicines.html",
      },
      {
        label: "FDA: nicotine replacement therapy information",
        href: "https://www.fda.gov/consumers/consumer-updates/want-quit-smoking-fda-approved-products-can-help",
      },
      {
        label: "American Cancer Society: how to quit smoking",
        href: "https://www.cancer.org/cancer/risk-prevention/tobacco/guide-to-quitting-smoking.html",
      },
    ],
    advice: [
      "Build a plan: pick a quit day, remove cigarettes, ashtrays, and lighters from home and car, and tell one supportive person. If you slip, note it, reset, and keep going—many people quit after more than one try.",
      "Free digital tools (not ads or affiliates): Smokefree.gov has a quit-plan builder, SmokefreeTXT daily texts, and the quitSTART app for check-ins, trigger alerts, craving tips, and getting back on track after a slip (https://smokefree.gov/ and https://smokefree.gov/tools-tips/quitstart). QuitGuide is another free federal-linked app for tracking cravings, stress, and progress (https://everytrycounts.betobaccofree.hhs.gov/). Use whichever you will actually open.",
      "Nicotine replacement therapy (NRT) is sold over the counter as a patch, gum, or lozenge. The patch gives a steady level of nicotine; gum or lozenge can cover breakthrough cravings. Many people do better with a patch plus gum or lozenge—follow the package and ask a pharmacist how to start. Prescription NRT (inhaler or nasal spray) needs a clinician. Practical guides: CDC how to quit and how to combine medicines, and FDA consumer pages on approved products.",
      "Prescription stop-smoking pills such as varenicline and bupropion can raise quit rates for some adults. This app does not prescribe them. Ask your clinician whether one fits you, what side effects to watch for, and how to combine a pill with counseling or NRT.",
      "Coaching: call 1-800-QUIT-NOW (1-800-784-8669) for free quitline counseling in the U.S. Ask about group classes at a clinic, hospital, or community program, and whether your employer or health plan covers counseling or medicine. Combining counseling with medicine usually works better than either alone.",
      "DRAFT, needs review. Nicotine withdrawal can include irritability, cravings, and trouble sleeping. If you smoke heavily or have heart disease, get medical advice before quitting abruptly. Keep taking prescribed medicines; do not stop or change them on your own.",
    ],
  },
  "quit-vaping": {
    instruction: "Do not use nicotine e-cigarettes, pods, or disposables today. Use clinician or quitline support when you have a plan.",
    scienceBefore: "Avoiding nicotine, including e-cigarettes, supports ",
    scienceLink: "heart-healthy habits",
    scienceHref: "https://www.heart.org/en/healthy-living/healthy-lifestyle/quit-smoking-tobacco/e-cigarettes-and-vaping",
    scienceAfter: ". This challenge supports quitting vaping; it does not promise a specific blood pressure change.",
    sources: [
      {
        label: "AHA e-cigarettes and vaping resources",
        href: "https://www.heart.org/en/healthy-living/healthy-lifestyle/quit-smoking-tobacco/e-cigarettes-and-vaping",
      },
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
    ],
    advice: [
      "Remove devices and pods from easy reach. Change the routines tied to vaping, and do not start smoking cigarettes to replace it.",
      "DRAFT, needs review. Call 1-800-QUIT-NOW (1-800-784-8669) in the U.S. for free quitline help. Ask a clinician before quitting abruptly if you use nicotine heavily.",
    ],
  },
  "attend-a-fitness-class-once-a-week": {
    instruction:
      "Attend one instructor-led fitness class this week (studio, gym, community center, or virtual). Confirm the booking, go, or make up another class before the week ends, and log the class and minutes.",
    scienceBefore: "Regular moderate-to-vigorous activity is recommended in ",
    scienceLink: "heart and blood pressure guidance",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
    scienceAfter: ". A weekly class is one structured way to keep that habit.",
    sources: [
      {
        label: "AHA physical activity statement, 2021",
        href: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
      },
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
    ],
    advice: [
      "Beginner, senior, or low-impact classes count. Put the class on your calendar and set a reminder the day before.",
      "Use the dashboard Near you tile when you want local class listings.",
    ],
  },
  "obtain-150-minutes-exercise-per-week": {
    instruction:
      "Accumulate about 150 minutes of moderate aerobic activity this week (or about 75 minutes vigorous) with any mix of walk, bike, swim, elliptical, dance, or similar — not walk-only. Log today’s minutes and your week-to-date total.",
    scienceBefore: "Meeting the weekly aerobic volume is a core lifestyle lever in ",
    scienceLink: "physical activity and blood pressure guidance",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
    scienceAfter: ", and it supports better lipid and cardiovascular risk profiles over time.",
    sources: [
      {
        label: "AHA physical activity statement, 2021",
        href: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
      },
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
      },
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
    ],
    advice: [
      "Break the week into chunks you can keep, such as five 30-minute sessions or shorter pieces across more days.",
      "Vigorous minutes can count about double toward the moderate total. Indoor options count when weather is bad.",
    ],
  },
  "complete-a-5k": {
    instruction:
      "Follow today’s plan type (easy run/walk, rest, or optional quality or longer day), check in with distance or time, and complete a 5K on race day or an equivalent timed 5K.",
    scienceBefore: "Building sustained aerobic habit through training supports ",
    scienceLink: "heart-healthy activity patterns",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
    scienceAfter: " linked with blood pressure and cholesterol benefit over time.",
    sources: [
      {
        label: "AHA physical activity statement, 2021",
        href: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
      },
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
    ],
    advice: [
      "A first 5K can be run/walk. Pick a race date about 6 to 8 weeks out, or time 5 kilometers on a known route.",
      "Use the dashboard Near you tile for local race listings when helpful.",
    ],
  },
  "complete-a-10k": {
    instruction:
      "Follow today’s plan type (easy day, rest, or one longer effort), check in with distance or time, and complete a 10K on race day or an equivalent timed 10K.",
    scienceBefore: "A longer weekly aerobic base supports fitness patterns linked with ",
    scienceLink: "blood pressure and LDL/CVD risk improvement",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
    scienceAfter: " over time when progressed sensibly.",
    sources: [
      {
        label: "AHA physical activity statement, 2021",
        href: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
      },
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
      },
    ],
    advice: [
      "Build from a comfortable 5K base when you can. Keep most miles easy. Plan about 8 to 12 weeks to race day if you are stepping up.",
      "Use Near you for local events when helpful.",
    ],
  },
  "complete-a-half-marathon": {
    instruction:
      "Check in on today’s key day type (long day, easy day, rest, or optional quality), log planned versus done, and finish a half marathon in race week after a taper.",
    scienceBefore: "Endurance training often raises weekly minutes well above guideline minimums and can support ",
    scienceLink: "blood pressure and lipid risk",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
    scienceAfter: " when progressed sensibly.",
    sources: [
      {
        label: "AHA physical activity statement, 2021",
        href: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
      },
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
    ],
    advice: [
      "Plan about 12 to 16 weeks to race day. Keep most days easy and protect sleep on long-week weeks.",
      "Use Near you for local halves when helpful.",
    ],
  },
  "complete-a-marathon": {
    instruction:
      "Check in on today’s plan type (long, easy, rest, or optional quality), favor consistency over hard prescriptions, and complete a marathon in race week after a taper.",
    scienceBefore: "High aerobic volume can support ",
    scienceLink: "blood pressure and cardiovascular risk markers",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
    scienceAfter: " when progressed carefully. This challenge is habit and milestone check-in only.",
    sources: [
      {
        label: "AHA physical activity statement, 2021",
        href: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
      },
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
      },
    ],
    advice: [
      "Plan about 16 to 20 or more weeks to race day. Build from a solid half-marathon base when you can.",
      "Use Near you for local marathons when helpful.",
    ],
  },
  "sign-up-and-finish-a-race": {
    instruction:
      "Confirm your race signup and date, follow today’s plan type (easy day, rest, or optional longer or quality day), check in with distance or time, and finish the race in race week after a taper.",
    scienceBefore: "Committing to a race date builds sustained aerobic training that supports ",
    scienceLink: "heart-healthy activity patterns",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
    scienceAfter: " linked with blood pressure and cholesterol benefit over time.",
    sources: [
      {
        label: "AHA physical activity statement, 2021",
        href: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
      },
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
    ],
    advice: [
      "Pick a distance that fits your current base — a fun run, 5K, or longer. Put the race date on your calendar.",
      "Use the dashboard Near you tile for local race listings when helpful.",
    ],
  },
  "finish-a-charity-walk-5-10-miles": {
    instruction:
      "Follow today’s plan type (easy walk, rest, or a longer practice day), check in with miles or minutes, and finish a charity walk of about 5 to 10 miles in event week after a taper.",
    scienceBefore: "A longer continuous walk builds aerobic minutes that support ",
    scienceLink: "blood pressure control and cardiovascular fitness",
    scienceHref: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
    scienceAfter: " linked with better lipid risk over time.",
    sources: [
      {
        label: "AHA physical activity statement, 2021",
        href: "https://www.ahajournals.org/doi/10.1161/HYP.0000000000000196",
      },
      {
        label: "ACC/AHA cholesterol guideline, 2026",
        href: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001423",
      },
      {
        label: "AHA/ACC blood pressure guideline, 2025",
        href: "https://linkinghub.elsevier.com/retrieve/pii/S0735-1097(25)06480-0",
      },
    ],
    advice: [
      "Pick a cause and date you care about. Build distance gradually with one longer walk each week.",
      "Use the dashboard Near you tile for local walk listings when helpful.",
    ],
  },
};

export function challengeBrief(slug: string) {
  return briefs[slug] ?? null;
}

export function challengeSlugs() {
  return Object.keys(briefs);
}
