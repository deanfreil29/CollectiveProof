import {
  addUtcDays,
  baselineWindow,
  countdownCopy,
  meetsMinimumAge,
  openBaselineWindow,
  pickCurrentSeason,
  seasonFlair,
  seasonPhase,
  validateSeasonDraft,
} from "../lib/seasons/rules.ts";

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

const dates = {
  registrationOpens: "2026-11-01",
  startsOn: "2027-01-01",
  endsOn: "2027-03-31",
  officialResultsOn: "2027-04-20",
};

assert(seasonPhase(dates, "2026-10-01") === "upcoming", "upcoming");
assert(seasonPhase(dates, "2026-11-01") === "registration", "registration opens");
assert(seasonPhase(dates, "2026-12-31") === "registration", "day before start");
assert(seasonPhase(dates, "2027-01-01") === "active", "start day");
assert(seasonPhase(dates, "2027-03-31") === "active", "end day");
assert(seasonPhase(dates, "2027-04-01") === "finishing", "after end");
assert(seasonPhase(dates, "2027-04-20") === "final", "results day");
assert(seasonFlair("Winter '27", 412) === "Winter '27 #0412", "flair");
assert(seasonFlair("Spring 2026", 7) === "Spring 2026 #0007", "flair pad");

const window = baselineWindow("2027-01-01", 42);
assert(window?.start === "2026-11-20" && window.end === "2026-12-31", "42 day window");
assert(addUtcDays("2027-01-01", -1) === "2026-12-31", "day before");
assert(openBaselineWindow("2027-01-01", 42, "2026-11-01") === null, "window not open");
assert(openBaselineWindow("2027-01-01", 42, "2026-12-01")?.end === "2026-12-01", "window open today");
assert(baselineWindow("2027-01-01", null) === null, "missing days");

assert(
  countdownCopy(dates, "2026-12-22") === "Starts January 1, 2027 (in 10 days).",
  "countdown start",
);
assert(countdownCopy(dates, "2027-03-31") === "Ends March 31, 2027.", "countdown end day");

assert(
  validateSeasonDraft({
    slug: "winter-2027",
    name: "Winter 2027",
    registrationOpens: "2026-11-01",
    startsOn: "2027-01-01",
    endsOn: "2027-03-31",
    ldlFinishWindowStart: "2027-03-01",
    ldlFinishWindowEnd: "2027-04-10",
    officialResultsOn: "2027-04-11",
  }) === null,
  "valid draft",
);
assert(
  validateSeasonDraft({
    slug: "winter-2027",
    name: "Winter 2027",
    registrationOpens: "2027-01-01",
    startsOn: "2027-01-01",
    endsOn: "2027-03-31",
    ldlFinishWindowStart: "2027-03-01",
    ldlFinishWindowEnd: "2027-04-10",
    officialResultsOn: "2027-04-11",
  }) === "Registration has to open before the season starts.",
  "registration",
);
assert(
  validateSeasonDraft({
    slug: "ab",
    name: "Winter 2027",
    registrationOpens: "2026-11-01",
    startsOn: "2027-01-01",
    endsOn: "2027-03-31",
    ldlFinishWindowStart: "2027-03-01",
    ldlFinishWindowEnd: "2027-04-10",
    officialResultsOn: "2027-04-11",
  }) !== null,
  "short slug",
);

const picked = pickCurrentSeason(
  [
    { ...dates, id: "later" },
    {
      id: "now",
      registrationOpens: "2026-10-01",
      startsOn: "2026-11-01",
      endsOn: "2027-01-15",
      officialResultsOn: "2027-02-01",
    },
  ],
  "2026-12-01",
);
assert(picked?.id === "now", "active season wins");
assert(meetsMinimumAge("2000-01-01", 18, new Date("2026-11-27T12:00:00Z")), "adult");
assert(!meetsMinimumAge("2010-01-01", 18, new Date("2026-11-27T12:00:00Z")), "minor");

console.log("season rules ok");
