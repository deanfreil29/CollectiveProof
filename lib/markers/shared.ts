/** Shared lipid-marker helpers. Pages only format. */

export const GUIDELINE_URL = "https://doi.org/10.1161/CIR.0000000000001423";
export const GUIDELINE_FULL = "2026 ACC/AHA Guideline on the Management of Dyslipidemia";
export const GUIDELINE_SHORT = "2026 ACC/AHA guideline";
export const MARKER_UPDATED = "Dec 10, 2026";
export const MARKER_UPDATED_ISO = "2026-12-10";
export const MEMBERS_NEEDED = 10;
export const CHOLESTEROL_MG_PER_MMOL = 38.67;
export const TG_MG_PER_MMOL = 88.57;
export const LPA_NMOL_PER_MG = 2.5;

export function rangeText(a: number, b: number) {
  const first = Math.round(a);
  const second = Math.round(b);
  const low = Math.min(first, second);
  const high = Math.max(first, second);

  if (low === high) {
    return String(low);
  }

  return `${low}–${high}`;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function scalePosition(value: number, min: number, max: number) {
  return (clamp(value, min, max) - min) / (max - min);
}

export function mmolCholesterol(mg: number) {
  return (mg / CHOLESTEROL_MG_PER_MMOL).toFixed(2);
}

export function mmolTriglycerides(mg: number) {
  return (mg / TG_MG_PER_MMOL).toFixed(2);
}

export function displayedPercentile(value: number, points: readonly { value: number; percent: number }[]) {
  return Math.min(99, Math.round(rawPercentile(value, points) / 5) * 5);
}

export function rawPercentile(value: number, points: readonly { value: number; percent: number }[]) {
  if (value <= points[0].value) {
    return points[0].percent;
  }

  for (let index = 1; index < points.length; index += 1) {
    const right = points[index];
    const left = points[index - 1];

    if (value <= right.value) {
      const t = (value - left.value) / (right.value - left.value);
      return left.percent + t * (right.percent - left.percent);
    }
  }

  return points[points.length - 1].percent;
}

export function isWholeInRange(value: number, min: number, max: number) {
  return Number.isInteger(value) && value >= min && value <= max;
}
