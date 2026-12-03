import { parseIsoDate } from "../auth/age.ts";

import { pacificCalendarDay } from "./countdown.ts";
import { MAX_PERSONAL_GOAL, PHASE_LABEL, type SeasonEntryRow, type SeasonPhase, type SeasonRow } from "./types.ts";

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

/** Quarter bounds, 28-day enrollment, and the finish window. Same dates as ensure_calendar_seasons. */
export function calendarQuarterSeason(startsOn: string): SeasonDraftInput {
  const [year, month, day] = startsOn.split("-").map(Number);
  const quarterIndex = Math.floor((month - 1) / 3);
  const name = SEASON_QUARTERS[quarterIndex];
  const quarterMonth = quarterIndex * 3 + 1;

  if (!name || day !== 1 || month !== quarterMonth) {
    throw new Error("A calendar season starts on January 1, April 1, July 1, or October 1.");
  }

  const endsOn = addUtcDays(addUtcMonths(startsOn, 3), -1);
  const ldlFinishWindowEnd = addUtcDays(endsOn, 14);

  return {
    slug: `${name.toLowerCase()}-${year}`,
    name: `${name} ${year}`,
    registrationOpens: addUtcDays(startsOn, -ENROLLMENT_LEAD_DAYS),
    startsOn,
    endsOn,
    ldlFinishWindowStart: addUtcDays(endsOn, -13),
    ldlFinishWindowEnd,
    officialResultsOn: addUtcDays(ldlFinishWindowEnd, 1),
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

export function seasonFlair(name: string, bibNumber: number) {
  return `${name} #${String(bibNumber).padStart(4, "0")}`;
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
    return "This season has ended. Official results are not final yet.";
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

export function dashboardSeasonHome(
  seasons: SeasonRow[],
  entries: SeasonEntryRow[],
  today: string,
  cohorts: Record<string, number> = {},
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

    return [
      {
        id: entry.id,
        seasonId: season.id,
        flair: seasonFlair(season.name, entry.bibNumber),
        detail: `${PHASE_LABEL[phase]}. ${countdownCopy(season, today)}`,
        href: `/seasons/${season.slug}/register`,
        daysLeft,
        enrolled: cohorts[season.id] ?? null,
        nextReadingLabel: nextSeasonReadingLabel(season, phase, today),
      },
    ];
  });
  const open = seasons.find((season) => {
    if (seasonPhase(season, today) !== "registration") {
      return false;
    }

    return !entries.some(
      (entry) => entry.seasonId === season.id && (entry.condition === "cholesterol" || entry.condition === "ldl"),
    );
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

function nextSeasonReadingLabel(season: SeasonRow, phase: SeasonPhase, today: string) {
  if (phase === "registration" || phase === "upcoming") {
    return `Baseline LDL before ${formatSeasonDate(season.startsOn)}`;
  }

  if (phase === "active") {
    if (today < season.ldlFinishWindowStart) {
      return `Next season reading window opens ${formatSeasonDate(season.ldlFinishWindowStart)}`;
    }

    if (today <= season.ldlFinishWindowEnd) {
      return `Finish LDL due by ${formatSeasonDate(season.ldlFinishWindowEnd)}`;
    }

    return `Finish window closed ${formatSeasonDate(season.ldlFinishWindowEnd)}`;
  }

  if (phase === "finishing") {
    return `Finish LDL was due by ${formatSeasonDate(season.ldlFinishWindowEnd)}`;
  }

  return null;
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
