import { addPacificDays, addPacificMonths } from "@/lib/events/time";
import type { EventRecurrence, LocalEvent } from "@/lib/events/types";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export type EventWhen = {
  upcoming: number | null;
  recent: number | null;
};

export function eventWhen(startsAt: string, recurrence: EventRecurrence, now = Date.now()): EventWhen {
  const start = Date.parse(startsAt);

  if (!Number.isFinite(start)) {
    return { upcoming: null, recent: null };
  }

  if (recurrence === "none") {
    return {
      upcoming: start >= now - 12 * HOUR ? start : null,
      recent: start < now && now - start <= 14 * DAY ? start : null,
    };
  }

  if (start > now) {
    return { upcoming: start, recent: null };
  }

  let previous = start;

  for (let guard = 0; guard < 240; guard += 1) {
    const next = recurrence === "weekly" ? addPacificDays(previous, 7) : addPacificMonths(previous, 1);

    if (next > now) {
      break;
    }

    previous = next;
  }

  return {
    upcoming: previous >= now - 12 * HOUR ? previous : recurrence === "weekly" ? addPacificDays(previous, 7) : addPacificMonths(previous, 1),
    recent: previous < now && now - previous <= 14 * DAY ? previous : null,
  };
}

export function inWindow(when: number | null, span: "week" | "month", now = Date.now()) {
  if (when === null) {
    return false;
  }

  const limit = span === "week" ? 7 * DAY : 31 * DAY;
  return when >= now - 12 * HOUR && when <= now + limit;
}

export function upcomingNearby(events: LocalEvent[], now = Date.now()) {
  return events
    .filter((event) => event.status === "live" && event.distanceMiles !== null && event.distanceMiles <= 30)
    .flatMap((event) => {
      const when = eventWhen(event.startsAt, event.recurrence, now);

      return when.upcoming !== null && inWindow(when.upcoming, "month", now) ? [{ event, when: when.upcoming }] : [];
    })
    .sort((left, right) => left.when - right.when || (left.event.distanceMiles ?? 99) - (right.event.distanceMiles ?? 99));
}

export function formatEventWhen(instant: number) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(instant);
}

export function formatMiles(miles: number) {
  if (miles < 1) {
    return "Under 1 mile";
  }

  const rounded = Math.round(miles * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${text} miles`;
}

export function formatCost(event: Pick<LocalEvent, "isFree" | "costCents">) {
  if (event.isFree) {
    return "Free";
  }

  if (event.costCents === null) {
    return "Paid";
  }

  const dollars = event.costCents / 100;
  return Number.isInteger(dollars) ? `$${dollars}` : `$${dollars.toFixed(2)}`;
}
