export const SEASON_QUARTER_NAMES = ["Winter", "Spring", "Summer", "Fall"] as const;

export type SeasonQuarterName = (typeof SEASON_QUARTER_NAMES)[number];

export type SeasonStart = {
  name: string;
  startsOn: string;
};

export type NextSeasonCountdown = {
  name: SeasonQuarterName;
  startsOn: string;
  days: number;
  label: string;
};

const QUARTER_STARTS: { name: SeasonQuarterName; month: number; day: number }[] = [
  { name: "Winter", month: 1, day: 1 },
  { name: "Spring", month: 4, day: 1 },
  { name: "Summer", month: 7, day: 1 },
  { name: "Fall", month: 10, day: 1 },
];

const pacificDay = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function pacificCalendarDay(now = new Date()) {
  const parts = pacificDay.formatToParts(now);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}

function readIsoDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));

  if (utc.getUTCFullYear() !== year || utc.getUTCMonth() !== month - 1 || utc.getUTCDate() !== day) {
    return null;
  }

  return { year, month, day };
}

function isoDate(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Civil-day serial. Subtracting two serials is a whole-day count, including across a daylight-saving midnight. */
function civilDayNumber(value: string) {
  const date = readIsoDate(value);

  if (!date) {
    return null;
  }

  const shift = Math.floor((14 - date.month) / 12);
  const year = date.year + 4800 - shift;
  const month = date.month + 12 * shift - 3;

  return (
    date.day +
    Math.floor((153 * month + 2) / 5) +
    365 * year +
    Math.floor(year / 4) -
    Math.floor(year / 100) +
    Math.floor(year / 400) -
    32045
  );
}

export function calendarDaysUntil(fromIso: string, toIso: string) {
  const from = civilDayNumber(fromIso);
  const to = civilDayNumber(toIso);

  if (from === null || to === null) {
    return null;
  }

  return to - from;
}

export function seasonQuarterName(name: string, startsOn: string): SeasonQuarterName {
  const match = /\b(winter|spring|summer|fall)\b/i.exec(name);
  const word = match?.[1].toLowerCase();

  if (word === "winter" || word === "spring" || word === "summer" || word === "fall") {
    return `${word.charAt(0).toUpperCase()}${word.slice(1)}` as SeasonQuarterName;
  }

  const month = Number(startsOn.slice(5, 7));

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

function quarterStartsOn(year: number, index: number) {
  const quarter = QUARTER_STARTS[index];
  return isoDate(year, quarter.month, quarter.day);
}

function quarterAfter(startsOn: string) {
  const year = Number(startsOn.slice(0, 4));
  const month = Number(startsOn.slice(5, 7));

  if (month === 1) {
    return isoDate(year, 4, 1);
  }

  if (month === 4) {
    return isoDate(year, 7, 1);
  }

  if (month === 7) {
    return isoDate(year, 10, 1);
  }

  return isoDate(year + 1, 1, 1);
}

/** The next calendar quarter strictly after today. A quarter that starts today has already begun. */
export function nextQuarterStart(today: string): { name: SeasonQuarterName; startsOn: string } | null {
  const date = readIsoDate(today);

  if (!date) {
    return null;
  }

  for (let index = 0; index < QUARTER_STARTS.length; index += 1) {
    const startsOn = quarterStartsOn(date.year, index);

    if (startsOn > today) {
      return { name: QUARTER_STARTS[index].name, startsOn };
    }
  }

  return { name: "Winter", startsOn: quarterStartsOn(date.year + 1, 0) };
}

export function seasonCountdownLabel(name: string, days: number) {
  if (!name || !Number.isInteger(days) || days < 0) {
    return null;
  }

  if (days === 0) {
    return `${name} starts today`;
  }

  return `${days} ${days === 1 ? "day" : "days"} until ${name}`;
}

/**
 * Countdown to the following quarter, not the quarter already underway.
 * A loaded season supplies the start when one begins inside that next quarter.
 * With no such row, the quarter date still supplies the label. A later stored
 * season is not treated as next, and no season row is created.
 */
export function nextSeasonCountdown(seasons: SeasonStart[], today: string): NextSeasonCountdown | null {
  const next = nextQuarterStart(today);

  if (!next) {
    return null;
  }

  const endsBefore = quarterAfter(next.startsOn);
  const loaded = seasons
    .filter((season) => {
      const startsOn = readIsoDate(season.startsOn) ? season.startsOn : "";
      return startsOn >= next.startsOn && startsOn < endsBefore;
    })
    .sort((left, right) => left.startsOn.localeCompare(right.startsOn))[0];
  const startsOn = loaded?.startsOn ?? next.startsOn;
  const name = loaded ? seasonQuarterName(loaded.name, loaded.startsOn) : next.name;
  const days = calendarDaysUntil(today, startsOn);

  if (days === null || days < 0) {
    return null;
  }

  const label = seasonCountdownLabel(name, days);

  if (!label) {
    return null;
  }

  return { name, startsOn, days, label };
}
