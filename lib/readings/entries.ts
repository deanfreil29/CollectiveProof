export type ReadingRow = {
  id: string;
  metric: string;
  value: number | string;
  unit: string;
  measured_at: string;
  entered_at: string;
  enrollment_id?: string | null;
  link_mode?: string | null;
  keep_private?: boolean | null;
};

export type ReadingEntry = {
  key: string;
  ids: string[];
  label: string;
  measuredAt: string;
  backdated: boolean;
  privacy: "Private" | "Shared";
};

export function groupReadingEntries(readings: ReadingRow[]): ReadingEntry[] {
  const groups = new Map<string, ReadingRow[]>();

  for (const reading of readings) {
    const rows = groups.get(reading.entered_at) ?? [];
    rows.push(reading);
    groups.set(reading.entered_at, rows);
  }

  return [...groups.values()]
    .map(toEntry)
    .sort((a, b) => b.measuredAt.localeCompare(a.measuredAt) || b.key.localeCompare(a.key));
}

export function readingOnEnrollment(
  reading: ReadingRow,
  enrollment: { id: string; startedAt: string; endedAt: string | null },
  linkedIds: Set<string>,
  now = Date.now(),
) {
  if (reading.enrollment_id === enrollment.id || linkedIds.has(reading.id)) {
    return true;
  }

  if (reading.enrollment_id != null || (reading.link_mode ?? "window") !== "window") {
    return false;
  }

  const measured = Date.parse(reading.measured_at);
  const start = Date.parse(enrollment.startedAt) - 30 * 24 * 60 * 60 * 1000;
  const end = enrollment.endedAt ? Date.parse(enrollment.endedAt) : now;

  return Number.isFinite(measured) && measured >= start && measured <= end;
}

function toEntry(rows: ReadingRow[]): ReadingEntry {
  const systolic = rows.find((row) => row.metric === "systolic");
  const diastolic = rows.find((row) => row.metric === "diastolic");
  const measuredAt = rows.map((row) => row.measured_at).sort()[0] ?? rows[0].measured_at;
  const enteredAt = rows[0].entered_at;
  const label =
    systolic && diastolic
      ? `Blood pressure ${shown(systolic.value)}/${shown(diastolic.value)} mmHg`
      : rows
          .map((row) => `${metricLabel(row.metric)} ${shown(row.value)} ${unitLabel(row.unit)}`)
          .join(" · ");

  return {
    key: rows
      .map((row) => row.id)
      .sort()
      .join("-"),
    ids: rows.map((row) => row.id),
    label,
    measuredAt,
    backdated: day(measuredAt) !== day(enteredAt) && Date.parse(measuredAt) < Date.parse(enteredAt),
    privacy: rows.some((row) => row.keep_private === true || row.link_mode === "private") ? "Private" : "Shared",
  };
}

function shown(value: number | string) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return String(value);
  }

  return Number.isInteger(number) ? String(number) : number.toFixed(1);
}

function metricLabel(metric: string) {
  const labels: Record<string, string> = {
    systolic: "SBP",
    diastolic: "DBP",
    ldl: "LDL",
    hdl: "HDL",
    triglycerides: "Triglycerides",
    total_cholesterol: "Total cholesterol",
    apob: "ApoB",
    weight: "Weight",
  };

  return labels[metric] ?? metric;
}

function unitLabel(unit: string) {
  const labels: Record<string, string> = {
    mmhg: "mmHg",
    mg_dl: "mg/dL",
    mmol_l: "mmol/L",
    lb: "lb",
    kg: "kg",
  };

  return labels[unit] ?? unit;
}

function day(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? value : date.toDateString();
}
