export type CheckInCtaKind = "complete" | "log";

export type CheckInCta = {
  kind: CheckInCtaKind;
  /** Primary daily action label (Mark Complete / Log Minutes / …). */
  label: string;
  /** Disabled / already-done label. */
  doneLabel: string;
};

/** Known logging challenges with preferred short nouns. */
const LOG_NOUN_BY_SLUG: Record<string, string> = {
  "wall-sits": "Wall Sits",
  "30-minute-daily-walk": "Walk",
  "obtain-150-minutes-exercise-per-week": "Minutes",
  "attend-a-fitness-class-once-a-week": "Class",
  "complete-a-5k": "Race",
  "complete-a-10k": "Race",
  "complete-a-half-marathon": "Race",
  "complete-a-marathon": "Race",
  "sign-up-and-finish-a-race": "Race",
  "finish-a-charity-walk-5-10-miles": "Walk",
  "lift-twice-a-week": "Session",
  "yoga-or-tai-chi": "Session",
};

/**
 * Daily challenge action CTA: binary habits use Mark Complete;
 * activity / quantity challenges use a typed Log … label.
 */
export function challengeCheckInCta(input: {
  slug?: string | null;
  name?: string | null;
  rows?: string[] | null;
}): CheckInCta {
  const slug = (input.slug ?? "").trim().toLowerCase();
  const name = (input.name ?? "").trim();
  const noun = logNounFor(slug, name, input.rows);

  if (noun) {
    return {
      kind: "log",
      label: `Log ${noun}`,
      doneLabel: "Logged",
    };
  }

  return {
    kind: "complete",
    label: "Mark Complete",
    doneLabel: "Complete",
  };
}

function logNounFor(slug: string, name: string, rows?: string[] | null): string | null {
  if (slug && LOG_NOUN_BY_SLUG[slug]) {
    return LOG_NOUN_BY_SLUG[slug];
  }

  const text = `${slug} ${name}`.toLowerCase().replace(/[_/]+/g, " ");
  const movementHint = Array.isArray(rows) && rows.some((row) => /movement/i.test(row));

  if (/wall[\s-]?sit/.test(text)) {
    return "Wall Sits";
  }

  if (/150[\s-]?minutes|minutes of .*exercise|exercise.*per[\s-]?week|log today.?s minutes/.test(text)) {
    return "Minutes";
  }

  if (/fitness[\s-]?class|attend.*class|instructor-led/.test(text)) {
    return "Class";
  }

  if (
    /\b(5k|10k|half[\s-]?marathon|marathon)\b/.test(text) ||
    (/race/.test(text) && !/charity[\s-]?walk/.test(text))
  ) {
    return "Race";
  }

  if (/charity[\s-]?walk|daily[\s-]?walk|brisk walk|\bwalk\b/.test(text)) {
    return "Walk";
  }

  if (/lift|strength training/.test(text)) {
    return "Session";
  }

  if (/yoga|tai[\s-]?chi/.test(text)) {
    return "Session";
  }

  // Movement browse row without a clearer noun — prefer a generic session log.
  if (movementHint) {
    return "Session";
  }

  return null;
}
