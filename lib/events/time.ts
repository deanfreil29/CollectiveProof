export type PacificParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

const partFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function pacificParts(instant: number): PacificParts {
  const parts = partFormat.formatToParts(new Date(instant));
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);

  return {
    year: value("year"),
    month: value("month"),
    day: value("day"),
    hour: value("hour"),
    minute: value("minute"),
  };
}

export function pacificInstant(year: number, month: number, day: number, hour: number, minute: number) {
  let utc = Date.UTC(year, month - 1, day, hour, minute);

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const shown = pacificParts(utc);
    const delta = Date.UTC(year, month - 1, day, hour, minute) - Date.UTC(shown.year, shown.month - 1, shown.day, shown.hour, shown.minute);

    if (delta === 0) {
      return utc;
    }

    utc += delta;
  }

  return utc;
}

export function pacificToday(now = Date.now()) {
  const parts = pacificParts(now);
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

export function pacificDateTime(date: string, time: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const clock = /^(\d{2}):(\d{2})$/.exec(time);

  if (!match || !clock) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(clock[1]);
  const minute = Number(clock[2]);

  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) {
    return null;
  }

  return new Date(pacificInstant(year, month, day, hour, minute)).toISOString();
}

function shiftCalendar(instant: number, days: number, months: number) {
  const parts = pacificParts(instant);
  const monthStart = new Date(Date.UTC(parts.year, parts.month - 1 + months, 1));
  const year = monthStart.getUTCFullYear();
  const monthIndex = monthStart.getUTCMonth();
  const dim = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const shifted = new Date(Date.UTC(year, monthIndex, Math.min(parts.day, dim) + days));

  return pacificInstant(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, shifted.getUTCDate(), parts.hour, parts.minute);
}

export function addPacificDays(instant: number, days: number) {
  return shiftCalendar(instant, days, 0);
}

export function addPacificMonths(instant: number, months: number) {
  return shiftCalendar(instant, 0, months);
}
