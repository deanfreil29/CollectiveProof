import { isRetiredChallenge } from "@/lib/missions/names";
import { withSharedSafetyCopy } from "@/lib/readings/safety";
import { learnSections, type LearnArticle, type LearnSection } from "@/lib/learn/types";

const missionNames: Record<string, string> = {
  "30-minute-daily-walk": "30-Minute Daily Walk",
  "cut-sodium": "Reduce Sodium",
  "mediterranean-diet": "Mediterranean Diet",
  "psyllium-10g-a-day": "Psyllium Husk 5-10 Grams",
  "plant-sterols-2g-a-day": "Eat More Plant Sterols",
  "switch-to-filtered-coffee": "Filtered or Instant Coffee",
  "handful-of-nuts-daily": "Handful of Nuts Daily",
  "olive-oil-for-butter": "Use Olive or Canola Oil",
  "oats-every-morning": "Eat More Oats or Barley",
  "build-a-dash-plate": "Build a DASH Plate",
  "lift-twice-a-week": "Strength Training",
  "add-a-scoop-of-beans": "Add a Scoop of Beans",
  "take-an-alcohol-break": "Take an Alcohol Break",
  "switch-your-cooking-salt": "Switch Your Cooking Salt",
  "try-the-portfolio-diet": "Try the Portfolio Diet",
  "lose-5-to-10-percent": "Lose 5-10% Weight",
  "low-fat-dairy": "Switch to Low-Fat Dairy",
  "one-serving-of-soy": "Eat More Soy",
  "potassium-rich-foods": "Eat Potassium-Rich Foods",
  "skip-trans-fat": "Avoid Trans Fats",
  "sleep-7-9-hours": "Sleep 7-9 Hours",
  "avoid-sugar-sweetened-drinks": "Avoid Sugar-Sweetened Drinks",
  "quit-smoking": "Quit Smoking",
  "quit-vaping": "Quit Vaping",
  "attend-a-fitness-class-once-a-week": "Attend a Fitness Class Once a Week",
  "obtain-150-minutes-exercise-per-week": "Obtain 150 Minutes Exercise Per Week",
  "complete-a-5k": "Complete a 5K",
  "complete-a-10k": "Complete a 10K",
  "complete-a-half-marathon": "Complete a Half Marathon",
  "complete-a-marathon": "Complete a Marathon",
  "sign-up-and-finish-a-race": "Sign Up and Finish a Race",
  "finish-a-charity-walk-5-10-miles": "Finish a Charity Walk (5-10 Miles)",
};

const reviewNames: Record<string, string> = {
  atorvastatin: "Atorvastatin",
  ezetimibe: "Ezetimibe",
  "pcsk9-inhibitor": "PCSK9 inhibitor",
  "ace-inhibitor": "ACE inhibitor",
  "angiotensin-receptor-blocker": "Angiotensin receptor blocker",
  "calcium-channel-blocker": "Calcium channel blocker",
  "thiazide-diuretic": "Thiazide diuretic",
  "renal-denervation": "Renal denervation",
};

export function actionHref(type: string | null, target: string | null) {
  if (!type || !target) {
    return null;
  }

  if (type === "start_mission" && /^[a-z0-9-]+$/.test(target) && !isRetiredChallenge(target)) {
    return `/missions/${target}`;
  }

  if (type === "see_reviews" && /^(mission|item)\/[a-z0-9-]+$/.test(target) && !isRetiredChallenge(target.split("/")[1])) {
    return `/reviews/${target}`;
  }

  return null;
}

export function actionLabel(type: string | null, target: string | null) {
  const href = actionHref(type, target);

  if (!href || !type || !target) {
    return null;
  }

  if (type === "start_mission") {
    const name = missionNames[target];
    return name ? `Start: ${name}` : "Start challenge";
  }

  const [kind, slug] = target.split("/");
  const name = kind === "item" ? reviewNames[slug] : missionNames[slug];
  return name ? `See ${name} reviews` : "See reviews";
}

export function hasDraftWording(value: string | null | undefined) {
  return /draft|sample/i.test(value ?? "");
}

export function matchesCondition(
  article: Pick<LearnArticle, "condition">,
  condition: "blood_pressure" | "cholesterol",
) {
  return article.condition === null || article.condition === condition;
}

export function sectionLabel(section: LearnSection) {
  return learnSections.find((item) => item.id === section)?.label ?? "Learn";
}

export function readTime(minutes: number | null) {
  return minutes ? `${minutes} min read` : null;
}

export function reviewedOn(value: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

export function articleParagraphs(body: string) {
  return body
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

const learnFigure = /^!\[([\s\S]+)\]\((\/learn\/[a-z0-9-]+\.svg)\)$/;

export type ArticleBlock =
  | { type: "paragraph"; text: string }
  | { type: "figure"; src: string; alt: string };

export function articleBlocks(body: string): ArticleBlock[] {
  return articleParagraphs(withSharedSafetyCopy(body)).map((paragraph) => {
    const figure = learnFigure.exec(paragraph);

    if (!figure || figure[2].includes("..")) {
      return { type: "paragraph", text: paragraph };
    }

    return { type: "figure", src: figure[2], alt: figure[1] };
  });
}

export function loginHref(href: string) {
  return `/login?next=${encodeURIComponent(href)}`;
}
