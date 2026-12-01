import type { LearnArticle, LearnSection } from "@/lib/learn/types";

const missionNames: Record<string, string> = {
  "30-minute-daily-walk": "30-Minute Daily Walk",
  "7-day-bp-baseline": "7-Day BP Baseline",
  "cut-sodium": "Cut Sodium",
  "mediterranean-diet": "Mediterranean Diet",
  "psyllium-10g-a-day": "Psyllium 10 g a day",
  "plant-sterols-2g-a-day": "Plant Sterols 2 g a day",
  "switch-to-filtered-coffee": "Switch to Filtered Coffee",
  "handful-of-nuts-daily": "Handful of Nuts Daily",
  "olive-oil-for-butter": "Olive Oil for Butter",
  "oats-every-morning": "Oats Every Morning",
  "build-a-dash-plate": "Build a DASH Plate",
  "lift-twice-a-week": "Lift Twice a Week",
  "add-a-scoop-of-beans": "Add a Scoop of Beans",
  "take-an-alcohol-break": "Take an Alcohol Break",
  "switch-your-cooking-salt": "Switch Your Cooking Salt",
  "try-the-portfolio-diet": "Try the Portfolio Diet",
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

const featuredSlugs: Record<"blood_pressure" | "cholesterol", string> = {
  blood_pressure: "measuring-bp-at-home",
  cholesterol: "your-lipid-panel-decoded",
};

export function actionHref(type: string | null, target: string | null) {
  if (!type || !target) {
    return null;
  }

  if (type === "start_mission" && /^[a-z0-9-]+$/.test(target)) {
    return `/missions/${target}`;
  }

  if (type === "see_reviews" && /^(mission|item)\/[a-z0-9-]+$/.test(target)) {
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

export function featuredArticle(
  articles: LearnArticle[],
  condition: "blood_pressure" | "cholesterol",
) {
  const guides = articles.filter(
    (article) => article.section === "start_here" && matchesCondition(article, condition),
  );

  return guides.find((article) => article.slug === featuredSlugs[condition]) ?? guides[0] ?? null;
}

export function sectionLabel(section: LearnSection) {
  if (section === "start_here") {
    return "Start here";
  }

  if (section === "mission_guide") {
    return "Challenge guides";
  }

  if (section === "meds_procedures") {
    return "Meds and procedures explained";
  }

  return "Myth vs. fact";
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
  return articleParagraphs(body).map((paragraph) => {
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
