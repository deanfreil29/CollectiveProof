export const MAX_SKIPS = 3;

export function skipsLeft(used: number) {
  return Math.max(0, MAX_SKIPS - Math.max(0, used));
}

export function skipStatusCopy(used: number, skippedToday: boolean) {
  const left = skipsLeft(used);

  if (skippedToday) {
    if (left === 0) {
      return "Skipped today. No skips left.";
    }

    if (left === 1) {
      return "Skipped today. 1 skip left.";
    }

    return `Skipped today. ${left} skips left.`;
  }

  if (left === 0) {
    return "No skips left.";
  }

  return "";
}
