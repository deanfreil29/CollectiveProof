import { chartNumber } from "./history.ts";
import { latestReading, type SummaryReading } from "./summary.ts";

export const SAFETY_LIMITS = {
  systolicVeryHigh: 180,
  diastolicVeryHigh: 120,
  systolicLow: 90,
  ldlMgDl: 190,
  triglyceridesMgDl: 500,
} as const;

export const BP_VERY_HIGH =
  "Rest 5 minutes and recheck. If it's still this high, contact your doctor today. If you have chest pain, shortness of breath, weakness, numbness, or trouble seeing or speaking, call 911.";

export const BP_LOW = "If you feel dizzy or faint, contact your doctor.";

export const LDL_HIGH = "This level needs a doctor's evaluation. It can run in families.";

export const TRIGLYCERIDES_HIGH = "See your doctor soon. Very high triglycerides can inflame the pancreas.";

const CRISIS_PARAGRAPHS: [string, string][] = [
  [
    "A very high reading calls for a different response. For a nonpregnant adult, if the top number is above 180 or the bottom is above 120 and you have chest pain, shortness of breath, new weakness, trouble speaking, or vision changes, call 911 in the U.S. right away. If you feel well, repeat after at least one minute. If it is still that high, contact your clinician immediately. Stroke symptoms or possible heart attack symptoms warrant emergency help at any reading.",
    `A very high reading calls for a different response. ${BP_VERY_HIGH}`,
  ],
  [
    "A reading of 180/120 mmHg or higher should be repeated after at least one minute. A very high reading with chest pain, shortness of breath, weakness, vision change, or difficulty speaking needs emergency care.",
    BP_VERY_HIGH,
  ],
  [
    "If a reading is 180/120 mmHg or higher, wait at least one minute and check again. Seek urgent medical help for a very high reading with symptoms such as chest pain, shortness of breath, weakness, vision change, or difficulty speaking.",
    BP_VERY_HIGH,
  ],
];

function alertRow(readings: SummaryReading[], metric: string) {
  return (
    latestReading(readings, metric) ??
    readings.find((row) => row.metric === metric && Number.isFinite(Number(row.value)))
  );
}

export function readingAlerts(readings: SummaryReading[], condition: "blood_pressure" | "cholesterol") {
  const alerts: string[] = [];

  if (condition === "blood_pressure") {
    const systolic = Number(alertRow(readings, "systolic")?.value);
    const diastolic = Number(alertRow(readings, "diastolic")?.value);

    if (
      (Number.isFinite(systolic) && systolic >= SAFETY_LIMITS.systolicVeryHigh) ||
      (Number.isFinite(diastolic) && diastolic >= SAFETY_LIMITS.diastolicVeryHigh)
    ) {
      alerts.push(BP_VERY_HIGH);
    } else if (Number.isFinite(systolic) && systolic < SAFETY_LIMITS.systolicLow) {
      alerts.push(BP_LOW);
    }

    return alerts;
  }

  const ldl = alertRow(readings, "ldl");
  const triglycerides = alertRow(readings, "triglycerides");

  if (ldl) {
    const mg = chartNumber("ldl", Number(ldl.value), ldl.unit, "mg/dL");

    if (mg >= SAFETY_LIMITS.ldlMgDl) {
      alerts.push(LDL_HIGH);
    }
  }

  if (triglycerides) {
    const mg = chartNumber("triglycerides", Number(triglycerides.value), triglycerides.unit, "mg/dL");

    if (mg >= SAFETY_LIMITS.triglyceridesMgDl) {
      alerts.push(TRIGLYCERIDES_HIGH);
    }
  }

  return alerts;
}

/** Swap Learn drafts that still tell people to recheck a crisis reading after one minute. */
export function withSharedSafetyCopy(body: string) {
  return CRISIS_PARAGRAPHS.reduce((text, [from, to]) => text.split(from).join(to), body);
}
