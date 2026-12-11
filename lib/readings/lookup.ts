import { chartNumber, historyEntries, type HistoryReading } from "./history.ts";
import { latestReading, type SummaryReading } from "./summary.ts";

export type LastLdlLookup = {
  value: number;
  measuredAt: string;
};

export type LastBpLookup = {
  systolic: number;
  diastolic: number;
  measuredAt: string;
};

export type LastLipidLookup = {
  value: number;
  measuredAt: string;
};

export function lastLdlFromReadings(readings: SummaryReading[]): LastLdlLookup | null {
  const latest = latestReading(readings, "ldl");
  const measuredAt = latest?.measured_at;
  const raw = latest ? Number(latest.value) : NaN;

  if (!latest || !measuredAt || !Number.isFinite(raw)) {
    return null;
  }

  const mg = chartNumber("ldl", raw, latest.unit, "mg/dL");

  if (!Number.isFinite(mg)) {
    return null;
  }

  return { value: Math.round(mg), measuredAt };
}

export function lastLipidFromReadings(
  readings: SummaryReading[],
  metric: "hdl" | "triglycerides" | "apob",
): LastLipidLookup | null {
  const latest = latestReading(readings, metric);
  const measuredAt = latest?.measured_at;
  const raw = latest ? Number(latest.value) : NaN;

  if (!latest || !measuredAt || !Number.isFinite(raw)) {
    return null;
  }

  if (metric === "apob") {
    if (latest.unit !== "mg_dl") {
      return null;
    }

    return { value: Math.round(raw), measuredAt };
  }

  const mg = chartNumber(metric, raw, latest.unit, "mg/dL");

  if (!Number.isFinite(mg)) {
    return null;
  }

  return { value: Math.round(mg), measuredAt };
}

export function lastBpFromReadings(readings: SummaryReading[]): LastBpLookup | null {
  const entry = historyEntries(readings as HistoryReading[], "blood_pressure").find(
    (item) => item.values.systolic && item.values.diastolic,
  );
  const systolic = entry?.values.systolic?.value;
  const diastolic = entry?.values.diastolic?.value;

  if (!entry || systolic == null || diastolic == null) {
    return null;
  }

  return {
    systolic: Math.round(systolic),
    diastolic: Math.round(diastolic),
    measuredAt: entry.measuredAt,
  };
}

export function lookupDate(iso: string) {
  const day = iso.slice(0, 10);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    return null;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`));
}
