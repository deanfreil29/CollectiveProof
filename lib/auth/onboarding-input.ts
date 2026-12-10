const METRICS = new Set([
  "systolic",
  "diastolic",
  "ldl",
  "hdl",
  "triglycerides",
  "total_cholesterol",
  "apob",
]);

const UNITS = new Set(["mmhg", "mg_dl", "mmol_l"]);
const FOCUSES = new Set(["blood_pressure", "cholesterol", "both"]);

export type ReadingInput = {
  metric: string;
  value: number;
  unit: string;
  measured_at?: string;
};

export type OnboardingInput = {
  focus: "blood_pressure" | "cholesterol" | "both";
  unit: "mg_dl" | "mmol_l";
  confirmUnusual: boolean;
  readings: ReadingInput[];
};

export function parseOnboardingBody(input: unknown):
  | { ok: true; value: OnboardingInput }
  | { ok: false; message: string } {
  if (!input || typeof input !== "object") {
    return { ok: false, message: "Choose blood pressure, cholesterol, or both." };
  }

  const body = input as Record<string, unknown>;
  const focus = body.focus;

  if (typeof focus !== "string" || !FOCUSES.has(focus)) {
    return { ok: false, message: "Choose blood pressure, cholesterol, or both." };
  }

  const unit = body.unit === "mmol_l" ? "mmol_l" : "mg_dl";
  const confirmUnusual = body.confirmUnusual === true;

  if (!Array.isArray(body.readings)) {
    return { ok: false, message: "Readings must be a list." };
  }

  if (body.readings.length > 8) {
    return { ok: false, message: "Enter each starting number only once." };
  }

  const readings: ReadingInput[] = [];

  for (const item of body.readings) {
    if (!item || typeof item !== "object") {
      return { ok: false, message: "Enter a number for each reading." };
    }

    const reading = item as Record<string, unknown>;
    const metric = reading.metric;
    const unitValue = reading.unit;
    const rawValue = reading.value;

    if (typeof metric !== "string" || !METRICS.has(metric)) {
      return { ok: false, message: "That reading does not match what you want to lower." };
    }

    if (typeof unitValue !== "string" || !UNITS.has(unitValue)) {
      return { ok: false, message: "Choose a unit for that reading." };
    }

    const value = typeof rawValue === "number" ? rawValue : Number(rawValue);

    if (!Number.isFinite(value)) {
      return { ok: false, message: "Enter a number for each reading." };
    }

    const next: ReadingInput = { metric, value, unit: unitValue };
    const measured = reading.measured_at;

    if (typeof measured === "string" && measured.trim()) {
      if (measured.length > 40) {
        return { ok: false, message: "That date does not look right." };
      }

      next.measured_at = measured;
    }

    readings.push(next);
  }

  return {
    ok: true,
    value: {
      focus: focus as OnboardingInput["focus"],
      unit,
      confirmUnusual,
      readings,
    },
  };
}
