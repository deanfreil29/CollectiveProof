import { HIDDEN_SCIENCE_GRADE_SLUGS } from "../evidence/effects.ts";
import { scienceBackedChange } from "./science-change.ts";

type ScienceScore = {
  science: string;
  scienceDraft?: boolean;
  scienceOutcome: {
    ready: boolean;
    label: string | null;
    rank: number | null;
  };
};

export type ScienceLetter = "A" | "B" | "C" | "D";

/**
 * Draft evidence letters for science-backed challenges.
 * A: several trials or a meta-analysis. B: at least one solid trial body.
 * C: small, mixed, or mostly observational evidence.
 * `draft` stays true until a clinician approves that letter.
 * Community experiments are not in this map. They stay "Not yet studied".
 */
export const SCIENCE_GRADES: Record<string, { grade: ScienceLetter; draft: boolean; hideGrade?: boolean }> = {
  "30-minute-daily-walk": { grade: "A", draft: true },
  "obtain-150-minutes-exercise-per-week": { grade: "A", draft: true },
  "cut-sodium": { grade: "A", draft: true },
  "build-a-dash-plate": { grade: "A", draft: true },
  "mediterranean-diet": { grade: "A", draft: true },
  "oats-every-morning": { grade: "A", draft: true },
  // Letter A is flagged for clinician review; still draft.
  "plant-sterols-2g-a-day": { grade: "A", draft: true },
  "psyllium-10g-a-day": { grade: "A", draft: true },
  "switch-to-filtered-coffee": { grade: "A", draft: true },
  "try-the-portfolio-diet": { grade: "A", draft: true },
  "lose-5-to-10-percent": { grade: "A", draft: true },
  "quit-smoking": { grade: "A", draft: true },
  "switch-your-cooking-salt": { grade: "A", draft: true },
  "skip-trans-fat": { grade: "A", draft: true },
  "handful-of-nuts-daily": { grade: "B", draft: true },
  "olive-oil-for-butter": { grade: "B", draft: true },
  "lift-twice-a-week": { grade: "B", draft: true },
  "add-a-scoop-of-beans": { grade: "B", draft: true },
  "take-an-alcohol-break": { grade: "B", draft: true },
  "wall-sits": { grade: "B", draft: true },
  "fish-poultry-or-beans": { grade: "B", draft: true },
  "low-fat-dairy": { grade: "B", draft: true },
  "one-serving-of-soy": { grade: "B", draft: true },
  "potassium-rich-foods": { grade: "B", draft: true },
  "slow-breathing": { grade: "B", draft: true },
  "yoga-or-tai-chi": { grade: "B", draft: true },
  "avoid-sugar-sweetened-drinks": { grade: "B", draft: true },
  "attend-a-fitness-class-once-a-week": { grade: "B", draft: true, hideGrade: true },
  "complete-a-5k": { grade: "B", draft: true, hideGrade: true },
  "complete-a-10k": { grade: "B", draft: true, hideGrade: true },
  "complete-a-half-marathon": { grade: "B", draft: true, hideGrade: true },
  "complete-a-marathon": { grade: "B", draft: true, hideGrade: true },
  "sign-up-and-finish-a-race": { grade: "B", draft: true, hideGrade: true },
  "finish-a-charity-walk-5-10-miles": { grade: "B", draft: true, hideGrade: true },
  "daily-meditation": { grade: "C", draft: true },
  "check-for-sleep-apnea": { grade: "C", draft: true },
  "sleep-7-9-hours": { grade: "C", draft: true },
  "quit-vaping": { grade: "C", draft: true },
};

export function publishScienceScore<T extends ScienceScore>(slug: string, type: string, score: T): T {
  const entry = type === "community" ? undefined : SCIENCE_GRADES[slug];
  const research = type === "community" ? null : scienceBackedChange(slug);
  const scienceOutcome =
    score.scienceOutcome?.ready
      ? score.scienceOutcome
      : research
        ? { ready: true, label: research.slice(0, 80), rank: researchRank(research) }
        : score.scienceOutcome;

  if (!entry) {
    return scienceOutcome === score.scienceOutcome ? score : { ...score, scienceOutcome };
  }

  if (entry.hideGrade || HIDDEN_SCIENCE_GRADE_SLUGS.has(slug)) {
    return {
      ...score,
      science: "in_review",
      scienceDraft: true,
      scienceOutcome,
    };
  }

  return {
    ...score,
    science: entry.grade,
    scienceDraft: entry.draft,
    scienceOutcome,
  };
}

function researchRank(label: string) {
  if (/large/i.test(label)) {
    return 40;
  }

  const match = label.match(/(\d+(?:\.\d+)?)/);

  return match ? Number(match[1]) : 1;
}
