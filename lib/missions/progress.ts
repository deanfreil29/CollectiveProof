const pacificDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Los_Angeles",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function localToday(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function calendarDay(value: string | Date) {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const date = typeof value === "string" ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) {
    return typeof value === "string" ? value.slice(0, 10) : "";
  }

  return pacificDate.format(date);
}

function shiftDay(key: string, amount: number) {
  const [year, month, day] = key.split("-").map(Number);
  const utc = new Date(Date.UTC(year, (month || 1) - 1, (day || 1) + amount));
  const nextMonth = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const nextDay = String(utc.getUTCDate()).padStart(2, "0");
  return `${utc.getUTCFullYear()}-${nextMonth}-${nextDay}`;
}

function localMidnight(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function missionDay(startedAt: string, duration: number, today = new Date()) {
  const elapsed = Math.round(
    (localMidnight(today).getTime() - localMidnight(startedAt).getTime()) / 86400000,
  );

  return Math.min(duration, Math.max(1, elapsed + 1));
}

export function challengeWindowOver(startedAt: string, duration: number, today = new Date()) {
  const elapsed = Math.round(
    (localMidnight(today).getTime() - localMidnight(startedAt).getTime()) / 86400000,
  );

  return elapsed >= Math.max(1, duration);
}

export function checkedToday(logDates: string[], today = calendarDay(new Date())) {
  return logDates.some((date) => calendarDay(date) === today);
}

export function weekMarks(logDates: string[], today = new Date()) {
  const midnight = localMidnight(today);
  const mondayOffset = (midnight.getDay() + 6) % 7;
  const monday = new Date(midnight);
  monday.setDate(midnight.getDate() - mondayOffset);
  const logged = new Set(logDates.map((date) => date.slice(0, 10)));
  const labels = ["M", "T", "W", "T", "F", "S", "S"];

  return labels.map((label, index) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + index);
    const key = localToday(day);

    return {
      label,
      key,
      logged: logged.has(key),
      future: day.getTime() > midnight.getTime(),
    };
  });
}

export function streakDays(logDates: string[], today = new Date()) {
  const logged = new Set(logDates.map((date) => date.slice(0, 10)));
  const cursor = localMidnight(today);

  if (!logged.has(localToday(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let count = 0;

  while (logged.has(localToday(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return count;
}

export function challengeDays(
  startedAt: string,
  duration: number,
  logDates: string[],
  today = new Date(),
  alsoDone: string[] = [],
  skipDates: string[] = [],
) {
  const skipped = new Set(skipDates.map((date) => calendarDay(date)));
  const logged = new Set([...logDates, ...alsoDone].map((date) => calendarDay(date)));

  for (const key of skipped) {
    logged.delete(key);
  }

  const startKey = calendarDay(startedAt);
  const todayKey = calendarDay(today);
  const count = Math.max(1, duration);

  return Array.from({ length: count }, (_, index) => {
    const key = shiftDay(startKey, index);

    return {
      day: index + 1,
      key,
      logged: logged.has(key),
      skipped: skipped.has(key),
      future: key > todayKey,
      today: key === todayKey,
    };
  });
}

export function nextCheckInWeek(startedAt: string, weeks: number[], today = new Date()) {
  const elapsed = Math.round(
    (localMidnight(today).getTime() - localMidnight(startedAt).getTime()) / 86400000,
  );
  const next = (weeks.length > 0 ? Math.max(...weeks) : 0) + 1;

  if (elapsed < next * 7) {
    return null;
  }

  return next;
}
