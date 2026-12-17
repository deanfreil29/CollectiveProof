import type { CatalogMission, MemberMission } from "../missions/types.ts";
import type { SummaryReading } from "../readings/summary.ts";
import type { LeaderRow, ProofStanding } from "../reviews/types.ts";
import { addUtcDays, seasonToday } from "../seasons/rules.ts";

const PREVIEW_CHALLENGES: Array<{
  slug: string;
  name: string;
  target: string;
  conditions: string[];
  days: number;
  startedAgo: number;
  withYou: number;
  logAgo: number[];
  planAnswers?: MemberMission["planAnswers"];
}> = [
  {
    slug: "30-minute-daily-walk",
    name: "30-Minute Daily Walk",
    target: "sbp",
    conditions: ["blood_pressure", "cholesterol"],
    days: 42,
    startedAgo: 23,
    withYou: 24,
    logAgo: [0, 1, 2, 4],
    planAnswers: [
      { key: "when", value: "7 a.m.", hidden: false },
      { key: "anchor", value: "my coffee", hidden: false },
    ],
  },
  {
    slug: "psyllium-10g-a-day",
    name: "Psyllium Husk 5-10 Grams",
    target: "ldl",
    conditions: ["cholesterol"],
    days: 42,
    startedAgo: 25,
    withYou: 18,
    logAgo: [0, 1, 3, 5],
  },
  {
    slug: "oats-every-morning",
    name: "Eat More Oats or Barley",
    target: "ldl",
    conditions: ["cholesterol"],
    days: 42,
    startedAgo: 22,
    withYou: 15,
    logAgo: [0, 1],
  },
  {
    slug: "handful-of-nuts-daily",
    name: "Handful of Nuts Daily",
    target: "ldl",
    conditions: ["cholesterol"],
    days: 30,
    startedAgo: 15,
    withYou: 19,
    logAgo: [0, 2, 3],
  },
  {
    slug: "build-a-dash-plate",
    name: "Build a DASH Plate",
    target: "sbp",
    conditions: ["blood_pressure"],
    days: 42,
    startedAgo: 16,
    withYou: 31,
    logAgo: [0, 2, 4],
  },
  {
    slug: "cut-sodium",
    name: "Reduce Sodium",
    target: "sbp",
    conditions: ["blood_pressure"],
    days: 42,
    startedAgo: 21,
    withYou: 22,
    logAgo: [1, 2],
  },
];

function dayStamp(day: string, hour = 16) {
  return `${day}T${String(hour).padStart(2, "0")}:00:00.000Z`;
}

function sampleReadings(today: string): SummaryReading[] {
  const pressure: Array<[number, number, number]> = [
    [0, 128, 78],
    [1, 130, 80],
    [2, 132, 78],
    [3, 129, 79],
    [4, 131, 80],
    [8, 136, 84],
    [9, 138, 86],
  ];
  const ldl: Array<[number, number]> = [
    [0, 118],
    [3, 120],
    [7, 123],
    [10, 126],
    [13, 128],
  ];
  const latestPanel = dayStamp(today, 15);

  return [
    ...pressure.flatMap(([ago, systolic, diastolic]) => {
      const measured = dayStamp(addUtcDays(today, -ago));
      return [
        { metric: "systolic", value: systolic, unit: "mmHg", measured_at: measured },
        { metric: "diastolic", value: diastolic, unit: "mmHg", measured_at: measured },
      ];
    }),
    ...ldl.map(([ago, value]) => ({
      metric: "ldl",
      value,
      unit: "mg_dl",
      measured_at: dayStamp(addUtcDays(today, -ago), 15),
    })),
    { metric: "hdl", value: 52, unit: "mg_dl", measured_at: latestPanel },
    { metric: "triglycerides", value: 142, unit: "mg_dl", measured_at: latestPanel },
    { metric: "total_cholesterol", value: 198, unit: "mg_dl", measured_at: latestPanel },
    { metric: "apob", value: 94, unit: "mg_dl", measured_at: latestPanel },
  ];
}

function sampleEnrollment(
  today: string,
  spec: {
    id: string;
    slug: string;
    name: string;
    target: string;
    conditions: string[];
    durationDays: number;
    type: string;
    startedAgo: number;
    withYou: number;
    logAgo: number[];
    planAnswers?: MemberMission["planAnswers"];
  },
): MemberMission {
  const started = addUtcDays(today, -spec.startedAgo);

  return {
    id: spec.id,
    missionId: spec.id,
    slug: spec.slug,
    name: spec.name,
    target: spec.target,
    conditions: spec.conditions,
    durationDays: spec.durationDays,
    type: spec.type,
    status: "active",
    startedAt: dayStamp(started, 15),
    endedAt: null,
    share: true,
    resultTag: null,
    logDates: spec.logAgo.map((ago) => addUtcDays(today, -ago)),
    skipDates: [],
    checkInWeeks: spec.startedAgo >= 7 ? [1] : [],
    privatePlan: null,
    planAnswers: spec.planAnswers ?? [],
    milestoneCompletions: {},
    withYou: spec.withYou,
    checkedInToday: spec.logAgo.includes(0) ? 1 : 0,
  };
}

function sampleEnrollments(today: string, catalog: CatalogMission[]): MemberMission[] {
  const bySlug = new Map(catalog.map((mission) => [mission.slug, mission]));

  return PREVIEW_CHALLENGES.map((preview) => {
    const live = bySlug.get(preview.slug);
    const conditions = live?.conditions.length ? live.conditions : preview.conditions;

    return sampleEnrollment(today, {
      id: live?.id ?? `preview-${preview.slug}`,
      slug: preview.slug,
      name: live?.name ?? preview.name,
      target: live?.target ?? preview.target,
      conditions,
      durationDays: live?.days || preview.days,
      type: live?.type ?? "science_backed",
      startedAgo: preview.startedAgo,
      withYou: live?.withYou ?? preview.withYou,
      logAgo: preview.logAgo,
      planAnswers: preview.planAnswers,
    });
  });
}

function sampleLeader(
  rank: number,
  username: string,
  score: number,
  extras: Partial<Pick<LeaderRow, "completed" | "challenges" | "bp" | "ldl" | "tg150">> = {},
): LeaderRow {
  return {
    rank,
    username,
    score,
    completion: extras.completed ?? 2,
    challenges: extras.challenges ?? 3,
    extraDays: 0,
    completed: extras.completed ?? 2,
    bp: extras.bp ?? "130",
    ldl: extras.ldl ?? "none",
    tg150: extras.tg150 ?? true,
    apob100: false,
    apob80: false,
    apob65: false,
  };
}

const sampleLeaders: LeaderRow[] = [
  sampleLeader(1, "Alex", 61, { completed: 3, challenges: 5, ldl: "100" }),
  sampleLeader(2, "jordanwalks", 48, { completed: 4, challenges: 5, ldl: "100" }),
  sampleLeader(3, "mx7fiber", 41, { completed: 3, challenges: 4 }),
  sampleLeader(4, "nia_lee", 36, { completed: 3, challenges: 4, ldl: "100" }),
  sampleLeader(5, "step44", 28, { completed: 2, challenges: 3, bp: "140" }),
  sampleLeader(6, "r3dashkit", 21, { completed: 1, challenges: 2, bp: "140", tg150: false }),
];

const sampleStanding: ProofStanding = {
  rank: 1,
  total: 6,
  score: 61,
  completed: 3,
  bp140: true,
  bp130: true,
  bp120: false,
  tg150: true,
  ldl100: true,
  ldl70: false,
  ldl55: false,
  apob100: false,
  apob80: false,
  apob65: false,
  leaderboardOptOut: false,
};

export function sampleDashboard(catalog: CatalogMission[] = []) {
  const today = seasonToday();

  return {
    username: "Alex",
    today,
    asOf: new Date().toISOString(),
    focus: "both" as const,
    unitPreference: "mg_dl" as const,
    readings: sampleReadings(today),
    enrollments: sampleEnrollments(today, catalog),
    standing: sampleStanding,
    leaders: sampleLeaders,
  };
}
