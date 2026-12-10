import { parseIsoDate } from "../auth/age.ts";

import { pacificCalendarDay } from "./countdown.ts";
import {
  CONDITION_LABEL,
  MAX_PERSONAL_GOAL,
  PHASE_LABEL,
  SEASON_WEEKS,
  type SeasonCondition,
  type SeasonEntryRow,
  type SeasonPhase,
  type SeasonRow,
} from "./types.ts";

export type SeasonDates = Pick<
  SeasonRow,
  "registrationOpens" | "startsOn" | "endsOn" | "officialResultsOn"
>;

/** Enrollment opens this many days before starts_on. Keep it aligned with the calendar seasons SQL. */
export const ENROLLMENT_LEAD_DAYS = 28;

/** America/Los_Angeles calendar date. The same day season_phase_on uses in the database. */
export const seasonToday = pacificCalendarDay;

export function addUtcDays(isoDate: string, days: number) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function addUtcMonths(isoDate: string, months: number) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + months, day));

  if (date.getUTCDate() !== day) {
    throw new Error("Month math landed on a different day.");
  }

  return date.toISOString().slice(0, 10);
}

export function quarterStartOn(isoDate: string) {
  const [year, month] = isoDate.split("-").map(Number);
  const startMonth = Math.floor((month - 1) / 3) * 3 + 1;
  return `${year}-${String(startMonth).padStart(2, "0")}-01`;
}

const SEASON_QUARTERS = ["Winter", "Spring", "Summer", "Fall"] as const;

export type SeasonQuarter = (typeof SEASON_QUARTERS)[number];

/**
 * 12 weeks from the quarter's first day, 28-day enrollment, and a retest window from the
 * season's last 2 weeks through the end of the quarter. Same dates as ensure_calendar_seasons.
 */
export function calendarQuarterSeason(startsOn: string): SeasonDraftInput {
  const [year, month, day] = startsOn.split("-").map(Number);
  const quarterIndex = Math.floor((month - 1) / 3);
  const name = SEASON_QUARTERS[quarterIndex];
  const quarterMonth = quarterIndex * 3 + 1;

  if (!name || day !== 1 || month !== quarterMonth) {
    throw new Error("A calendar season starts on January 1, April 1, July 1, or October 1.");
  }

  const nextQuarter = addUtcMonths(startsOn, 3);
  const endsOn = addUtcDays(startsOn, SEASON_WEEKS * 7 - 1);

  return {
    slug: `${name.toLowerCase()}-${year}`,
    name: `${name} ${year}`,
    registrationOpens: addUtcDays(startsOn, -ENROLLMENT_LEAD_DAYS),
    startsOn,
    endsOn,
    ldlFinishWindowStart: addUtcDays(endsOn, -13),
    ldlFinishWindowEnd: addUtcDays(nextQuarter, -1),
    officialResultsOn: nextQuarter,
  };
}

export function seasonsToEnsure(today: string) {
  const current = quarterStartOn(today);
  const next = addUtcMonths(current, 3);
  const following = addUtcMonths(next, 3);
  const starts = [current, next];

  if (addUtcDays(following, -ENROLLMENT_LEAD_DAYS) <= addUtcDays(today, ENROLLMENT_LEAD_DAYS)) {
    starts.push(following);
  }

  return starts.map(calendarQuarterSeason);
}

export function daysBetween(fromIso: string, toIso: string) {
  const from = Date.parse(`${fromIso}T00:00:00Z`);
  const to = Date.parse(`${toIso}T00:00:00Z`);
  return Math.round((to - from) / 86400000);
}

export function formatSeasonDate(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/** Keep this case order aligned with season_phase_on in the seasons migration. */
export function seasonPhase(season: SeasonDates, today: string): SeasonPhase {
  if (today < season.registrationOpens) {
    return "upcoming";
  }

  if (today < season.startsOn) {
    return "registration";
  }

  if (today <= season.endsOn) {
    return "active";
  }

  if (!season.officialResultsOn || today < season.officialResultsOn) {
    return "finishing";
  }

  return "final";
}

export function bibLabel(bibNumber: number) {
  return `#${String(bibNumber).padStart(4, "0")}`;
}

export function seasonFlair(name: string, bibNumber: number) {
  return `${name} ${bibLabel(bibNumber)}`;
}

export function baselineWindow(startsOn: string, days: number | null) {
  if (days === null || !Number.isInteger(days) || days < 1 || days > 365) {
    return null;
  }

  return {
    start: addUtcDays(startsOn, -days),
    end: addUtcDays(startsOn, -1),
  };
}

/** Latest date a member can enter today. Null when the window has not started. */
export function openBaselineWindow(startsOn: string, days: number | null, today: string) {
  const window = baselineWindow(startsOn, days);

  if (!window || today < window.start) {
    return null;
  }

  const end = today < window.end ? today : window.end;
  return end < window.start ? null : { start: window.start, end };
}

export function countdownCopy(season: SeasonDates, today: string) {
  const phase = seasonPhase(season, today);

  if (phase === "upcoming" || phase === "registration") {
    const days = daysBetween(today, season.startsOn);
    const when = formatSeasonDate(season.startsOn);
    return days <= 0 ? `Starts ${when}.` : `Starts ${when} (in ${days} ${days === 1 ? "day" : "days"}).`;
  }

  if (phase === "active") {
    const days = daysBetween(today, season.endsOn);
    const when = formatSeasonDate(season.endsOn);
    return days <= 0 ? `Ends ${when}.` : `Ends ${when} (in ${days} ${days === 1 ? "day" : "days"}).`;
  }

  if (phase === "finishing") {
    return `This season has ended. Official results post ${formatSeasonDate(season.officialResultsOn)}.`;
  }

  return `Official results date: ${formatSeasonDate(season.officialResultsOn)}.`;
}

export function pickCurrentSeason<T extends SeasonDates>(seasons: T[], today: string) {
  const ranked = seasons.map((season) => ({ season, phase: seasonPhase(season, today) }));
  const order: SeasonPhase[] = ["active", "registration", "finishing", "upcoming", "final"];

  for (const phase of order) {
    const group = ranked.filter((item) => item.phase === phase);

    if (group.length === 0) {
      continue;
    }

    group.sort((left, right) => {
      if (phase === "final") {
        return right.season.endsOn.localeCompare(left.season.endsOn);
      }

      if (phase === "upcoming" || phase === "registration") {
        return left.season.startsOn.localeCompare(right.season.startsOn);
      }

      return left.season.endsOn.localeCompare(right.season.endsOn);
    });

    return group[0].season;
  }

  return null;
}

export type DashboardSeason = {
  id: string;
  seasonId: string;
  flair: string;
  detail: string;
  href: string;
  daysLeft: number | null;
  enrolled: number | null;
  nextReadingLabel: string | null;
};

export type SeasonWindowDays = {
  bpBaselineDays: number | null;
  bpFinishDays: number | null;
};

const DEFAULT_WINDOW_DAYS: SeasonWindowDays = { bpBaselineDays: 7, bpFinishDays: 7 };

export function bpBaselineWeek(startsOn: string, days: number | null) {
  const length = days && days > 0 ? days : 7;
  return { start: addUtcDays(startsOn, -length), end: addUtcDays(startsOn, -1) };
}

export function bpFinalWeek(endsOn: string, days: number | null) {
  const length = days && days > 0 ? days : 7;
  return { start: addUtcDays(endsOn, -(length - 1)), end: endsOn };
}

export type TimelineStep = {
  key: string;
  title: string;
  start: string;
  end: string;
  detail: string;
};

/** Every date a member needs, in order. Used on the season page and in the timeline emails. */
export function seasonTimeline(
  season: SeasonRow,
  conditions: SeasonCondition[],
  days: SeasonWindowDays & { ldlBaselineDays: number | null; bpMinDays: number | null },
) {
  const both = conditions.length === 0;
  const cholesterol = both || conditions.includes("cholesterol");
  const bp = both || conditions.includes("blood_pressure");
  const steps: TimelineStep[] = [
    {
      key: "signup",
      title: "Sign up",
      start: season.registrationOpens,
      end: addUtcDays(season.startsOn, -1),
      detail: "Enrollment closes when the season starts. There are no late entries.",
    },
  ];
  const ldlWindow = baselineWindow(season.startsOn, days.ldlBaselineDays);

  if (cholesterol && ldlWindow) {
    steps.push({
      key: "lipid-baseline",
      title: "Starting LDL or ApoB lab",
      start: ldlWindow.start,
      end: ldlWindow.end,
      detail: "Use a lab drawn in this window. You enter it when you sign up.",
    });
  }

  if (bp) {
    const week = bpBaselineWeek(season.startsOn, days.bpBaselineDays);
    const minimum = days.bpMinDays ?? 3;
    steps.push({
      key: "bp-baseline",
      title: "Starting blood pressure week",
      start: week.start,
      end: week.end,
      detail: `Check your blood pressure at home each day. The average is your starting number. Log at least ${minimum} different days.`,
    });
  }

  steps.push({
    key: "season",
    title: `${SEASON_WEEKS}-week season`,
    start: season.startsOn,
    end: season.endsOn,
    detail: "Work on your challenges. Log your numbers whenever you check them to see live standings.",
  });

  if (cholesterol) {
    steps.push({
      key: "retest",
      title: "Retest window",
      start: season.ldlFinishWindowStart,
      end: season.ldlFinishWindowEnd,
      detail: "Get your finish LDL or ApoB lab, the same test you started with, and enter it here.",
    });
  }

  if (bp) {
    const week = bpFinalWeek(season.endsOn, days.bpFinishDays);
    steps.push({
      key: "bp-final",
      title: "Final blood pressure week",
      start: week.start,
      end: week.end,
      detail: `Check your blood pressure at home each day. The average is your final number. Log at least ${days.bpMinDays ?? 3} different days.`,
    });
  }

  steps.push({
    key: "results",
    title: "Official results",
    start: season.officialResultsOn,
    end: season.officialResultsOn,
    detail: "Final standings, cohort winners, and the biggest drop awards are posted.",
  });

  return steps.sort((left, right) => left.start.localeCompare(right.start) || left.end.localeCompare(right.end));
}

export function timelineState(step: Pick<TimelineStep, "start" | "end">, today: string) {
  if (today > step.end) {
    return "done" as const;
  }

  return today >= step.start ? ("now" as const) : ("later" as const);
}

export function dashboardSeasonHome(
  seasons: SeasonRow[],
  entries: SeasonEntryRow[],
  today: string,
  cohorts: Record<string, number> = {},
  days: SeasonWindowDays = DEFAULT_WINDOW_DAYS,
) {
  const joined: DashboardSeason[] = entries.flatMap((entry) => {
    const season = seasons.find((item) => item.id === entry.seasonId);

    if (!season) {
      return [];
    }

    const phase = seasonPhase(season, today);
    const daysLeft =
      phase === "active"
        ? Math.max(0, daysBetween(today, season.endsOn))
        : phase === "registration" || phase === "upcoming"
          ? Math.max(0, daysBetween(today, season.startsOn))
          : null;
    const condition: SeasonCondition = entry.condition === "blood_pressure" ? "blood_pressure" : "cholesterol";

    return [
      {
        id: entry.id,
        seasonId: season.id,
        flair: `${seasonFlair(season.name, entry.bibNumber)} · ${CONDITION_LABEL[condition]}`,
        detail: `${PHASE_LABEL[phase]}. ${countdownCopy(season, today)}`,
        href: `/seasons/${season.slug}`,
        daysLeft,
        enrolled: cohorts[season.id] ?? null,
        nextReadingLabel: nextSeasonReadingLabel(season, phase, today, condition, days),
      },
    ];
  });
  const open = seasons.find((season) => {
    if (seasonPhase(season, today) !== "registration") {
      return false;
    }

    return entries.filter((entry) => entry.seasonId === season.id).length < 2;
  });
  const upcoming = seasons
    .filter((season) => seasonPhase(season, today) === "upcoming")
    .sort((left, right) => left.startsOn.localeCompare(right.startsOn))[0];
  const active = seasons
    .filter((season) => seasonPhase(season, today) === "active")
    .sort((left, right) => left.endsOn.localeCompare(right.endsOn))[0];
  const named = open ?? upcoming ?? active ?? null;
  const focus = open ?? upcoming ?? null;

  return {
    joined,
    joinHref: focus ? `/seasons/${focus.slug}/register` : "/seasons",
    joinLabel: named ? seasonQuarter(named.name, named.startsOn) : quarterFromMonth(Number(today.slice(5, 7))),
    showJoin: joined.length === 0 || Boolean(open),
    enrollmentOpen: Boolean(open),
    registrationOpensLabel: !open && upcoming ? formatSeasonDate(upcoming.registrationOpens) : null,
  };
}

export function nextSeasonReadingLabel(
  season: SeasonRow,
  phase: SeasonPhase,
  today: string,
  condition: SeasonCondition,
  days: SeasonWindowDays = DEFAULT_WINDOW_DAYS,
) {
  if (phase === "final") {
    return null;
  }

  if (condition === "blood_pressure") {
    const starting = bpBaselineWeek(season.startsOn, days.bpBaselineDays);
    const final = bpFinalWeek(season.endsOn, days.bpFinishDays);

    if (today < starting.start) {
      return `Starting BP week: ${formatSeasonDate(starting.start)} to ${formatSeasonDate(starting.end)}`;
    }

    if (today <= starting.end) {
      return `Log your BP each day through ${formatSeasonDate(starting.end)}`;
    }

    if (today < final.start) {
      return `Final BP week: ${formatSeasonDate(final.start)} to ${formatSeasonDate(final.end)}`;
    }

    if (today <= final.end) {
      return `Final BP week. Log your BP each day through ${formatSeasonDate(final.end)}`;
    }

    return `Results ${formatSeasonDate(season.officialResultsOn)}`;
  }

  if (phase === "registration" || phase === "upcoming") {
    return `Starting lab before ${formatSeasonDate(season.startsOn)}. Retest window ${formatSeasonDate(season.ldlFinishWindowStart)} to ${formatSeasonDate(season.ldlFinishWindowEnd)}`;
  }

  if (today < season.ldlFinishWindowStart) {
    return `Retest window: ${formatSeasonDate(season.ldlFinishWindowStart)} to ${formatSeasonDate(season.ldlFinishWindowEnd)}`;
  }

  if (today <= season.ldlFinishWindowEnd) {
    return `Retest lab due by ${formatSeasonDate(season.ldlFinishWindowEnd)}`;
  }

  return `Retest window closed ${formatSeasonDate(season.ldlFinishWindowEnd)}`;
}

function seasonQuarter(name: string, startsOn: string): SeasonQuarter {
  const match = /\b(winter|spring|summer|fall)\b/i.exec(name);
  const word = match?.[1].toLowerCase();

  if (word === "winter" || word === "spring" || word === "summer" || word === "fall") {
    return `${word.charAt(0).toUpperCase()}${word.slice(1)}` as SeasonQuarter;
  }

  return quarterFromMonth(Number(startsOn.slice(5, 7)));
}

function quarterFromMonth(month: number): SeasonQuarter {
  if (month <= 3) {
    return "Winter";
  }

  if (month <= 6) {
    return "Spring";
  }

  if (month <= 9) {
    return "Summer";
  }

  return "Fall";
}

export function meetsMinimumAge(isoDate: string, years: number, today = new Date()) {
  const birth = parseIsoDate(isoDate);

  if (!birth || birth.getTime() < Date.UTC(1900, 0, 1) || !Number.isInteger(years) || years < 1) {
    return false;
  }

  const cutoff = new Date(Date.UTC(today.getUTCFullYear() - years, today.getUTCMonth(), today.getUTCDate()));
  return birth.getTime() <= cutoff.getTime();
}

export type SeasonDraftInput = {
  slug: string;
  name: string;
  registrationOpens: string;
  startsOn: string;
  endsOn: string;
  ldlFinishWindowStart: string;
  ldlFinishWindowEnd: string;
  officialResultsOn: string;
};

export function validateSeasonDraft(input: SeasonDraftInput) {
  const slug = input.slug.trim().toLowerCase();

  if (!/^[a-z0-9-]{3,60}$/.test(slug)) {
    return "Use a slug of 3 to 60 lowercase letters, numbers, or hyphens.";
  }

  const name = input.name.trim();

  if (name.length < 1 || name.length > 80) {
    return "Enter a season name up to 80 characters.";
  }

  const dates = [
    input.registrationOpens,
    input.startsOn,
    input.endsOn,
    input.ldlFinishWindowStart,
    input.ldlFinishWindowEnd,
    input.officialResultsOn,
  ];

  if (dates.some((value) => !parseIsoDate(value))) {
    return "Enter each date.";
  }

  if (input.endsOn <= input.startsOn) {
    return "The end date has to be after the start date.";
  }

  if (input.registrationOpens >= input.startsOn) {
    return "Registration has to open before the season starts.";
  }

  if (input.ldlFinishWindowStart > input.ldlFinishWindowEnd) {
    return "The LDL finish window has to end on or after it starts.";
  }

  if (input.ldlFinishWindowStart > input.endsOn || input.ldlFinishWindowEnd < input.endsOn) {
    return "The LDL finish window has to include the end date.";
  }

  if (input.officialResultsOn <= input.ldlFinishWindowEnd) {
    return "Official results have to be after the LDL finish window.";
  }

  return null;
}

export function goalWithinLimit(value: string) {
  return value.trim().length <= MAX_PERSONAL_GOAL;
}
