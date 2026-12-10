import { calendarDay } from "./progress.ts";

export type MilestoneCtaKind = "sign-up" | "complete" | "log-race" | "log-walk";

export type MilestoneStep = {
  key: string;
  title: string;
  detail?: string;
  ctaKind: MilestoneCtaKind;
  ctaLabel: string;
  doneLabel: string;
};

export type MilestonePlan = {
  mode: "milestone";
  title: string;
  steps: MilestoneStep[];
};

/** Known race / walk / task challenges that use a checklist instead of a day calendar. */
const MILESTONE_SLUGS = new Set([
  "complete-a-5k",
  "complete-a-10k",
  "complete-a-half-marathon",
  "complete-a-marathon",
  "sign-up-and-finish-a-race",
  "finish-a-charity-walk-5-10-miles",
]);

const PLANS_BY_SLUG: Record<string, MilestonePlan> = {
  "sign-up-and-finish-a-race": {
    mode: "milestone",
    title: "Race milestones",
    steps: [
      {
        key: "sign-up",
        title: "Sign up for a race",
        detail: "Pick a distance that fits your current base and put the race date on your calendar.",
        ctaKind: "sign-up",
        ctaLabel: "Sign Up",
        doneLabel: "Signed Up",
      },
      {
        key: "finish",
        title: "Finish the race",
        detail: "On race day, finish the race you signed up for.",
        ctaKind: "log-race",
        ctaLabel: "Log Race",
        doneLabel: "Finished",
      },
    ],
  },
  "finish-a-charity-walk-5-10-miles": {
    mode: "milestone",
    title: "Walk milestones",
    steps: [
      {
        key: "sign-up",
        title: "Sign up for a charity walk",
        detail: "Pick a cause and date you care about (about 5 to 10 miles).",
        ctaKind: "sign-up",
        ctaLabel: "Sign Up",
        doneLabel: "Signed Up",
      },
      {
        key: "finish",
        title: "Finish the charity walk",
        detail: "In event week, finish the charity walk of about 5 to 10 miles.",
        ctaKind: "log-walk",
        ctaLabel: "Log Walk",
        doneLabel: "Finished",
      },
    ],
  },
  "complete-a-5k": {
    mode: "milestone",
    title: "5K milestones",
    steps: [
      {
        key: "sign-up",
        title: "Sign up for a 5K",
        detail: "Or pick a timed 5K route about 6 to 8 weeks out.",
        ctaKind: "sign-up",
        ctaLabel: "Sign Up",
        doneLabel: "Signed Up",
      },
      {
        key: "finish",
        title: "Finish the 5K",
        detail: "Complete a 5K on race day or an equivalent timed 5K.",
        ctaKind: "log-race",
        ctaLabel: "Log Race",
        doneLabel: "Finished",
      },
    ],
  },
  "complete-a-10k": {
    mode: "milestone",
    title: "10K milestones",
    steps: [
      {
        key: "sign-up",
        title: "Sign up for a 10K",
        detail: "Plan about 8 to 12 weeks to race day if you are stepping up from a 5K base.",
        ctaKind: "sign-up",
        ctaLabel: "Sign Up",
        doneLabel: "Signed Up",
      },
      {
        key: "finish",
        title: "Finish the 10K",
        detail: "Complete a 10K on race day or an equivalent timed 10K.",
        ctaKind: "log-race",
        ctaLabel: "Log Race",
        doneLabel: "Finished",
      },
    ],
  },
  "complete-a-half-marathon": {
    mode: "milestone",
    title: "Half marathon milestones",
    steps: [
      {
        key: "sign-up",
        title: "Sign up for a half marathon",
        detail: "Plan about 12 to 16 weeks to race day.",
        ctaKind: "sign-up",
        ctaLabel: "Sign Up",
        doneLabel: "Signed Up",
      },
      {
        key: "finish",
        title: "Finish the half marathon",
        detail: "Finish a half marathon in race week after a taper.",
        ctaKind: "log-race",
        ctaLabel: "Log Race",
        doneLabel: "Finished",
      },
    ],
  },
  "complete-a-marathon": {
    mode: "milestone",
    title: "Marathon milestones",
    steps: [
      {
        key: "sign-up",
        title: "Sign up for a marathon",
        detail: "Plan about 16 to 20 or more weeks to race day.",
        ctaKind: "sign-up",
        ctaLabel: "Sign Up",
        doneLabel: "Signed Up",
      },
      {
        key: "finish",
        title: "Finish the marathon",
        detail: "Complete a marathon in race week after a taper.",
        ctaKind: "log-race",
        ctaLabel: "Log Race",
        doneLabel: "Finished",
      },
    ],
  },
};

export function isMilestoneChallenge(input: { slug?: string | null; name?: string | null }) {
  const slug = (input.slug ?? "").trim().toLowerCase();
  if (slug && MILESTONE_SLUGS.has(slug)) {
    return true;
  }

  const text = `${slug} ${input.name ?? ""}`.toLowerCase().replace(/[_/]+/g, " ");

  if (/charity[\s-]?walk/.test(text)) {
    return true;
  }

  if (/sign[\s-]?up.*finish.*race|finish.*race/.test(text) && /race/.test(text)) {
    return true;
  }

  if (/\b(5k|10k|half[\s-]?marathon|marathon)\b/.test(text) && /complete|finish|sign[\s-]?up/.test(text)) {
    return true;
  }

  return false;
}

export function milestonePlanFor(input: { slug?: string | null; name?: string | null }): MilestonePlan | null {
  const slug = (input.slug ?? "").trim().toLowerCase();

  if (slug && PLANS_BY_SLUG[slug]) {
    return PLANS_BY_SLUG[slug];
  }

  if (!isMilestoneChallenge(input)) {
    return null;
  }

  const text = `${slug} ${input.name ?? ""}`.toLowerCase();
  const walk = /charity[\s-]?walk|\bwalk\b/.test(text) && !/\b(5k|10k|marathon)\b/.test(text);

  return {
    mode: "milestone",
    title: walk ? "Walk milestones" : "Race milestones",
    steps: [
      {
        key: "sign-up",
        title: walk ? "Sign up for a charity walk" : "Sign up for a race",
        ctaKind: "sign-up",
        ctaLabel: "Sign Up",
        doneLabel: "Signed Up",
      },
      {
        key: "finish",
        title: walk ? "Finish the charity walk" : "Finish the race",
        ctaKind: walk ? "log-walk" : "log-race",
        ctaLabel: walk ? "Log Walk" : "Log Race",
        doneLabel: "Finished",
      },
    ],
  };
}

export function milestoneSlugList() {
  return [...MILESTONE_SLUGS];
}

export function completedMilestoneKeys(completions: Record<string, string> | null | undefined) {
  if (!completions || typeof completions !== "object") {
    return [] as string[];
  }

  return Object.keys(completions).filter((key) => typeof completions[key] === "string" && completions[key]);
}

export function nextMilestoneStep(plan: MilestonePlan, completedKeys: string[]) {
  const done = new Set(completedKeys);
  return plan.steps.find((step) => !done.has(step.key)) ?? null;
}

export function milestoneProgress(plan: MilestonePlan, completedKeys: string[]) {
  const done = completedKeys.filter((key) => plan.steps.some((step) => step.key === key)).length;
  return { done, total: plan.steps.length, percent: Math.round((done / Math.max(plan.steps.length, 1)) * 100) };
}

/** Race and walk logs record the day the event happened. */
export function milestoneNeedsEventDate(step: MilestoneStep) {
  return step.ctaKind === "log-race" || step.ctaKind === "log-walk";
}

/** This step and every later step, so undoing an earlier one clears what came after. */
export function milestoneKeysFrom(plan: MilestonePlan, stepKey: string) {
  const index = plan.steps.findIndex((step) => step.key === stepKey);

  if (index < 0) {
    return [] as string[];
  }

  return plan.steps.slice(index).map((step) => step.key);
}

const milestoneDateFormat = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatMilestoneDate(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const day = calendarDay(value);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    return null;
  }

  const [year, month, date] = day.split("-").map(Number);
  const utc = new Date(Date.UTC(year, (month || 1) - 1, date || 1));

  if (Number.isNaN(utc.getTime())) {
    return null;
  }

  return milestoneDateFormat.format(utc);
}
