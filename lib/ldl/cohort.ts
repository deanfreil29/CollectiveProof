export type LdlCohort = {
  ready: boolean;
  count: number;
  medianChange: number | null;
  reached130: number | null;
  reached100: number | null;
  reached70: number | null;
  challenges: { name: string; count: number }[];
};

export const EMPTY_LDL_COHORT: LdlCohort = {
  ready: false,
  count: 0,
  medianChange: null,
  reached130: null,
  reached100: null,
  reached70: null,
  challenges: [],
};

export function parseLdlCohort(data: unknown, needed: number): LdlCohort {
  if (!data || typeof data !== "object") {
    return EMPTY_LDL_COHORT;
  }

  const body = data as Record<string, unknown>;

  if (body.ok !== true) {
    return EMPTY_LDL_COHORT;
  }

  const count = Number(body.count) || 0;

  return {
    ready: body.ready === true && count >= needed,
    count,
    medianChange: finite(body.medianChange),
    reached130: finite(body.reached130),
    reached100: finite(body.reached100),
    reached70: finite(body.reached70),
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
