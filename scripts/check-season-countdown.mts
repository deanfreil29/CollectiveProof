import {
  calendarDaysUntil,
  nextQuarterStart,
  nextSeasonCountdown,
  pacificCalendarDay,
  seasonCountdownLabel,
} from "../lib/seasons/countdown.ts";

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

const nov30 = nextSeasonCountdown([], "2026-11-30");
assert(nov30?.startsOn === "2027-01-01", "Nov 30 next start");
assert(nov30?.name === "Winter", "Nov 30 next name");
assert(nov30?.days === 32, "Nov 30 day count");
assert(nov30?.label === "32 days until Winter", "Nov 30 label");

const newYear = nextSeasonCountdown([], "2027-01-01");
assert(newYear?.name === "Spring", "Jan 1 next season is Spring");
assert(newYear?.startsOn === "2027-04-01", "Jan 1 next start is Apr 1");
assert(newYear?.name !== "Winter", "Jan 1 is not a countdown to Winter");

assert(nextSeasonCountdown([], "2026-12-31")?.label === "1 day until Winter", "one day");
assert(seasonCountdownLabel("Winter", 0) === "Winter starts today", "starts today");
assert(seasonCountdownLabel("Winter", 1) === "1 day until Winter", "singular day");
assert(calendarDaysUntil("2026-11-30", "2027-01-01") === 32, "civil days across the new year");
assert(calendarDaysUntil("2026-03-08", "2026-04-01") === 24, "day count across spring-forward");
assert(calendarDaysUntil("2026-11-01", "2027-01-01") === 61, "day count across fall-back");
assert(calendarDaysUntil("2028-01-01", "2028-04-01") === 91, "leap-year spring");

const loaded = nextSeasonCountdown([{ name: "Winter 2027", startsOn: "2027-01-01" }], "2026-11-30");
assert(loaded?.label === "32 days until Winter" && loaded.startsOn === "2027-01-01", "loaded winter start");

const active = nextSeasonCountdown([{ name: "Winter 2027", startsOn: "2027-01-01" }], "2027-01-01");
assert(active?.name === "Spring" && active.startsOn === "2027-04-01", "active winter counts toward spring");

const laterOnly = nextSeasonCountdown([{ name: "Spring 2027", startsOn: "2027-04-01" }], "2026-11-30");
assert(laterOnly?.name === "Winter" && laterOnly.startsOn === "2027-01-01", "a later season is not the next one");

const shifted = nextSeasonCountdown([{ name: "Winter '27", startsOn: "2027-01-02" }], "2026-11-30");
assert(shifted?.startsOn === "2027-01-02" && shifted.label === "33 days until Winter", "loaded start inside the next quarter");

assert(nextQuarterStart("2026-11-30")?.startsOn === "2027-01-01", "helper winter start");
assert(nextQuarterStart("2027-01-01")?.name === "Spring", "helper spring");
assert(pacificCalendarDay(new Date("2026-12-01T07:30:00.000Z")) === "2026-11-30", "Pacific date before midnight");
assert(pacificCalendarDay(new Date("2026-12-01T08:00:00.000Z")) === "2026-12-01", "Pacific date at midnight");
assert(nextSeasonCountdown([], "not-a-date") === null, "invalid today");

console.log("season countdown ok");
