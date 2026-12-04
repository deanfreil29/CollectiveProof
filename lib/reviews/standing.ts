import type { ProofStanding } from "./types";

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
    { key: "apob70", earned: standing.apob70, label: "ApoB < 70" },
    { key: "apob55", earned: standing.apob55, label: "ApoB < 55" },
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

  const score = whole(row.score, 0, 240);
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
    typeof row.bp120 !== "boolean" ||
    typeof row.tg150 !== "boolean" ||
    typeof row.ldl100 !== "boolean" ||
    typeof row.ldl70 !== "boolean" ||
    typeof row.ldl55 !== "boolean" ||
    typeof row.apob100 !== "boolean" ||
    typeof row.apob70 !== "boolean" ||
    typeof row.apob55 !== "boolean"
  ) {
    return null;
  }

  if (score === 0 && rank !== null) {
    return null;
  }

  if (score > 0 && (rank === null || total < 1 || rank > total)) {
    return null;
  }

  if (
    (row.bp130 && !row.bp140) ||
    (row.bp120 && (!row.bp130 || !row.bp140)) ||
    (row.ldl55 && (!row.ldl70 || !row.ldl100)) ||
    (row.ldl70 && !row.ldl100) ||
    (row.apob55 && (!row.apob70 || !row.apob100)) ||
    (row.apob70 && !row.apob100)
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
    bp120: row.bp120,
    tg150: row.tg150,
    ldl100: row.ldl100,
    ldl70: row.ldl70,
    ldl55: row.ldl55,
    apob100: row.apob100,
    apob70: row.apob70,
    apob55: row.apob55,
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
