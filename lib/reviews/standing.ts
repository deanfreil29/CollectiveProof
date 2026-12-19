import type { ProofStanding } from "./types";

export const SHARED_RANK_DAY_CAP = 10;

export function sharedProofDays(readings: { keep_private?: boolean | null; measured_at?: string | null }[]): number {
  const days = new Set<string>();

  for (const row of readings) {
    if (row.keep_private === true || typeof row.measured_at !== "string") {
      continue;
    }

    const day = row.measured_at.slice(0, 10);

    if (/^\d{4}-\d{2}-\d{2}$/.test(day)) {
      days.add(day);
    }
  }

  return days.size;
}

export function sharedRankPoints(days: number) {
  if (!Number.isFinite(days) || days <= 0) {
    return 0;
  }

  return Math.min(SHARED_RANK_DAY_CAP, Math.floor(days));
}

export type StandingGoal = {
  key: string;
  earned: boolean;
  label: string;
};

export function standingGoals(standing: ProofStanding): StandingGoal[] {
  return [
    { key: "bp140", earned: standing.bp140, label: "BP < 140/90" },
    { key: "bp130", earned: standing.bp130, label: "BP < 130/80" },
    { key: "bp120", earned: standing.bp120, label: "BP < 120/70" },
    { key: "tg150", earned: standing.tg150, label: "TG < 150" },
    { key: "ldl100", earned: standing.ldl100, label: "LDL < 100" },
    { key: "ldl70", earned: standing.ldl70, label: "LDL < 70" },
    { key: "ldl55", earned: standing.ldl55, label: "LDL < 55" },
    { key: "apob100", earned: standing.apob100, label: "ApoB < 100" },
    { key: "apob80", earned: standing.apob80, label: "ApoB < 80" },
    { key: "apob65", earned: standing.apob65, label: "ApoB < 65" },
  ];
}

export function parseStanding(value: unknown): ProofStanding | null {
  const parsed = typeof value === "string" ? safeJson(value) : value;

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return null;
  }

  const row = parsed as Record<string, unknown>;

  if (row.ok !== true) {
    return null;
  }

  const score = whole(row.score, 0, 260);
  const total = whole(row.total, 0, 1000000);
  const completed = whole(row.completed, 0, 100000);
  const rank = row.rank === null ? null : whole(row.rank, 1, 1000000);

  if (
    score === null ||
    total === null ||
    completed === null ||
    (row.rank !== null && rank === null) ||
    typeof row.bp140 !== "boolean" ||
    typeof row.bp130 !== "boolean" ||
    typeof row.ldl100 !== "boolean" ||
    typeof row.ldl70 !== "boolean" ||
    typeof row.ldl55 !== "boolean"
  ) {
    return null;
  }

  const leaderboardOptOut = row.leaderboardOptOut === true;

  if (score === 0 && rank !== null) {
    return null;
  }

  if (leaderboardOptOut && rank !== null) {
    return null;
  }

  if (!leaderboardOptOut && score > 0 && rank !== null && (total < 1 || rank > total)) {
    return null;
  }

  const tg150 = row.tg150 === true;
  const bp120 = row.bp120 === true;
  const apob100 = row.apob100 === true;
  const apob80 = row.apob80 === true || row.apob70 === true;
  const apob65 = row.apob65 === true || row.apob55 === true;

  if (
    (row.bp130 && !row.bp140) ||
    (bp120 && (!row.bp130 || !row.bp140)) ||
    (row.ldl55 && (!row.ldl70 || !row.ldl100)) ||
    (row.ldl70 && !row.ldl100) ||
    (apob65 && !apob80) ||
    (apob80 && !apob100)
  ) {
    return null;
  }

  return {
    rank,
    total,
    score,
    completed,
    bp140: row.bp140,
    bp130: row.bp130,
    bp120,
    tg150,
    ldl100: row.ldl100,
    ldl70: row.ldl70,
    ldl55: row.ldl55,
    apob100,
    apob80,
    apob65,
    leaderboardOptOut,
  };
}

function safeJson(value: string) {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return [];
  }
}

function finite(value: unknown, low: number, high: number) {
  const number = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;

  if (!Number.isFinite(number) || number < low || number > high) {
    return null;
  }

  return number;
}

function whole(value: unknown, low: number, high: number) {
  const number = finite(value, low, high);

  if (number === null || !Number.isInteger(number)) {
    return null;
  }

  return number;
}
