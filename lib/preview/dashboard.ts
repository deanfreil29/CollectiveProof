import type { MemberMission } from "../missions/types.ts";
import type { SummaryReading } from "../readings/summary.ts";
import type { ProofStanding } from "../reviews/types.ts";
import { addUtcDays, seasonToday } from "../seasons/rules.ts";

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

  return [
    ...pressure.flatMap(([ago, systolic, diastolic]) => {
      const measured = dayStamp(addUtcDays(today, -ago));
      return [
        { metric: "systolic", value: systolic, unit: "mmHg", measured_at: measured },
        { metric: "diastolic", value: diastolic, unit: "mmHg", measured_at: measured },
      ];
    }),
    { metric: "ldl", value: 118, unit: "mg_dl", measured_at: dayStamp(addUtcDays(today, -14), 15) },
    { metric: "hdl", value: 52, unit: "mg_dl", measured_at: dayStamp(addUtcDays(today, -14), 15) },
    { metric: "triglycerides", value: 142, unit: "mg_dl", measured_at: dayStamp(addUtcDays(today, -14), 15) },
    { metric: "total_cholesterol", value: 198, unit: "mg_dl", measured_at: dayStamp(addUtcDays(today, -14), 15) },
  ];
}

function sampleEnrollment(today: string): MemberMission {
  const started = addUtcDays(today, -11);

  return {
    id: "preview-walk",
    missionId: "preview-walk-mission",
    slug: "30-minute-daily-walk",
    name: "30-Minute Daily Walk",
    target: "blood_pressure",
    conditions: ["blood_pressure"],
    durationDays: 30,
    type: "science_backed",
    status: "active",
    startedAt: dayStamp(started, 15),
    endedAt: null,
    share: true,
    resultTag: null,
    logDates: [today, addUtcDays(today, -1), addUtcDays(today, -2), addUtcDays(today, -3)],
    skipDates: [],
    checkInWeeks: [1],
    privatePlan: null,
    milestoneCompletions: {},
    withYou: 24,
    checkedInToday: 1,
  };
}

const sampleStanding: ProofStanding = {
  rank: 4,
  total: 28,
  score: 62,
  completed: 2,
  bp140: true,
  bp130: true,
  bp120: false,
  tg150: true,
  ldl100: false,
  ldl70: false,
  ldl55: false,
  apob100: false,
  apob80: false,
  apob65: false,
  leaderboardOptOut: false,
};

export function sampleDashboard() {
  const today = seasonToday();

  return {
    username: "Alex",
    today,
    asOf: new Date().toISOString(),
    focus: "both" as const,
    unitPreference: "mg_dl" as const,
    readings: sampleReadings(today),
    enrollments: [sampleEnrollment(today)],
    standing: sampleStanding,
  };
}
