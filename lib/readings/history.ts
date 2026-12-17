export type HistoryReading = {
  id?: string;
  metric: string;
  value: number | string;
  unit: string;
  measured_at?: string;
  keep_private?: boolean | null;
};

export type HistoryCondition = "blood_pressure" | "cholesterol";

const pressureMetrics = ["systolic", "diastolic"] as const;
const lipidMetrics = ["ldl", "hdl", "triglycerides", "total_cholesterol", "apob"] as const;

export const historyLabels: Record<string, string> = {
  systolic: "Systolic",
  diastolic: "Diastolic",
  ldl: "LDL",
  hdl: "HDL",
  triglycerides: "Triglycerides",
  total_cholesterol: "Total cholesterol",
  apob: "ApoB",
};

export const historyShortLabels: Record<string, string> = {
  systolic: "SBP",
  diastolic: "DBP",
  ldl: "LDL",
  hdl: "HDL",
  triglycerides: "TG",
  total_cholesterol: "Total",
  apob: "ApoB",
};

export function historyMetrics(condition: HistoryCondition) {
  return condition === "blood_pressure" ? pressureMetrics : lipidMetrics;
}

export function unitLabel(unit: string) {
  const labels: Record<string, string> = {
    mmhg: "mmHg",
    mg_dl: "mg/dL",
    mmol_l: "mmol/L",
  };

  return labels[unit] ?? unit;
}

export type HistoryEntry = {
  measuredAt: string;
  time: number;
  ids: string[];
  values: Partial<Record<string, { value: number; unit: string }>>;
  privacy: "Private" | "Shared";
};

export function historyEntries(readings: HistoryReading[], condition: HistoryCondition): HistoryEntry[] {
  const allowed = new Set<string>(historyMetrics(condition));
  const groups = new Map<string, Pick<HistoryEntry, "ids" | "values" | "privacy">>();

  for (const row of readings) {
    if (!row.measured_at || !allowed.has(row.metric)) {
      continue;
    }

    const value = Number(row.value);

    if (!Number.isFinite(value)) {
      continue;
    }

    const group = groups.get(row.measured_at) ?? { ids: [], values: {}, privacy: "Shared" as const };

    if (typeof row.id === "string" && row.id && !group.ids.includes(row.id)) {
      group.ids.push(row.id);
    }

    if (!group.values[row.metric]) {
      group.values[row.metric] = { value, unit: row.unit };
    }

    if (row.keep_private === true) {
      group.privacy = "Private";
    }

    groups.set(row.measured_at, group);
  }

  return [...groups.entries()]
    .flatMap(([measuredAt, group]) => {
      const time = Date.parse(measuredAt);

      if (!Number.isFinite(time)) {
        return [];
      }

      return [{ measuredAt, time, ids: group.ids, values: group.values, privacy: group.privacy }];
    })
    .sort((a, b) => b.time - a.time);
}

export function chartScale(entries: HistoryEntry[], condition: HistoryCondition) {
  if (condition === "blood_pressure") {
    return "mmHg";
  }

  const units = new Set(
    entries.flatMap((entry) =>
      Object.entries(entry.values)
        .filter(([metric]) => metric !== "apob")
        .map(([, item]) => item?.unit)
        .filter(Boolean),
    ),
  );

  return units.size === 1 && units.has("mmol_l") ? "mmol/L" : "mg/dL";
}

export function chartNumber(
  metric: string,
  value: number,
  unit: string,
  scale: "mmHg" | "mg/dL" | "mmol/L",
) {
  if (metric === "apob") {
    return value;
  }

  if (scale === "mg/dL" && unit === "mmol_l") {
    return value * (metric === "triglycerides" ? 88.57396 : 38.66976);
  }

  if (scale === "mmol/L" && unit === "mg_dl") {
    return value / (metric === "triglycerides" ? 88.57396 : 38.66976);
  }

  return value;
}

export function seriesPoints(entries: HistoryEntry[], metric: string, scale: "mmHg" | "mg/dL" | "mmol/L") {
  return [...entries]
    .reverse()
    .flatMap((entry) => {
      const item = entry.values[metric];

      if (!item) {
        return [];
      }

      return [{ time: entry.time, value: chartNumber(metric, item.value, item.unit, scale) }];
    });
}

export type PlottedChange = {
  text: string;
  tone: "down" | "up" | "flat";
};

/** Percent from the first plotted point to the last: ((last - first) / abs(first)) * 100. */
export function plottedChange(points: { value: number }[]): PlottedChange | null {
  if (points.length < 2) {
    return null;
  }

  const first = points[0].value;
  const last = points[points.length - 1].value;

  if (!Number.isFinite(first) || first === 0 || !Number.isFinite(last)) {
    return null;
  }

  const percent = ((last - first) / Math.abs(first)) * 100;

  if (!Number.isFinite(percent)) {
    return null;
  }

  const tenths = Math.round(Math.abs(percent) * 10);
  const rounded = percent < 0 ? -tenths / 10 : tenths / 10;
  const magnitude = Math.abs(rounded);
  const digits = Number.isInteger(magnitude) ? String(magnitude) : magnitude.toFixed(1);
  const text = rounded > 0 ? `+${digits}%` : rounded < 0 ? `−${digits}%` : `${digits}%`;

  return {
    text,
    tone: rounded < 0 ? "down" : rounded > 0 ? "up" : "flat",
  };
}
