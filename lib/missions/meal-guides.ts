export type MealGuide = {
  shopping: string[];
  meals: string[];
};

const guides: Record<string, MealGuide> = {
  "oats-every-morning": {
    shopping: [
      "Plain rolled oats or steel-cut oats in a canister. Skip the flavored packets.",
      "Oat bran, for a second serving later in the day.",
      "Pearled barley, to cook like rice.",
      "Milk, or the milk you already drink.",
      "A banana, berries, or cinnamon.",
    ],
    meals: [
      "Breakfast bowl: cook about ½ cup dry rolled oats with water or milk.",
      "Overnight oats: the same ½ cup of oats with milk in a jar in the fridge.",
      "Stir about ⅓ cup dry oat bran into yogurt or soup.",
      "Cook barley and serve it at dinner in place of white rice.",
    ],
  },
  "add-a-scoop-of-beans": {
    shopping: [
      "Canned black beans, pinto beans, chickpeas, or lentils. No-salt-added if you see them.",
      "Dry lentils, if you would rather cook a pot. They soften in about 20 minutes.",
      "A can opener, if the cans need one.",
    ],
    meals: [
      "Rinse a can, then add about ½ to ⅔ cup of beans to a taco or a salad in place of some of the meat.",
      "Lentil soup: lentils, onion, carrot, and the broth you already use.",
      "Warm chickpeas with olive oil, garlic, and spinach.",
      "Mix beans into rice so part of the scoop is beans.",
    ],
  },
  "one-serving-of-soy": {
    shopping: [
      "Firm tofu, in the refrigerated case.",
      "Frozen shelled edamame.",
      "Unsweetened soy milk.",
    ],
    meals: [
      "About ½ cup of tofu cubes in a stir-fry in place of chicken or beef.",
      "About ½ cup of shelled edamame as a side, the way you would serve a vegetable.",
      "About 1 cup of soy milk on cereal or in coffee in place of dairy milk.",
      "Tofu cooked with vegetables at breakfast, in place of an egg or sausage.",
    ],
  },
  "handful-of-nuts-daily": {
    shopping: [
      "Unsalted almonds, walnuts, pecans, or cashews.",
      "A small jar or container so one handful is easy to see.",
    ],
    meals: [
      "A small handful (about 1 ounce) in the afternoon instead of chips or a pastry.",
      "Chopped walnuts on oatmeal.",
      "A few almonds with an apple.",
      "Unsalted nuts on a salad in place of croutons.",
    ],
  },
  "plant-sterols-2g-a-day": {
    shopping: [
      "A tub of spread that says plant sterols or plant stanols on the front. Look in the margarine aisle.",
      "A yogurt or a yogurt drink with plant sterols or stanols on the label.",
      "Juice only if the carton lists plant sterols or stanols. Regular juice does not count.",
      "Read the Nutrition Facts. You are aiming for about 2 grams in the day. 1 gram is 1,000 mg.",
    ],
    meals: [
      "Toast at breakfast with the fortified spread. Add up the tablespoons until the label reaches about 2 grams.",
      "A fortified yogurt with fruit at lunch.",
      "One yogurt-drink bottle with dinner, if the bottle says about 2 grams.",
      "Fortified juice with a meal, not by itself, when that is how the label adds up.",
    ],
  },
  "fish-poultry-or-beans": {
    shopping: [
      "Frozen fish fillets, or canned tuna or salmon in water.",
      "Skinless chicken breast or thigh, or ground turkey.",
      "Canned beans.",
      "Leave bacon, sausage, hot dogs, and deli meat for a different day. This swap replaces them.",
    ],
    meals: [
      "Baked or pan-cooked fish, about the size of your palm (about 3 to 4 ounces), with vegetables.",
      "Skinless chicken in a sandwich instead of salami.",
      "Beans on rice, or a bean chili, instead of ground beef.",
      "Tuna on a salad instead of a burger.",
    ],
  },
  "build-a-dash-plate": {
    shopping: [
      "Vegetables you will actually eat, fresh or plain frozen.",
      "Fruit, fresh or frozen.",
      "Fat-free or 1% milk, or low-fat yogurt.",
      "Whole-grain bread, oats, or brown rice.",
      "Beans, fish, or skinless chicken.",
    ],
    meals: [
      "Breakfast: oatmeal, a piece of fruit, and a cup of low-fat milk or yogurt.",
      "Lunch: a large salad or leftover vegetables, plus beans or tuna, and a piece of fruit.",
      "Dinner: half the plate vegetables, a palm-size piece of fish or chicken, and a whole grain.",
      "Snack: fruit, or a cup of low-fat yogurt.",
    ],
  },
  "low-fat-dairy": {
    shopping: [
      "Fat-free or 1% milk.",
      "Plain low-fat yogurt.",
      "Reduced-fat cheese.",
    ],
    meals: [
      "Milk in coffee or on cereal, switched from whole milk. A cup is one serving.",
      "A cup of low-fat yogurt with fruit.",
      "A sandwich with about 1½ ounces of reduced-fat cheese (about two thin slices) instead of full-fat cheese.",
      "Low-fat milk or yogurt in a soup or sauce where you used to use cream.",
    ],
  },
  "olive-oil-for-butter": {
    shopping: [
      "A bottle of olive oil for the pan and for salads.",
      "Canola oil if you want a mild oil for baking or higher heat.",
      "Leave butter, lard, coconut oil, and palm oil off this list. Those are the fats this swap replaces.",
    ],
    meals: [
      "Eggs cooked in about 1 tablespoon of olive oil instead of butter.",
      "Roasted vegetables tossed with olive oil.",
      "A salad with olive oil and vinegar instead of a creamy dressing.",
      "Canola oil in a muffin or a stir-fry where the recipe called for butter.",
    ],
  },
  "mediterranean-diet": {
    shopping: [
      "Vegetables and fruit.",
      "Beans or lentils.",
      "Oats, brown rice, or whole-wheat bread.",
      "Olive oil.",
      "Fish, fresh, frozen, or canned.",
      "Unsalted nuts.",
      "Yogurt or eggs for the days you do not have fish.",
    ],
    meals: [
      "Breakfast: oatmeal or yogurt with fruit and a few nuts.",
      "Lunch: bean soup, or tuna with vegetables and olive oil.",
      "Dinner: fish or chicken, a large serving of vegetables, and a whole grain cooked with olive oil.",
      "Snack: a small handful of unsalted nuts, or a piece of fruit.",
    ],
  },
  "try-the-portfolio-diet": {
    shopping: [
      "Unsalted nuts you can split into small handfuls.",
      "Tofu, soy milk, or canned beans.",
      "Oats, barley, or plain psyllium husk.",
      "A spread, yogurt, or yogurt drink that lists plant sterols or stanols.",
    ],
    meals: [
      "Breakfast: oats, plus a fortified yogurt or a spoon of the sterol spread on toast.",
      "A small handful of nuts with breakfast and another as a snack. That is about two small handfuls in the day.",
      "Lunch or dinner with tofu or beans in place of the meat.",
      "Barley, oat bran, or psyllium with a meal you already eat, so the fiber is not a separate project.",
    ],
  },
  "potassium-rich-foods": {
    shopping: [
      "Aim for about 2,000 mg of potassium from food across the day (that is the step tied to about 2.4 mmHg in the Science note). Stack a few of the servings below rather than relying on one food.",
      "Produce — bananas and oranges: about 1 medium banana (~400 mg) and 1 medium orange (~200 mg).",
      "Produce — potatoes and sweet potatoes: 1 medium potato or sweet potato, baked or boiled (~500 to 900 mg; potatoes are usually higher).",
      "Produce — tomatoes: 1 medium tomato, or about 1 cup tomato sauce or diced tomatoes (~250 to 400 mg).",
      "Produce — leafy greens: about 1 cup cooked spinach, Swiss chard, or beet greens (~600 to 800 mg). Fresh or plain frozen both work.",
      "Produce — avocados: about ½ medium avocado (~350 to 500 mg).",
      "Dairy and yogurt: about 1 cup plain low-fat yogurt or milk (~350 to 600 mg).",
      "Beans: about ½ to 1 cup cooked or rinsed canned beans, lentils, or chickpeas (~400 to 700 mg). No-salt-added if you see them.",
      "Fish: about 3 to 4 ounces cooked salmon, cod, or tuna (~300 to 500 mg). Fresh, frozen, or canned in water.",
      "Nuts and seeds: a small handful (~1 ounce) of unsalted almonds, pistachios, or pumpkin seeds (~200 to 300 mg).",
      "Pantry staples: no-salt-added canned beans and tomatoes, tomato sauce, dried lentils, plain frozen spinach, unsalted nuts or seeds, and dried fruit such as apricots or raisins for a small handful when fresh produce is short.",
    ],
    meals: [
      "Breakfast: 1 cup yogurt or milk plus 1 banana (~750 to 1,000 mg together).",
      "Lunch: a bean salad or chili with about ¾ cup beans, tomato, and greens (~800 to 1,200 mg).",
      "Dinner: a baked potato or sweet potato with about ½ avocado and a palm-size piece of fish (~900 to 1,400 mg).",
      "Snack: an orange, or a small handful of unsalted nuts or dried apricots (~200 to 400 mg).",
      "A full day that hits about 2,000 mg might look like banana + yogurt at breakfast, beans and tomato at lunch, and a potato with greens at dinner.",
    ],
  },
};

export function mealGuide(slug: string) {
  return guides[slug] ?? null;
}
