export const TEXT_SIZE_KEY = "cp-text-size";

export const TEXT_SIZES = ["small", "medium", "large"] as const;

export type TextSize = (typeof TEXT_SIZES)[number];

export const DEFAULT_TEXT_SIZE: TextSize = "small";

export function isTextSize(value: unknown): value is TextSize {
  return value === "small" || value === "medium" || value === "large";
}

export function readTextSize(): TextSize {
  try {
    const value = window.localStorage.getItem(TEXT_SIZE_KEY);
    return isTextSize(value) ? value : DEFAULT_TEXT_SIZE;
  } catch {
    return DEFAULT_TEXT_SIZE;
  }
}

export function applyTextSize(size: TextSize) {
  document.documentElement.setAttribute("data-text-size", size);

  try {
    window.localStorage.setItem(TEXT_SIZE_KEY, size);
  } catch {
    // Private mode can block localStorage. The size still applies for this visit.
  }
}
