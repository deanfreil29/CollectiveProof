export type BpCohort = {
  ready: boolean;
  count: number;
  medianChange: number | null;
  reached140: number | null;
  reached130: number | null;
  reached120: number | null;
  challenges: { name: string; count: number }[];
};

export const EMPTY_BP_COHORT: BpCohort = {
  ready: false,
  count: 0,
  medianChange: null,
  reached140: null,
  reached130: null,
  reached120: null,
  challenges: [],
};

export function parseBpCohort(data: unknown, needed: number): BpCohort {
  if (!data || typeof data !== "object") {
    return EMPTY_BP_COHORT;
  }

  const body = data as Record<string, unknown>;

  if (body.ok !== true) {
    return EMPTY_BP_COHORT;
  }

  const count = Number(body.count) || 0;

  return {
    ready: body.ready === true && count >= needed,
    count,
    medianChange: finite(body.medianChange),
    reached140: finite(body.reached140),
    reached130: finite(body.reached130),
    reached120: finite(body.reached120),
    challenges: asChallenges(body.challenges),
  };
}

function finite(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asChallenges(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((row) => {
    if (!row || typeof row !== "object") {
      return [];
    }

    const item = row as Record<string, unknown>;

    if (typeof item.name !== "string" || !item.name) {
      return [];
    }

    return [{ name: item.name, count: Number(item.count) || 0 }];
  });
}
