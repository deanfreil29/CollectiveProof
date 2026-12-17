import { chartNumber, unitLabel } from "./history.ts";

export const LIPID_PANEL_GAP_MS = 28 * 86400000;

export type SummaryReading = {
  id?: string;
  metric: string;
  value: number | string;
  unit: string;
  measured_at?: string;
  keep_private?: boolean | null;
};

export type LipidUnit = "mg_dl" | "mmol_l";

const lipidMetrics = ["ldl", "hdl", "triglycerides", "total_cholesterol", "apob"] as const;

export function formatReadingNumber(value: number) {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function measuredAt(row: SummaryReading) {
  if (!row.measured_at) {
    return null;
  }

  const time = Date.parse(row.measured_at);
  return Number.isFinite(time) ? time : null;
}

function finiteValue(row: SummaryReading) {
  const value = Number(row.value);
  return Number.isFinite(value) ? value : null;
}

/** Blood pressure only. A window needs two readings, and the values stay in mmHg. */
export function averageInWindow(
  readings: SummaryReading[],
  metric: string,
  startDays: number,
  endDays: number,
  now: number,
) {
  const values = readings.flatMap((row) => {
    if (row.metric !== metric) {
      return [];
    }

    const time = measuredAt(row);
    const value = finiteValue(row);

    if (time === null || value === null) {
      return [];
    }

    const age = (now - time) / 86400000;

    if (age < startDays || age >= endDays) {
      return [];
    }

    return [value];
  });

  if (values.length < 2) {
    return null;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function latestReading(readings: SummaryReading[], metric: string) {
  return readings
    .filter((row) => row.metric === metric && measuredAt(row) !== null && finiteValue(row) !== null)
    .sort((a, b) => (measuredAt(b) ?? 0) - (measuredAt(a) ?? 0))[0];
}

function changeText(recent: number, previous: number, label: string) {
  if (previous === 0 || !Number.isFinite(recent) || !Number.isFinite(previous)) {
    return null;
  }

  const percent = ((recent - previous) / Math.abs(previous)) * 100;
  const rounded = Math.round(percent * 10) / 10;
  const text = `${rounded > 0 ? "+" : rounded < 0 ? "−" : ""}${Math.abs(rounded).toFixed(1)}%`;
  return `${label} ${text}`;
}

function deltaText(recent: number, previous: number, label: string) {
  if (!Number.isFinite(recent) || !Number.isFinite(previous)) {
    return null;
  }

  const delta = Math.round(recent - previous);
  const amount = formatReadingNumber(Math.abs(delta));

  if (delta < 0) {
    return `${label} Down ${amount} mmHg`;
  }

  if (delta > 0) {
    return `${label} Up ${amount} mmHg`;
  }

  return `${label} no change`;
}

export type PressureSummary = {
  averaged: boolean;
  text: string | null;
  latest: string | null;
  average: string | null;
  weeklyChange: string | null;
  weeklyDelta: string | null;
};

function pairText(systolic: number | null, diastolic: number | null) {
  if (systolic === null || diastolic === null) {
    return null;
  }

  return `${Math.round(systolic)}/${Math.round(diastolic)}`;
}

function mean(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/** Latest complete systolic/diastolic pairs, newest first. */
export function lastPressurePairs(readings: SummaryReading[], count = 7) {
  const stamps = new Map<string, { systolic?: number; diastolic?: number; at: number }>();

  for (const row of readings) {
    if (row.metric !== "systolic" && row.metric !== "diastolic") {
      continue;
    }

    const value = finiteValue(row);
    const at = measuredAt(row);

    if (value === null || at === null) {
      continue;
    }

    const key = row.measured_at ?? String(at);
    const current = stamps.get(key) ?? { at };

    if (row.metric === "systolic") {
      current.systolic = value;
    } else {
      current.diastolic = value;
    }

    stamps.set(key, current);
  }

  return [...stamps.values()]
    .flatMap((row) =>
      row.systolic !== undefined && row.diastolic !== undefined
        ? [{ systolic: row.systolic, diastolic: row.diastolic, at: row.at }]
        : [],
    )
    .sort((a, b) => b.at - a.at)
    .slice(0, count);
}

export function pressureSummary(readings: SummaryReading[], now: number): PressureSummary {
  const recentSystolic = averageInWindow(readings, "systolic", 0, 7, now);
  const recentDiastolic = averageInWindow(readings, "diastolic", 0, 7, now);
  const pastSystolic = averageInWindow(readings, "systolic", 7, 14, now);
  const pastDiastolic = averageInWindow(readings, "diastolic", 7, 14, now);
  const averaged = recentSystolic !== null && recentDiastolic !== null;
  const latestSystolic = latestReading(readings, "systolic");
  const latestDiastolic = latestReading(readings, "diastolic");
  const pairs = lastPressurePairs(readings, 7);
  const latestPair = pairs[0];
  const latest =
    latestPair !== undefined
      ? pairText(latestPair.systolic, latestPair.diastolic)
      : pairText(
          latestSystolic ? Number(latestSystolic.value) : null,
          latestDiastolic ? Number(latestDiastolic.value) : null,
        );
  const windowAverage = averaged ? pairText(recentSystolic, recentDiastolic) : null;
  const availableAverage =
    pairs.length > 0 ? pairText(mean(pairs.map((row) => row.systolic)), mean(pairs.map((row) => row.diastolic))) : null;
  const average = windowAverage ?? availableAverage;
  const text = windowAverage ?? latest;
  const changes = [
    recentSystolic !== null && pastSystolic !== null ? changeText(recentSystolic, pastSystolic, "Systolic") : null,
    recentDiastolic !== null && pastDiastolic !== null ? changeText(recentDiastolic, pastDiastolic, "Diastolic") : null,
  ].filter((line): line is string => line !== null);
  const deltas = [
    recentSystolic !== null && pastSystolic !== null ? deltaText(recentSystolic, pastSystolic, "Systolic") : null,
    recentDiastolic !== null && pastDiastolic !== null ? deltaText(recentDiastolic, pastDiastolic, "Diastolic") : null,
  ].filter((line): line is string => line !== null);

  return {
    averaged,
    text,
    latest,
    average,
    weeklyChange: changes.length > 0 ? changes.join(" · ") : null,
    weeklyDelta: deltas.length > 0 ? deltas.join(" · ") : null,
  };
}

export type LipidRowView = {
  metric: string;
  value: string;
  unit: string;
};

export type CholesterolSummary = {
  rows: LipidRowView[];
  change: string | null;
};

function preferenceScale(unit: LipidUnit): "mg/dL" | "mmol/L" {
  return unit === "mmol_l" ? "mmol/L" : "mg/dL";
}

export function displayLipid(metric: string, value: number, unit: string, preference: LipidUnit) {
  return chartNumber(metric, value, unit, preferenceScale(preference));
}

/** Latest lab per metric, in the member's unit. A change needs two LDL panels at least 28 days apart. */
export function cholesterolSummary(readings: SummaryReading[], preference: LipidUnit): CholesterolSummary {
  const rows = lipidMetrics.flatMap((metric) => {
    const latest = latestReading(readings, metric);
    const value = latest ? finiteValue(latest) : null;

    if (!latest || value === null) {
      return [];
    }

    return [
      {
        metric,
        value: formatReadingNumber(displayLipid(metric, value, latest.unit, preference)),
        unit: unitLabel(metric === "apob" ? "mg_dl" : preference),
      },
    ];
  });
  const latest = latestReading(readings, "ldl");
  const latestTime = latest ? measuredAt(latest) : null;
  const prior =
    latest && latestTime !== null
      ? readings
          .filter((row) => {
            if (row.metric !== "ldl") {
              return false;
            }

            const time = measuredAt(row);
            const value = finiteValue(row);
            return time !== null && value !== null && latestTime - time >= LIPID_PANEL_GAP_MS;
          })
          .sort((a, b) => (measuredAt(b) ?? 0) - (measuredAt(a) ?? 0))[0]
      : undefined;
  let change: string | null = null;

  if (latest && prior) {
    const recentMg = chartNumber("ldl", Number(latest.value), latest.unit, "mg/dL");
    const priorMg = chartNumber("ldl", Number(prior.value), prior.unit, "mg/dL");
    change = changeText(recentMg, priorMg, "LDL");
  }

  return { rows, change };
}
