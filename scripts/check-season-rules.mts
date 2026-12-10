import {
  addUtcDays,
  baselineWindow,
  bpBaselineWeek,
  bpFinalWeek,
  calendarQuarterSeason,
  nextSeasonReadingLabel,
  seasonTimeline,
  timelineState,
  countdownCopy,
  dashboardSeasonHome,
  daysBetween,
  meetsMinimumAge,
  openBaselineWindow,
  pickCurrentSeason,
  seasonFlair,
  seasonPhase,
  seasonsToEnsure,
  seasonToday,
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

const quarterEnds: Record<string, string> = {
  "01-01": "03-31",
  "04-01": "06-30",
  "07-01": "09-30",
  "10-01": "12-31",
};

for (let year = 2024; year <= 2032; year += 1) {
  for (const [start, end] of Object.entries(quarterEnds)) {
    const season = calendarQuarterSeason(`${year}-${start}`);
    assert(daysBetween(season.startsOn, season.endsOn) === 83, `${season.slug} is 12 weeks`);
    assert(daysBetween(season.registrationOpens, season.startsOn) === 28, `${season.slug} lead`);
    assert(daysBetween(season.endsOn, season.ldlFinishWindowStart) === -13, `${season.slug} finish start`);
    assert(season.ldlFinishWindowEnd === `${year}-${end}`, `${season.slug} retest ends with the quarter`);
    assert(daysBetween(season.ldlFinishWindowEnd, season.officialResultsOn) === 1, `${season.slug} results`);
    assert(validateSeasonDraft(season) === null, `${season.slug} draft`);
    assert(seasonPhase(season, addUtcDays(season.registrationOpens, -1)) === "upcoming", `${season.slug} before`);
    assert(seasonPhase(season, season.registrationOpens) === "registration", `${season.slug} opens`);
    assert(seasonPhase(season, addUtcDays(season.startsOn, -1)) === "registration", `${season.slug} day before`);
    assert(seasonPhase(season, season.startsOn) === "active", `${season.slug} start`);
    assert(seasonPhase(season, season.endsOn) === "active", `${season.slug} end day`);
    assert(seasonPhase(season, addUtcDays(season.endsOn, 1)) === "finishing", `${season.slug} after`);
    assert(seasonPhase(season, season.officialResultsOn) === "final", `${season.slug} final`);
  }
}

const winter2027 = calendarQuarterSeason("2027-01-01");
assert(winter2027.slug === "winter-2027" && winter2027.name === "Winter 2027", "winter name");
assert(winter2027.registrationOpens === "2026-12-04", "winter enrollment");
assert(winter2027.startsOn === "2027-01-01" && winter2027.endsOn === "2027-03-25", "winter 12 weeks");
assert(winter2027.ldlFinishWindowStart === "2027-03-12", "winter retest start");
assert(winter2027.ldlFinishWindowEnd === "2027-03-31", "winter retest end");
assert(winter2027.officialResultsOn === "2027-04-01", "winter results");
assert(calendarQuarterSeason("2027-10-01").endsOn === "2027-12-23", "fall 12 weeks");

const winterRow = { ...winter2027, id: "winter-2027" };
assert(bpBaselineWeek(winter2027.startsOn, 7).start === "2026-12-25", "bp baseline week start");
assert(bpBaselineWeek(winter2027.startsOn, 7).end === "2026-12-31", "bp baseline week end");
assert(bpFinalWeek(winter2027.endsOn, 7).start === "2027-03-19", "bp final week start");
const timeline = seasonTimeline(winterRow, ["cholesterol", "blood_pressure"], {
  bpBaselineDays: 7,
  bpFinishDays: 7,
  ldlBaselineDays: 42,
  bpMinDays: 3,
});
assert(
  timeline.map((step) => step.key).join(",") ===
    "lipid-baseline,signup,bp-baseline,season,retest,bp-final,results",
  "timeline order",
);
assert(seasonTimeline(winterRow, ["cholesterol"], { bpBaselineDays: 7, bpFinishDays: 7, ldlBaselineDays: 42, bpMinDays: 3 }).every(
  (step) => !step.key.startsWith("bp-"),
), "cholesterol timeline has no bp steps");
assert(timelineState({ start: "2027-03-12", end: "2027-03-31" }, "2027-03-12") === "now", "window opens");
assert(timelineState({ start: "2027-03-12", end: "2027-03-31" }, "2027-04-01") === "done", "window closed");
assert(
  nextSeasonReadingLabel(winterRow, "active", "2027-03-20", "blood_pressure") ===
    "Final BP week. Log your BP each day through March 25, 2027",
  "bp final week label",
);
assert(
  nextSeasonReadingLabel(winterRow, "finishing", "2027-03-28", "cholesterol") === "Retest lab due by March 31, 2027",
  "retest label after season end",
);
assert(calendarQuarterSeason("2027-04-01").registrationOpens === "2027-03-04", "spring enrollment");
assert(calendarQuarterSeason("2027-07-01").registrationOpens === "2027-06-03", "summer enrollment");
assert(calendarQuarterSeason("2027-10-01").registrationOpens === "2027-09-03", "fall enrollment");

const onNovember30 = seasonsToEnsure("2026-11-30");
assert(onNovember30.map((season) => season.slug).join(",") === "fall-2026,winter-2027", "nov 30 seasons");
assert(seasonPhase(onNovember30[0], "2026-11-30") === "active", "fall is active");
assert(seasonPhase(onNovember30[1], "2026-11-30") === "upcoming", "winter not open yet");
assert(seasonPhase(winter2027, "2026-12-03") === "upcoming", "day before enrollment");
assert(seasonPhase(winter2027, "2026-12-04") === "registration", "enrollment day");
assert(seasonPhase(winter2027, "2027-01-01") === "active", "registration closes on start");

function asRows(today: string) {
  return seasonsToEnsure(today).map((season) => ({ ...season, id: season.slug }));
}

const beforeOpen = dashboardSeasonHome(asRows("2026-11-30"), [], "2026-11-30");
assert(beforeOpen.enrollmentOpen === false, "not open on nov 30");
assert(beforeOpen.joinLabel === "Winter", "next season is winter");
assert(beforeOpen.registrationOpensLabel === "December 4, 2026", "opens december 4");
assert(beforeOpen.joinHref === "/seasons/winter-2027/register", "winter link");

const openHome = dashboardSeasonHome(asRows("2026-12-04"), [], "2026-12-04");
assert(openHome.enrollmentOpen === true, "open on dec 4");
assert(openHome.joinLabel === "Winter" && openHome.joinHref === "/seasons/winter-2027/register", "join winter");

const newYear = dashboardSeasonHome(asRows("2027-01-01"), [], "2027-01-01");
assert(newYear.enrollmentOpen === false && newYear.joinLabel === "Spring", "spring is next");
assert(newYear.registrationOpensLabel === "March 4, 2027", "spring opens march 4");
assert(seasonsToEnsure("2027-01-01").map((season) => season.slug).join(",") === "winter-2027,spring-2027", "new year seasons");

for (const day of ["2027-01-01", "2027-02-15", "2027-03-31", "2027-06-03", "2027-09-03", "2027-12-04"]) {
  assert(seasonsToEnsure(day).length === 2, `${day} has current and next`);
}

assert(seasonToday(new Date("2026-12-01T07:30:00.000Z")) === "2026-11-30", "LA date before midnight");
assert(seasonToday(new Date("2026-12-04T07:30:00.000Z")) === "2026-12-03", "still the day before enrollment");
assert(seasonPhase(winter2027, seasonToday(new Date("2026-12-04T07:30:00.000Z"))) === "upcoming", "utc already dec 4");
assert(seasonToday(new Date("2026-12-04T08:30:00.000Z")) === "2026-12-04", "LA enrollment morning");
assert(seasonPhase(winter2027, seasonToday(new Date("2026-12-04T08:30:00.000Z"))) === "registration", "open in LA");
assert(seasonToday(new Date("2027-01-01T07:30:00.000Z")) === "2026-12-31", "LA new year's eve");
assert(seasonPhase(winter2027, "2026-12-31") === "registration", "still open on dec 31");
assert(seasonToday(new Date("2027-01-01T08:30:00.000Z")) === "2027-01-01", "LA new year");
assert(seasonPhase(winter2027, "2027-01-01") === "active", "closed on jan 1");

console.log("season rules ok");
