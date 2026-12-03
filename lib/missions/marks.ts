export const MAX_SKIPS = 3;

const lipidTargets = new Set(["ldl", "hdl", "triglycerides", "total_cholesterol"]);

/** Day number for a 6-week LDL retest. Day 1 is the start day, so day 42 is 6 weeks. */
export function ldlRetestDay(duration: number, target: string, conditions: string[]) {
  const cholesterol = conditions.includes("cholesterol") || lipidTargets.has(target);
  if (!cholesterol) {
    return null;
  }

  const day = 42;
  if (day > duration) {
    return null;
  }

  return day;
}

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
