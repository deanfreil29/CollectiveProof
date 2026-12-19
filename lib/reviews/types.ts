import type { MemberOutcome } from "@/lib/reviews/outcome";

export type ReviewKind = "mission" | "item";

export type ScoreStats = {
  ready: boolean;
  count: number;
  medianPercent?: number;
  medianAbsolute?: number;
  lowPercent?: number;
  highPercent?: number;
  lowAbsolute?: number;
  highAbsolute?: number;
  diastolicAbsolute?: number;
};

export type ScienceOutcome = {
  ready: boolean;
  label: string | null;
  rank: number | null;
};

export type MedStartStats = {
  ready: boolean;
  answered: number;
  started: number;
  percent?: number;
};

export type Scorecard = {
  science: string;
  scienceDraft?: boolean;
  scienceOutcome: ScienceOutcome;
  stars: number | null;
  starCount: number;
  lowerIsBetter: boolean;
  clean: ScoreStats;
  combo: ScoreStats;
  bpMed: MedStartStats;
  cholesterolMed: MedStartStats;
};

export type ReviewListItem = {
  kind: ReviewKind;
  id: string;
  slug: string;
  name: string;
  category: string;
  type: string;
  conditions: string[];
  target: string;
  drugClass: string | null;
  score: Scorecard;
  href?: string;
};

export type LeaderRow = {
  rank: number;
  username: string;
  score: number;
  completion: number;
  challenges: number;
  extraDays: number;
  completed: number;
  bp: "none" | "140" | "130";
  ldl: "none" | "100" | "70" | "55";
  tg150: boolean;
  apob100: boolean;
  apob80: boolean;
  apob65: boolean;
};

export type ProofStanding = {
  rank: number | null;
  total: number;
  score: number;
  completed: number;
  bp140: boolean;
  bp130: boolean;
  bp120: boolean;
  tg150: boolean;
  ldl100: boolean;
  ldl70: boolean;
  ldl55: boolean;
  apob100: boolean;
  apob80: boolean;
  apob65: boolean;
  leaderboardOptOut: boolean;
};

export type PublicReview = {
  id: string;
  username: string;
  stars: number;
  text: string | null;
  verified: boolean;
  helpful: number;
  mine: boolean;
  voted: boolean;
  createdAt: string;
};

export type ReviewPageData = {
  item: ReviewListItem;
  effectsReady: boolean;
  effects: { name: string; percent: number }[];
  stoppedPercent: number | null;
  cost: string | null;
  reviews: PublicReview[];
  mine: { stars: number; verified: boolean; outcome: MemberOutcome | null } | null;
};

export const REVIEW_SQL_FILE = "cp-app/supabase/migrations/20261124220000_phase3_reviews.sql";

export const REVIEW_SQL_MESSAGE =
  "Reviews are not loaded yet on the testing project (id starts with mwxc and ends with kiyv). Paste the whole file cp-app/supabase/migrations/20261124220000_phase3_reviews.sql into that project's SQL editor, click Run with nothing highlighted, then refresh.";

export const PROOF_SQL_FILE = "cp-app/supabase/migrations/20261127140000_proof_board.sql";

export const PROOF_SQL_MESSAGE =
  "The leader board needs one SQL file. Paste the whole file cp-app/supabase/migrations/20261127140000_proof_board.sql into the testing project (id starts with mwxc and ends with kiyv). If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Then click Run with nothing highlighted, and refresh.";

export const MY_STANDING_SQL_FILE = "cp-app/supabase/migrations/20261127150000_my_standing.sql";

export const MY_STANDING_SQL_MESSAGE =
  "Your ranking needs one SQL file. Paste the whole file cp-app/supabase/migrations/20261127150000_my_standing.sql into the testing project (id starts with mwxc and ends with kiyv). If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Then click Run with nothing highlighted, and refresh.";

export const DIRECT_MISSION_REVIEW_SQL_MESSAGE =
  "Past-experience challenge reviews need one database update. Paste the whole file cp-app/supabase/migrations/20261126010000_direct_mission_reviews.sql into the testing project's SQL editor, click Run with nothing highlighted, then refresh.";

export const RATINGS_ONE_TARGET_SQL_FILE =
  "cp-app/supabase/migrations/20261216220000_ratings_one_target_mission.sql";

export const RATINGS_ONE_TARGET_SQL_MESSAGE =
  "Challenge reviews on Proof Board need one SQL file. Paste the whole file cp-app/supabase/migrations/20261216220000_ratings_one_target_mission.sql into the testing project (id starts with mwxc and ends with kiyv). If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted, then submit the review again. Safe to re-run.";

export const REVIEW_FINISH_SQL_FILE =
  "cp-app/supabase/migrations/20261217230000_review_requires_finish.sql";

export const REVIEW_FINISH_SQL_MESSAGE =
  "Proof Board reviews now need a finished or left challenge. Paste the whole file cp-app/supabase/migrations/20261217230000_review_requires_finish.sql into the testing project (id starts with mwxc and ends with kiyv). If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted, then try again. Safe to re-run.";

export const REVIEW_MED_SQL_FILE = "cp-app/supabase/migrations/20261211220000_paired_medication.sql";

export const REVIEW_MED_SQL_MESSAGE =
  "Pairing blood pressure and cholesterol medicine answers needs one SQL file. Paste the whole file cp-app/supabase/migrations/20261211220000_paired_medication.sql into the testing project (id starts with mwxc and ends with kiyv). If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted, then try again. Safe to re-run.";

export const REVIEW_SHARE_SQL_FILE = "cp-app/supabase/migrations/20261211120000_review_share_numbers.sql";

export const REVIEW_SHARE_SQL_MESSAGE =
  "Sharing blood pressure or cholesterol numbers on a review needs one SQL file. Paste the whole file cp-app/supabase/migrations/20261211120000_review_share_numbers.sql into the testing project (id starts with mwxc and ends with kiyv). If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted, then refresh. Safe to re-run.";

export const PUBLIC_BROWSE_SQL_FILE = "cp-app/supabase/migrations/20261210140000_public_browse.sql";

export const PUBLIC_BROWSE_SQL_MESSAGE =
  "Logged-out Proof Board scores and the Seasons list need one SQL file. Paste the whole file cp-app/supabase/migrations/20261210140000_public_browse.sql into the testing project (id starts with mwxc and ends with kiyv). If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted, then refresh. Safe to re-run.";

export const GUEST_PAGES_SQL_FILE = "cp-app/supabase/migrations/20261210170000_guest_pages.sql";

export const GUEST_PAGES_SQL_MESSAGE =
  "Logged-out challenge pages and Proof Board cards need one SQL file. Paste the whole file cp-app/supabase/migrations/20261210170000_guest_pages.sql into the testing project (id starts with mwxc and ends with kiyv). If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted, then refresh. Safe to re-run. Guests can then open every live challenge and Proof Board card. They still cannot start a challenge or rate.";

export const LEADERBOARD_PRIVACY_SQL_FILE =
  "cp-app/supabase/migrations/20261210210000_leaderboard_privacy.sql";

export const LEADERBOARD_PRIVACY_SQL_MESSAGE =
  "Leaderboard opt-out needs one SQL file. Paste the whole file cp-app/supabase/migrations/20261210210000_leaderboard_privacy.sql into the testing project (id starts with mwxc and ends with kiyv). If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted, then refresh. Safe to re-run. Members who opt out stay off the named Proof Board. Shared readings still count in community outcome totals.";

export const SHARED_RANK_SQL_FILE = "cp-app/supabase/migrations/20261219010000_shared_reading_rank.sql";

export const SHARED_RANK_SQL_MESSAGE =
  "Shared readings on the leaderboard need one SQL file. Paste the whole file cp-app/supabase/migrations/20261219010000_shared_reading_rank.sql into the testing project (id starts with mwxc and ends with kiyv). If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted, then refresh. Safe to re-run. A shared reading day now counts toward ranking even when it does not meet a blood pressure or cholesterol point threshold.";

export function reviewHref(item: { kind: ReviewKind; slug: string; href?: string }) {
  return item.href ?? `/reviews/${item.kind}/${item.slug}`;
}

export function categoryLabel(category: string, type: string) {
  if (type === "community") {
    return "Community";
  }

  if (category === "diet") {
    return "Diet";
  }

  if (category === "supplement") {
    return "Supplement";
  }

  if (category === "med") {
    return "Medications";
  }

  if (category === "procedure") {
    return "Procedure";
  }

  return "Lifestyle";
}
