export type PlanPrompt = {
  key: string;
  before: string;
  after?: string;
  examples?: string[];
  hint?: string;
};

export type PlanAnswer = {
  key: string;
  value: string;
  hidden: boolean;
};

export const PLAN_PROMPTS: Record<string, PlanPrompt[]> = {
  "30-minute-daily-walk": [
    { key: "when", before: "I'll walk at", examples: ["7 a.m.", "after lunch", "after dinner"] },
    { key: "anchor", before: "I'll start right after", examples: ["my coffee", "work", "school drop-off"] },
    { key: "bundle", before: "While I walk, I'll listen to", examples: ["a podcast", "a playlist", "an audiobook"] },
  ],
  "skip-trans-fat": [
    { key: "stop", before: "I'll stop buying", examples: ["fried fast food", "stick margarine", "shortening"] },
    { key: "labels", before: "I'll check labels for", examples: ["partially hydrogenated oil"] },
    { key: "swap", before: "My go-to swap will be", examples: ["baked chips", "olive oil spread", "homemade popcorn"] },
  ],
  "build-a-dash-plate": [
    { key: "meal", before: "I'll add a vegetable to", examples: ["breakfast", "lunch", "dinner"] },
    { key: "fruit", before: "My go-to fruit will be", examples: ["bananas", "berries", "oranges"] },
    { key: "bundle", before: "While I prep food, I'll", examples: ["play music", "call a friend", "watch a show"] },
  ],
  "oats-every-morning": [
    { key: "when", before: "I'll have oats at", examples: ["breakfast", "lunch"] },
    { key: "topping", before: "I'll top them with", examples: ["berries", "cinnamon", "walnuts"] },
    { key: "bundle", before: "While I eat, I'll", examples: ["read the news", "watch a show"] },
  ],
  "plant-sterols-2g-a-day": [
    { key: "source", before: "I'll get sterols from", examples: ["sterol-added spread", "fortified juice", "sterol supplement"] },
    { key: "meal", before: "I'll have them with", examples: ["breakfast", "dinner"] },
    { key: "place", before: "I'll keep them", examples: ["by the coffee maker", "in my lunch bag"] },
  ],
  "switch-to-filtered-coffee": [
    { key: "method", before: "Brew coffee with", examples: ["a paper filter", "instant coffee", "a drip machine"] },
    {
      key: "cafe",
      before: "When ordering at a café, I'll order",
      examples: ["drip, pour-over, or cold brew", "drip coffee", "pour-over"],
    },
    {
      key: "avoid",
      before: "Avoid",
      examples: ["espresso, Americano, and French press", "French press", "the office espresso"],
    },
  ],
  "lose-5-to-10-percent": [
    { key: "weigh", before: "I'll weigh in every", examples: ["Monday morning", "Friday"] },
    { key: "portion", before: "One portion I'll shrink is", examples: ["pasta", "rice", "dessert"] },
    { key: "reward", before: "At each milestone, I'll", examples: ["buy new gear", "book a massage"] },
  ],
  "mediterranean-diet": [
    { key: "meal", before: "This week's meal will be", examples: ["salmon and veggies", "lentil soup"] },
    { key: "swap", before: "I'll swap", after: "for olive oil", examples: ["butter", "bottled dressing"] },
    { key: "bundle", before: "I'll cook while listening to", examples: ["a podcast", "music", "an audiobook"] },
  ],
  "obtain-150-minutes-exercise-per-week": [
    { key: "days", before: "I'll exercise on", examples: ["Mon/Wed/Fri", "weekday mornings"] },
    { key: "workout", before: "My workout will be", examples: ["brisk walking", "cycling", "swimming"] },
    { key: "bundle", before: "I'll save", after: "just for workouts", examples: ["a podcast", "a playlist", "a show"] },
  ],
  "psyllium-10g-a-day": [
    { key: "meal", before: "I'll take it with", examples: ["breakfast", "lunch", "dinner"] },
    { key: "mix", before: "I'll mix it into", examples: ["water", "a smoothie", "oatmeal"] },
    { key: "bundle", before: "While I drink it, I'll", examples: ["read the news", "scroll my phone"] },
  ],
  "quit-smoking": [
    { key: "date", before: "My quit date is", examples: ["this Monday", "Jan 1"] },
    { key: "craving", before: "When a craving hits, I'll", examples: ["chew gum", "take a walk", "text a friend"] },
    { key: "savings", before: "I'll put the savings toward", examples: ["a trip", "new shoes", "a nice dinner"] },
  ],
  "cut-sodium": [
    { key: "replace", before: "First salty food to replace:", examples: ["deli meat", "canned soup", "chips"] },
    { key: "season", before: "I'll season with", after: "instead", examples: ["lemon", "garlic", "herbs"] },
    { key: "eatout", before: "When I eat out, I'll order", examples: ["grilled, not fried", "sauce on the side"] },
  ],
  "attend-a-fitness-class-once-a-week": [
    { key: "class", before: "My class will be", examples: ["spin", "Pilates", "Zumba"] },
    { key: "when", before: "I'll go every", examples: ["Tuesday evening", "Saturday morning"] },
    { key: "reward", before: "Afterward, I'll treat myself to", examples: ["a smoothie", "a long shower"] },
  ],
  "avoid-sugar-sweetened-drinks": [
    { key: "stop", before: "I'll stop drinking", examples: ["soda", "sweet tea", "energy drinks"] },
    { key: "new", before: "My new go-to drink is", examples: ["sparkling water", "unsweetened iced tea"] },
    { key: "stock", before: "I'll keep", after: "in the fridge", examples: ["flavored seltzer", "lemon water"] },
  ],
  "complete-a-10k": [
    { key: "race", before: "My race is", hint: "race name & date" },
    { key: "days", before: "I'll train on", examples: ["Tue/Thu/Sat"] },
    { key: "bundle", before: "On runs, I'll listen to", examples: ["a playlist", "a podcast"] },
  ],
  "complete-a-5k": [
    { key: "race", before: "My 5K is", hint: "race name & date" },
    { key: "buddy", before: "I'll train with", examples: ["a friend", "a running club", "a couch-to-5K app"] },
    { key: "bundle", before: "On runs, I'll listen to", examples: ["a playlist", "a podcast"] },
  ],
  "complete-a-half-marathon": [
    { key: "race", before: "My half marathon is", hint: "race name & date" },
    { key: "longrun", before: "My long-run day is", examples: ["Saturday", "Sunday"] },
    { key: "reward", before: "After long runs, I'll", examples: ["get brunch", "stretch", "take an ice bath"] },
  ],
  "complete-a-marathon": [
    { key: "race", before: "My marathon is", hint: "race name & date" },
    { key: "plan", before: "I'll follow the", after: "plan", examples: ["Hal Higdon", "my coach's", "a running app's"] },
    { key: "bundle", before: "On long runs, I'll save", examples: ["an audiobook", "a podcast series"] },
  ],
  "one-serving-of-soy": [
    { key: "food", before: "My soy serving will be", examples: ["tofu", "edamame", "soy milk"] },
    { key: "meal", before: "I'll add it to", examples: ["a stir-fry", "a smoothie", "a salad"] },
    { key: "recipe", before: "I'll try a recipe from", examples: ["a cookbook", "a food blog", "YouTube"] },
  ],
  "potassium-rich-foods": [
    { key: "food", before: "My potassium food will be", examples: ["bananas", "potatoes", "beans"] },
    { key: "meal", before: "I'll eat it with", examples: ["breakfast", "lunch", "dinner"] },
    { key: "place", before: "I'll keep", after: "on the counter", examples: ["bananas", "avocados"] },
  ],
  "finish-a-charity-walk-5-10-miles": [
    { key: "event", before: "My charity walk is", hint: "event name & date" },
    { key: "cause", before: "I'm walking for", examples: ["heart health", "a loved one", "a cause"] },
    { key: "buddy", before: "I'll walk it with", examples: ["a friend", "family", "coworkers"] },
  ],
  "fish-poultry-or-beans": [
    { key: "swap", before: "I'll swap red meat for", examples: ["salmon", "chicken", "black beans"] },
    { key: "night", before: "My swap night is", examples: ["Monday", "Taco Tuesday"] },
    { key: "flavor", before: "I'll cook it with", examples: ["garlic and lemon", "a spice rub"] },
  ],
  "handful-of-nuts-daily": [
    { key: "nuts", before: "My nuts will be", examples: ["walnuts", "almonds", "pistachios"] },
    { key: "when", before: "I'll eat them at", examples: ["mid-morning", "lunch"] },
    { key: "place", before: "I'll keep them", examples: ["on my desk", "in a jar on the counter"] },
  ],
  "sign-up-and-finish-a-race": [
    { key: "race", before: "My race is", hint: "race name & date" },
    { key: "signup", before: "I'll sign up by", examples: ["this Friday", "end of the month"] },
    { key: "reward", before: "I'll celebrate by", examples: ["a nice dinner", "framing my bib"] },
  ],
  "slow-breathing": [
    { key: "anchor", before: "I'll do it right after", examples: ["waking up", "lunch", "getting into bed"] },
    { key: "place", before: "My breathing spot is", examples: ["my car", "the couch", "my desk"] },
    { key: "bundle", before: "While I breathe, I'll play", examples: ["calm music", "rain sounds"] },
  ],
  "low-fat-dairy": [
    { key: "item", before: "I'll switch to low-fat", examples: ["milk", "yogurt", "cheese"] },
    { key: "meal", before: "I'll have it with", examples: ["breakfast", "coffee"] },
    { key: "first", before: "I'll try", after: "first", examples: ["Greek yogurt", "1% milk"] },
  ],
  "olive-oil-for-butter": [
    { key: "use", before: "Oil instead of butter for", examples: ["eggs", "sautéing", "baking"] },
    { key: "place", before: "I'll keep the oil", examples: ["next to the stove"] },
    { key: "recipe", before: "First recipe I'll try:", examples: ["roasted veggies", "olive oil cake"] },
  ],
  "wall-sits": [
    { key: "anchor", before: "I'll do them right after", examples: ["brushing my teeth", "my morning coffee"] },
    { key: "place", before: "My wall-sit spot is", examples: ["the hallway", "the bedroom"] },
    { key: "bundle", before: "While I hold it, I'll", examples: ["watch a show", "listen to a song"] },
  ],
  "yoga-or-tai-chi": [
    { key: "when", before: "I'll practice on", examples: ["Sunday mornings", "weeknights"] },
    { key: "follow", before: "I'll follow", examples: ["a local class", "a YouTube video", "an app"] },
    { key: "after", before: "Afterward, I'll", examples: ["make tea", "journal"] },
  ],
  "check-for-sleep-apnea": [
    { key: "ask", before: "I'll ask", after: "about a sleep test", examples: ["my doctor"] },
    { key: "book", before: "I'll book it by", examples: ["this week", "end of the month"] },
    { key: "snore", before: "I'll ask", after: "if I snore", examples: ["my partner", "a roommate"] },
  ],
  "daily-meditation": [
    { key: "anchor", before: "I'll meditate right after", examples: ["waking up", "lunch", "work"] },
    { key: "tool", before: "I'll use", examples: ["Headspace", "Calm", "a timer"] },
    { key: "place", before: "My meditation spot is", examples: ["my bedroom", "a chair by the window"] },
  ],
  "quit-vaping": [
    { key: "date", before: "My quit date is", examples: ["this Monday"] },
    { key: "craving", before: "When a craving hits, I'll", examples: ["chew gum", "go for a walk", "drink water"] },
    { key: "tell", before: "I'll tell", after: "I'm quitting", examples: ["a friend", "a family member"] },
  ],
  "sleep-7-9-hours": [
    { key: "bedtime", before: "My bedtime is", examples: ["10:30 p.m."] },
    { key: "phone", before: "At night, my phone goes", examples: ["in the kitchen", "across the room"] },
    { key: "winddown", before: "My wind-down will be", examples: ["reading", "a shower", "stretching"] },
  ],
  "lift-twice-a-week": [
    { key: "days", before: "I'll lift on", examples: ["Mon/Wed", "Tue/Thu", "weekends"] },
    { key: "place", before: "I'll do it at", examples: ["the gym", "home", "a class"] },
    { key: "bundle", before: "I'll pair it with", examples: ["a playlist", "a podcast"] },
  ],
  "add-a-scoop-of-beans": [
    { key: "meal", before: "I'll add beans to", examples: ["lunch", "dinner", "a salad"] },
    { key: "place", before: "I'll keep them", examples: ["in the pantry", "cooked in the fridge"] },
    { key: "recipe", before: "I'll try them in", examples: ["chili", "tacos", "soup"] },
  ],
  "take-an-alcohol-break": [
    { key: "start", before: "My break starts", examples: ["this Monday", "this weekend"] },
    { key: "swap", before: "When I would drink, I'll", examples: ["have seltzer", "take a walk", "make tea"] },
    { key: "tell", before: "I'll tell", after: "I'm taking a break", examples: ["a friend", "my partner"] },
  ],
  "switch-your-cooking-salt": [
    { key: "where", before: "I'll switch the salt in", examples: ["the shaker", "recipes", "the table"] },
    { key: "place", before: "I'll keep the new salt", examples: ["by the stove"] },
    { key: "season", before: "I'll season with", after: "instead", examples: ["herbs", "lemon", "garlic"] },
  ],
  "try-the-portfolio-diet": [
    { key: "food", before: "This week's portfolio food will be", examples: ["oats", "nuts", "soy"] },
    { key: "meal", before: "I'll add it to", examples: ["breakfast", "lunch"] },
    { key: "bundle", before: "I'll cook while listening to", examples: ["a podcast", "music"] },
  ],
};

export function planPromptsFor(slug: string): PlanPrompt[] {
  return PLAN_PROMPTS[slug] ?? [];
}

export function planDefaultFor(prompt: PlanPrompt) {
  return (prompt.examples?.[0] ?? prompt.hint ?? "").trim();
}

export function displayedPlanValue(prompt: PlanPrompt, value: string) {
  return value.trim() || planDefaultFor(prompt);
}

export function planPlaceholder(prompt: PlanPrompt) {
  const sample = planDefaultFor(prompt);

  return sample ? `e.g., ${sample}` : "";
}

export function planSentence(prompt: PlanPrompt, value: string) {
  const filled = value.trim();

  if (!filled) {
    return "";
  }

  const after = prompt.after ? ` ${prompt.after}` : "";

  return `${prompt.before} ${filled}${after}`.replace(/\s+/g, " ").trim();
}

export function planSummaryLine(slug: string, answers: PlanAnswer[]) {
  const prompts = planPromptsFor(slug);

  if (prompts.length === 0 || answers.length === 0) {
    return "";
  }

  const byKey = new Map(answers.map((answer) => [answer.key, answer]));

  return prompts
    .map((prompt) => {
      const answer = byKey.get(prompt.key);

      if (!answer || answer.hidden) {
        return "";
      }

      return planSentence(prompt, answer.value);
    })
    .filter(Boolean)
    .join(" · ");
}

export function spokenPlanBlank(prompt: PlanPrompt) {
  const after = prompt.after ? `, ${prompt.after}` : "";

  return `${prompt.before}, blank${after}`;
}

export function parsePlanLines(raw: string) {
  const trimmed = raw.trim();

  if (!trimmed) {
    return [];
  }

  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;

      if (Array.isArray(parsed)) {
        return parsed
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim())
          .filter(Boolean);
      }
    } catch {
      // A member typed a line that starts with "[" — keep it as one note.
    }
  }

  return [trimmed];
}

export function serializePlanLines(lines: string[]) {
  const cleaned = lines.map((line) => line.trim()).filter(Boolean);

  if (cleaned.length === 0) {
    return "";
  }

  if (cleaned.length === 1) {
    return cleaned[0];
  }

  return JSON.stringify(cleaned);
}
