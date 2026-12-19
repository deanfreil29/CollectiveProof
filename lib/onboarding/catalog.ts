import { parseDobInput } from "../auth/age.ts";
import { scienceBackedChange } from "../missions/science-change.ts";
import {
  calendarQuarterSeason,
  formatSeasonDate,
  seasonPhase,
  seasonToday,
  seasonsToEnsure,
  type SeasonDraftInput,
} from "../seasons/rules.ts";

export const ONBOARDING_DRAFT_KEY = "cp-onboarding-draft";
export const ONBOARDING_PLAN_KEY = "cp-onboarding-plan";
export const MINIMUM_AGE = 18;

export type Goal = "ldl" | "bp" | "both";
export type Habit = "diet" | "exercise" | "lifestyle" | "medication";
export type MedChip = "statin" | "bp" | "other" | "none";
export type EatingChip = "none" | "vegetarian" | "vegan" | "allergies";
export type SafetyChip = "kidney" | "pregnant" | "diabetes" | "heart" | "none";
export type StartPath = "starter" | "pick";

export type OnboardingDraft = {
  step: OnboardingStep;
  goal: Goal | null;
  ldl: string;
  apob: string;
  triglycerides: string;
  totalCholesterol: string;
  lipidDate: string;
  systolic: string;
  diastolic: string;
  bpDate: string;
  skippedNumbers: boolean;
  habits: Habit[];
  meds: MedChip[];
  eating: EatingChip[];
  safety: SafetyChip[];
  path: StartPath | null;
  starter: StarterCard[];
  picked: string[];
  shareResults: boolean;
};

export type OnboardingStep =
  | "welcome"
  | "goal"
  | "numbers"
  | "unknown"
  | "habits"
  | "about"
  | "path"
  | "starter"
  | "pick"
  | "account"
  | "season";

export type CatalogChallenge = {
  slug: string;
  name: string;
  habit: Habit;
  category: string;
  goals: Array<"ldl" | "bp">;
  line: string;
  tip: string;
  week: 1 | 4 | 8;
  rank: number;
  avoid: Array<"kidney" | "pregnant" | "diabetes" | "heart" | "allergies">;
  vegetarian: boolean;
  vegan: boolean;
};

export type StarterCard = {
  slug: string;
  startWeek: 1 | 4 | 7 | 8 | 10 | 12;
  paused: boolean;
};

export type OnboardingPlan = {
  path: StartPath;
  currentSlug: string | null;
  slugs?: string[];
  upNext: { name: string; week: number } | null;
  total: number;
  seasonName: string | null;
  seasonStartsOn: string | null;
  savedAt: number;
  note?: string | null;
};

const catalog: CatalogChallenge[] = [
  {
    slug: "psyllium-10g-a-day",
    name: "Psyllium 10 g a day",
    habit: "diet",
    category: "Diet · Fiber",
    goals: ["ldl"],
    line: "A fiber supplement taken with water, split across the day.",
    tip: "Put the psyllium next to your coffee maker so you see it every morning.",
    week: 1,
    rank: 1,
    avoid: [],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "oats-every-morning",
    name: "Eat More Oats or Barley",
    habit: "diet",
    category: "Diet · Fiber",
    goals: ["ldl"],
    line: "A daily oat or barley serving for soluble fiber.",
    tip: "Keep a canister of oats on the counter, not in a cupboard.",
    week: 1,
    rank: 2,
    avoid: [],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "cut-sodium",
    name: "Reduce Sodium",
    habit: "diet",
    category: "Diet · Sodium",
    goals: ["bp"],
    line: "Cook more at home and read the label before you buy packaged food.",
    tip: "Move the salt shaker off the table and keep lemon and herbs by the stove.",
    week: 1,
    rank: 1,
    avoid: [],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "slow-breathing",
    name: "Slow Breathing",
    habit: "lifestyle",
    category: "Lifestyle · Calm",
    goals: ["bp"],
    line: "A few quiet minutes of slow breathing, added to the other steps.",
    tip: "Pair it with something you already do, like the first cup of coffee.",
    week: 1,
    rank: 2,
    avoid: [],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "30-minute-daily-walk",
    name: "30-Minute Daily Walk",
    habit: "exercise",
    category: "Exercise · Walking",
    goals: ["ldl", "bp"],
    line: "A brisk 30-minute walk on most days.",
    tip: "Lay out your shoes the night before so the walk is the easy choice.",
    week: 1,
    rank: 1,
    avoid: [],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "olive-oil-for-butter",
    name: "Use Olive or Canola Oil",
    habit: "diet",
    category: "Diet · Fats",
    goals: ["ldl"],
    line: "Swap butter and fatty meat for olive oil, fish, or beans.",
    tip: "Keep the oil by the stove and move the butter to the back of the fridge.",
    week: 4,
    rank: 1,
    avoid: [],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "handful-of-nuts-daily",
    name: "Handful of Nuts Daily",
    habit: "diet",
    category: "Diet · Healthy fats",
    goals: ["ldl"],
    line: "A small handful of unsalted nuts in place of a less healthy snack.",
    tip: "Portion one handful into a small jar so the box does not become the snack.",
    week: 4,
    rank: 2,
    avoid: ["allergies"],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "switch-to-filtered-coffee",
    name: "Filtered or Instant Coffee",
    habit: "diet",
    category: "Diet · Coffee",
    goals: ["ldl"],
    line: "Paper-filtered or instant coffee instead of French press or boiled coffee.",
    tip: "Leave a paper filter on top of the machine so it is the first thing you use.",
    week: 4,
    rank: 3,
    avoid: [],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "build-a-dash-plate",
    name: "Build a DASH Plate",
    habit: "diet",
    category: "Diet · Pattern",
    goals: ["ldl", "bp"],
    line: "Half the plate vegetables and fruit, plus low-fat dairy.",
    tip: "Start dinner by filling half the plate before you add anything else.",
    week: 4,
    rank: 2,
    avoid: [],
    vegetarian: true,
    vegan: false,
  },
  {
    slug: "low-fat-dairy",
    name: "Switch to Low-Fat Dairy",
    habit: "diet",
    category: "Diet · Dairy",
    goals: ["ldl", "bp"],
    line: "Fat-free or low-fat milk, yogurt, and cheese in place of whole-fat dairy.",
    tip: "Swap the milk you use most often first, such as the one in coffee.",
    week: 4,
    rank: 4,
    avoid: [],
    vegetarian: true,
    vegan: false,
  },
  {
    slug: "lift-twice-a-week",
    name: "Strength Training",
    habit: "exercise",
    category: "Exercise · Strength",
    goals: ["ldl", "bp"],
    line: "Strength work on 2 or 3 days a week, with a rest day between.",
    tip: "Pick two days on the calendar and leave the resistance band where you can see it.",
    week: 4,
    rank: 1,
    avoid: ["pregnant", "heart"],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "yoga-or-tai-chi",
    name: "Yoga or Tai Chi",
    habit: "exercise",
    category: "Exercise · Calm",
    goals: ["bp"],
    line: "A regular yoga or tai chi practice added to the other steps.",
    tip: "Roll out a mat in the room you use in the morning so it is already waiting.",
    week: 4,
    rank: 3,
    avoid: [],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "daily-meditation",
    name: "Daily Meditation",
    habit: "lifestyle",
    category: "Lifestyle · Calm",
    goals: ["bp"],
    line: "About 15 quiet minutes, added to the other steps.",
    tip: "Set a chair aside for it so you are not hunting for a place.",
    week: 4,
    rank: 2,
    avoid: [],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "take-an-alcohol-break",
    name: "Take an Alcohol Break",
    habit: "lifestyle",
    category: "Lifestyle · Alcohol",
    goals: ["ldl", "bp"],
    line: "A planned break from alcohol, with a drink you already like in its place.",
    tip: "Put a sparkling water where the evening drink usually sits.",
    week: 4,
    rank: 4,
    avoid: [],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "add-a-scoop-of-beans",
    name: "Add a Scoop of Beans",
    habit: "diet",
    category: "Diet · Fiber",
    goals: ["ldl"],
    line: "Beans or lentils in place of some meat, most days.",
    tip: "Keep a can of rinsed beans at eye level so it gets used.",
    week: 8,
    rank: 2,
    avoid: [],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "one-serving-of-soy",
    name: "One Serving of Soy",
    habit: "diet",
    category: "Diet · Protein",
    goals: ["ldl"],
    line: "One soy serving a day in place of meat or dairy.",
    tip: "Start with the meal that already has a simple protein, and swap that one.",
    week: 8,
    rank: 3,
    avoid: [],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "mediterranean-diet",
    name: "Mediterranean Diet",
    habit: "diet",
    category: "Diet · Pattern",
    goals: ["ldl", "bp"],
    line: "Vegetables, beans, whole grains, fish, and olive oil as the usual plate.",
    tip: "Plan two fish meals before the week starts so they are not a last-minute idea.",
    week: 8,
    rank: 4,
    avoid: [],
    vegetarian: false,
    vegan: false,
  },
  {
    slug: "try-the-portfolio-diet",
    name: "Try the Portfolio Diet",
    habit: "diet",
    category: "Diet · Pattern",
    goals: ["ldl"],
    line: "Nuts, soy or beans, gel-forming fiber, and plant sterols stacked each day.",
    tip: "Count oats, beans, or nuts you already eat toward the four daily targets.",
    week: 8,
    rank: 5,
    avoid: ["allergies", "pregnant"],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "obtain-150-minutes-exercise-per-week",
    name: "150 Minutes of Exercise",
    habit: "exercise",
    category: "Exercise · Cardio",
    goals: ["ldl", "bp"],
    line: "About 150 moderate minutes this week, in whatever mix you can keep.",
    tip: "Block two short sessions on the calendar before the week fills up.",
    week: 8,
    rank: 2,
    avoid: ["pregnant", "heart"],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "sleep-7-9-hours",
    name: "Sleep 7–9 Hours",
    habit: "lifestyle",
    category: "Lifestyle · Sleep",
    goals: ["bp"],
    line: "A regular sleep window of about 7 to 9 hours.",
    tip: "Set an alarm for when to start winding down, not only for when to wake up.",
    week: 8,
    rank: 1,
    avoid: [],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "avoid-sugar-sweetened-drinks",
    name: "Skip Sugary Drinks",
    habit: "diet",
    category: "Diet · Drinks",
    goals: ["ldl", "bp"],
    line: "Water or unsweetened drinks in place of soda and sweetened coffee.",
    tip: "Chill a bottle of water where the sweet drink usually is.",
    week: 8,
    rank: 3,
    avoid: [],
    vegetarian: true,
    vegan: true,
  },
  {
    slug: "potassium-rich-foods",
    name: "Eat Potassium-Rich Foods",
    habit: "lifestyle",
    category: "Lifestyle · Food",
    goals: ["bp"],
    line: "More potassium from food, such as beans, greens, and fruit.",
    tip: "Add one potassium-rich food you already buy, instead of a new shopping list.",
    week: 8,
    rank: 4,
    avoid: ["kidney"],
    vegetarian: true,
    vegan: true,
  },
];

export function challengeCatalog() {
  return catalog;
}

export function challengeBySlug(slug: string) {
  return catalog.find((item) => item.slug === slug) ?? null;
}

export function toggleExclusive<T extends string>(current: T[], value: T, none: T) {
  if (value === none) {
    return current.includes(none) ? [] : [none];
  }

  const withoutNone = current.filter((item) => item !== none);

  return withoutNone.includes(value) ? withoutNone.filter((item) => item !== value) : [...withoutNone, value];
}

export function challengesToSave(draft: Pick<OnboardingDraft, "path" | "starter" | "picked">) {
  if (draft.path === "pick") {
    return uniqueSlugs(draft.picked.slice(0, 5));
  }

  if (draft.path === "starter") {
    return uniqueSlugs(draft.starter.filter((card) => !card.paused).map((card) => card.slug));
  }

  return [];
}

export function challengesToStart(draft: Pick<OnboardingDraft, "path" | "starter" | "picked">) {
  return challengesToSave(draft);
}

export function savedChallengeSlugs(answers: unknown) {
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
    return [];
  }

  const row = answers as Record<string, unknown>;
  const path = row.path === "starter" || row.path === "pick" ? row.path : null;
  const picked = Array.isArray(row.picked)
    ? row.picked.filter((slug): slug is string => typeof slug === "string")
    : [];
  const starter = Array.isArray(row.starter)
    ? row.starter.flatMap((item) => {
        if (!item || typeof item !== "object") {
          return [];
        }

        const card = item as { slug?: unknown; paused?: unknown; startWeek?: unknown };
        if (typeof card.slug !== "string") {
          return [];
        }

        const week = card.startWeek;
        const startWeek: StarterCard["startWeek"] =
          week === 1 || week === 4 || week === 7 || week === 8 || week === 10 || week === 12
            ? (week as StarterCard["startWeek"])
            : 1;

        return [{ slug: card.slug, startWeek, paused: card.paused === true }];
      })
    : [];

  return challengesToSave({ path, picked, starter });
}

function uniqueSlugs(slugs: string[]) {
  const seen = new Set<string>();
  const next: string[] = [];

  for (const slug of slugs) {
    if (!slug || seen.has(slug) || !challengeBySlug(slug)) {
      continue;
    }

    seen.add(slug);
    next.push(slug);
  }

  return next;
}

function finite(value: string) {
  const number = Number(value.trim());
  return value.trim() && Number.isFinite(number) ? number : null;
}

function optionalLipid(
  value: string,
  metric: "apob" | "triglycerides" | "total_cholesterol",
  label: string,
  min: number,
  max: number,
): { skip: true } | { error: string } | { reading: { metric: string; value: number; unit: string } } {
  if (!value.trim()) {
    return { skip: true };
  }

  const number = finite(value);

  if (number === null || number < min || number > max) {
    return { error: `Check the ${label} number.` };
  }

  return { reading: { metric, value: number, unit: "mg_dl" } };
}

export function readingsFromDraft(draft: OnboardingDraft) {
  if (!draft.goal || draft.skippedNumbers) {
    return { readings: [] as { metric: string; value: number; unit: string; measured_at: string }[] };
  }

  const readings: { metric: string; value: number; unit: string; measured_at: string }[] = [];
  const wantsLdl = draft.goal === "ldl" || draft.goal === "both";
  const wantsBp = draft.goal === "bp" || draft.goal === "both";

  if (wantsLdl) {
    const ldl = finite(draft.ldl);
    const measured = measuredOn(draft.lipidDate);
    const optional = [
      optionalLipid(draft.apob, "apob", "ApoB", 10, 400),
      optionalLipid(draft.triglycerides, "triglycerides", "triglycerides", 10, 5000),
      optionalLipid(draft.totalCholesterol, "total_cholesterol", "total cholesterol", 50, 800),
    ];
    const problem = optional.find((item) => "error" in item);

    if (ldl === null || ldl <= 0 || ldl > 500) {
      return { error: "Enter your LDL in mg/dL." };
    }

    if (problem && "error" in problem) {
      return { error: problem.error };
    }

    if (!measured) {
      return { error: "Enter the date of that cholesterol panel." };
    }

    readings.push({ metric: "ldl", value: ldl, unit: "mg_dl", measured_at: measured });

    for (const item of optional) {
      if ("reading" in item && item.reading) {
        readings.push({ ...item.reading, measured_at: measured });
      }
    }
  }

  if (wantsBp) {
    const systolic = finite(draft.systolic);
    const diastolic = finite(draft.diastolic);
    const measured = measuredOn(draft.bpDate);

    if (systolic === null || diastolic === null) {
      return { error: "Enter both blood pressure numbers." };
    }

    if (systolic < 70 || systolic > 250 || diastolic < 40 || diastolic > 150 || systolic <= diastolic) {
      return { error: "Check the top and bottom blood pressure numbers." };
    }

    if (!measured) {
      return { error: "Enter the date of that blood pressure reading." };
    }

    readings.push({ metric: "systolic", value: systolic, unit: "mmhg", measured_at: measured });
    readings.push({ metric: "diastolic", value: diastolic, unit: "mmhg", measured_at: measured });
  }

  return { readings };
}

export function researchLine(slug: string) {
  const value = scienceBackedChange(slug);

  if (!value) {
    return null;
  }

  return value.replaceAll("\n", " · ");
}

export function emptyDraft(): OnboardingDraft {
  return {
    step: "welcome",
    goal: null,
    ldl: "",
    apob: "",
    triglycerides: "",
    totalCholesterol: "",
    lipidDate: "",
    systolic: "",
    diastolic: "",
    bpDate: "",
    skippedNumbers: false,
    habits: [],
    meds: [],
    eating: [],
    safety: [],
    path: null,
    starter: [],
    picked: [],
    shareResults: false,
  };
}

function goalMatches(item: CatalogChallenge, goal: Goal) {
  if (goal === "both") {
    return true;
  }

  return item.goals.includes(goal);
}

function dietMatches(item: CatalogChallenge, eating: EatingChip[]) {
  if (eating.includes("vegan") && !item.vegan) {
    return false;
  }

  if (eating.includes("vegetarian") && !item.vegetarian) {
    return false;
  }

  if (eating.includes("allergies") && item.avoid.includes("allergies")) {
    return false;
  }

  return true;
}

export function eligibleChallenges(draft: Pick<OnboardingDraft, "goal" | "eating" | "safety">) {
  if (!draft.goal) {
    return [];
  }

  const blocked = new Set(draft.safety.filter((item) => item !== "none"));

  return catalog.filter((item) => {
    if (!goalMatches(item, draft.goal as Goal)) {
      return false;
    }

    if (!dietMatches(item, draft.eating)) {
      return false;
    }

    return !item.avoid.some((flag) => flag !== "allergies" && blocked.has(flag));
  });
}

function preferred(list: CatalogChallenge[], habits: Habit[]) {
  const wanted = habits.filter((habit): habit is Exclude<Habit, "medication"> => habit !== "medication");

  if (wanted.length === 0) {
    return list;
  }

  const matched = list.filter((item) => item.habit !== "medication" && wanted.includes(item.habit));
  return matched.length > 0 ? matched : list;
}

export function buildStarter(draft: Pick<OnboardingDraft, "goal" | "habits" | "eating" | "safety">): StarterCard[] {
  const slots = [1, 4, 7, 10, 12] as const;
  const ranked = (list: CatalogChallenge[]) =>
    [...list].sort((left, right) => left.rank - right.rank || left.name.localeCompare(right.name));
  const primary = ranked(preferred(eligibleChallenges(draft), draft.habits));
  const extra = ranked(eligibleChallenges(draft)).filter((item) => !primary.some((pick) => pick.slug === item.slug));
  const ordered = [...primary, ...extra];

  return ordered.slice(0, slots.length).map((item, index) => ({
    slug: item.slug,
    startWeek: slots[index],
    paused: false,
  }));
}

export function starterAlternatives(
  draft: Pick<OnboardingDraft, "goal" | "habits" | "eating" | "safety" | "starter">,
  slug: string,
) {
  const used = new Set(draft.starter.map((card) => card.slug));

  return preferred(eligibleChallenges(draft), draft.habits)
    .filter((item) => item.slug !== slug && !used.has(item.slug))
    .sort((left, right) => left.rank - right.rank || left.name.localeCompare(right.name));
}

export function focusForGoal(goal: Goal) {
  if (goal === "ldl") {
    return "cholesterol" as const;
  }

  if (goal === "bp") {
    return "blood_pressure" as const;
  }

  return "both" as const;
}

export function monthChoices(today = new Date()) {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const endYear = today.getFullYear();
  const startYear = endYear - 4;
  const years = [];

  for (let year = endYear; year >= startYear; year -= 1) {
    years.push(String(year));
  }

  return { months, years };
}

export function measuredOn(isoDate: string) {
  const iso = parseDobInput(isoDate.trim());
  const match = iso ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso) : null;

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);

  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }

  const now = new Date();

  if (date.getTime() > now.getTime()) {
    const sameDay =
      now.getFullYear() === year && now.getMonth() === month - 1 && now.getDate() === day;

    if (!sameDay) {
      return null;
    }

    return new Date(now.getTime() - 60_000).toISOString();
  }

  const oldest = new Date();
  oldest.setFullYear(oldest.getFullYear() - 5);
  oldest.setHours(0, 0, 0, 0);

  if (date.getTime() < oldest.getTime()) {
    return null;
  }

  return date.toISOString();
}

export function measuredAt(month: string, year: string) {
  const monthIndex = Number(month);
  const yearNumber = Number(year);

  if (!month || !year || monthIndex < 1 || monthIndex > 12 || !Number.isFinite(yearNumber)) {
    return null;
  }

  const date = new Date(yearNumber, monthIndex - 1, 1, 12, 0, 0, 0);

  if (Number.isNaN(date.getTime()) || date.getTime() > Date.now()) {
    return null;
  }

  const oldest = new Date();
  oldest.setFullYear(oldest.getFullYear() - 5);
  oldest.setHours(0, 0, 0, 0);

  if (date.getTime() < oldest.getTime()) {
    return null;
  }

  return date.toISOString();
}

export function ldlDivision(value: number) {
  if (value < 130) {
    return "Started with LDL under 130";
  }

  if (value < 160) {
    return "Started with LDL 130 to 159";
  }

  if (value < 190) {
    return "Started with LDL 160 to 189";
  }

  return "Started with LDL 190 or higher";
}

export function bpDivision(systolic: number) {
  if (systolic < 130) {
    return "Started with a top number under 130";
  }

  if (systolic < 140) {
    return "Started with a top number of 130 to 139";
  }

  if (systolic < 160) {
    return "Started with a top number of 140 to 159";
  }

  return "Started with a top number of 160 or higher";
}

export function divisionCopy(draft: Pick<OnboardingDraft, "goal" | "ldl" | "systolic" | "skippedNumbers">) {
  if (!draft.goal || draft.skippedNumbers) {
    return "Your group is set when you log a starting number.";
  }

  const ldl = Number(draft.ldl);
  const systolic = Number(draft.systolic);
  const parts = [];

  if ((draft.goal === "ldl" || draft.goal === "both") && Number.isFinite(ldl) && draft.ldl.trim()) {
    parts.push(ldlDivision(ldl).replace(/^Started with /, ""));
  }

  if ((draft.goal === "bp" || draft.goal === "both") && Number.isFinite(systolic) && draft.systolic.trim()) {
    parts.push(bpDivision(systolic).replace(/^Started with /, ""));
  }

  if (parts.length === 0) {
    return "Your group is set when you log a starting number.";
  }

  return `Compared with people who started with ${parts.join(" and ")}`;
}

export function seasonOffer(today = seasonToday()): SeasonDraftInput | null {
  const seasons = seasonsToEnsure(today);

  return (
    seasons.find((season) => seasonPhase(season, today) === "registration") ??
    seasons.find((season) => seasonPhase(season, today) === "upcoming") ??
    seasons.find((season) => seasonPhase(season, today) === "active") ??
    null
  );
}

export function seasonRangeLabel(season: SeasonDraftInput) {
  return `${formatSeasonDate(season.startsOn)} – ${formatSeasonDate(season.endsOn)}`;
}

export { calendarQuarterSeason };
