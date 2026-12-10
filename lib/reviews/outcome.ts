export type MemberOutcome = {
  before: number;
  after: number;
  beforeDia?: number;
  afterDia?: number;
  unit: string;
  ldl?: {
    before: number;
    after: number;
    unit: string;
  };
};

export function asMemberOutcome(value: unknown): MemberOutcome | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const row = value as Record<string, unknown>;
  const before = finite(row.before);
  const after = finite(row.after);
  const unit = typeof row.unit === "string" ? row.unit : "";

  if (before === null || after === null || !unit) {
    return null;
  }

  const beforeDia = finite(row.beforeDia);
  const afterDia = finite(row.afterDia);
  const ldl = asLdl(row.ldl);

  return {
    before,
    after,
    ...(beforeDia === null ? {} : { beforeDia }),
    ...(afterDia === null ? {} : { afterDia }),
    unit,
    ...(ldl ? { ldl } : {}),
  };
}

export function outcomeSummary(outcome: MemberOutcome) {
  const main =
    outcome.unit === "mmhg" && outcome.beforeDia !== undefined && outcome.afterDia !== undefined
      ? `${trim(outcome.before)}/${trim(outcome.beforeDia)} to ${trim(outcome.after)}/${trim(outcome.afterDia)} mmHg`
      : `${trim(outcome.before)} to ${trim(outcome.after)} ${unitLabel(outcome.unit)}`;

  if (!outcome.ldl) {
    return main;
  }

  return `${main}, LDL ${trim(outcome.ldl.before)} to ${trim(outcome.ldl.after)} ${unitLabel(outcome.ldl.unit)}`;
}

function unitLabel(unit: string) {
  const labels: Record<string, string> = {
    mmhg: "mmHg",
    mg_dl: "mg/dL",
    mmol_l: "mmol/L",
    kg: "kg",
    lb: "lb",
  };

  return labels[unit] ?? unit;
}

function trim(value: number) {
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100);
}

function asLdl(value: unknown) {
  if (!value || typeof value !== "object") {
    return null;
  }

  const row = value as Record<string, unknown>;
  const before = finite(row.before);
  const after = finite(row.after);
  const unit = typeof row.unit === "string" ? row.unit : "";

  if (before === null || after === null || !unit) {
    return null;
  }

  return { before, after, unit };
}

function finite(value: unknown) {
  const number = typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;

  return Number.isFinite(number) ? number : null;
}
