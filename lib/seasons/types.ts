export const SEASONS_SQL_FILE = "cp-app/supabase/migrations/20261127170000_seasons_s1.sql";

export const SEASONS_SQL_MESSAGE =
  "Seasons need a database update on the testing project whose id starts with mwxc and ends with kiyv. Paste the WHOLE file cp-app/supabase/migrations/20261127170000_seasons_s1.sql into the SQL editor. If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted. Safe to re-run. Re-running that file refreshes season_config. After it, paste cp-app/supabase/migrations/20261130190000_calendar_seasons.sql. Re-running the calendar file does not change season_config and does not overwrite season dates that are already saved.";

export const CALENDAR_SEASONS_SQL_FILE = "cp-app/supabase/migrations/20261130190000_calendar_seasons.sql";

export const CALENDAR_SEASONS_SQL_MESSAGE =
  "Calendar seasons need a database update on the testing project whose id starts with mwxc and ends with kiyv. Paste the WHOLE file cp-app/supabase/migrations/20261130190000_calendar_seasons.sql into the SQL editor. If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted. Re-running does not change season_config and does not overwrite season dates that are already saved. Paste 20261127170000_seasons_s1.sql first if the seasons tables are not there yet.";

export const SEASONS_FULL_SQL_FILE = "cp-app/supabase/migrations/20261204080000_seasons_full.sql";
export const LEAVE_SEASON_SQL_FILE = "cp-app/supabase/migrations/20261206163500_leave_season.sql";
export const LEAVE_SEASON_SQL_MESSAGE =
  "Leaving a season needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261206163500_leave_season.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try again. Safe to re-run.";

export const SEASON_PRIVACY_SQL_FILE = "cp-app/supabase/migrations/20261206180000_season_privacy.sql";
export const SEASON_PRIVACY_SQL_MESSAGE =
  "Keeping a season entry off the public board needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261206180000_season_privacy.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try again. Safe to re-run. Until that file is in place, checking the private box will not sign you up.";

export const SEASONS_FULL_SQL_MESSAGE =
  "Season boards, blood pressure entries, ApoB entries, and retest readings need one more SQL file on the testing project whose id starts with mwxc and ends with kiyv. Paste the WHOLE file cp-app/supabase/migrations/20261204080000_seasons_full.sql into the SQL editor and click Run with nothing highlighted. Run 20261204040000_apob_readings.sql first if it is not there yet. Safe to re-run.";

export const DRAFT_REVIEW_LABEL = "DRAFT, needs review";

export const PAYMENT_NOTE_FALLBACK =
  "A single-season entry will be a paid step later. Payment is not turned on in this testing build.";

export const BP_LATER_FALLBACK = "Opens after clinical review";

/** Each season runs this many weeks from the first day of its calendar quarter. Matches ensure_calendar_seasons. */
export const SEASON_WEEKS = 12;

export type SeasonCondition = "cholesterol" | "blood_pressure";

export type SeasonMarker = "ldl" | "apob" | "bp";

export type SeasonEntryStatus = "placed" | "no_baseline" | "no_finish" | "not_rankable" | "outlier_review";

export type SeasonMine = {
  entryId: string;
  condition: SeasonCondition;
  marker: SeasonMarker;
  bibNumber: number;
  baseline: number | null;
  baselineDiastolic: number | null;
  baselineDays: number | null;
  latest: number | null;
  latestDiastolic: number | null;
  latestDays: number | null;
  latestOn: string | null;
  official: boolean;
  linkedFinish: boolean;
  dropAbs: number | null;
  dropPct: number | null;
  tierLabel: string | null;
  status: SeasonEntryStatus;
  cohortKey: string | null;
  cohortLabel: string | null;
  rank: number | null;
  cohortRank: number | null;
  placedCount: number;
  cohortSize: number;
};

export type SeasonBoardRow = {
  rank: number;
  cohortRank: number | null;
  username: string;
  bibNumber: number;
  tierLabel: string | null;
  dropPct: number | null;
  cohortKey: string | null;
  official: boolean;
  isMe: boolean;
};

export type SeasonCohort = {
  key: string;
  label: string;
  size: number;
  shown: boolean;
};

export type SeasonAward = {
  cohortKey: string | null;
  username: string;
  bibNumber: number;
  dropPct: number;
  official: boolean;
  isMe: boolean;
};

export type SeasonConditionBoard = {
  condition: SeasonCondition;
  entrants: number;
  placed: number;
  rows: SeasonBoardRow[];
  cohorts: SeasonCohort[];
  award: SeasonAward | null;
  cohortAwards: SeasonAward[];
};

export type SeasonPointsRow = {
  username: string;
  score: number;
  isMe: boolean;
  cholesterolCohort: string | null;
  bpCohort: string | null;
};

export type SeasonBoard = {
  participant: boolean;
  canView: boolean;
  today: string;
  final: boolean;
  minDivisionSize: number;
  bpBaselineDays: number;
  bpFinishDays: number;
  bpMinDays: number;
  mine: SeasonMine[];
  boards: SeasonConditionBoard[];
  points: SeasonPointsRow[];
};

export const CONDITION_LABEL: Record<SeasonCondition, string> = {
  cholesterol: "Cholesterol",
  blood_pressure: "Blood pressure",
};

export const MARKER_LABEL: Record<SeasonMarker, string> = {
  ldl: "LDL",
  apob: "ApoB",
  bp: "Blood pressure",
};

export const MAX_PERSONAL_GOAL = 280;

export type SeasonPhase = "upcoming" | "registration" | "active" | "finishing" | "final";

export type SeasonRow = {
  id: string;
  slug: string;
  name: string;
  registrationOpens: string;
  startsOn: string;
  endsOn: string;
  ldlFinishWindowStart: string;
  ldlFinishWindowEnd: string;
  officialResultsOn: string;
};

export type SeasonEntryRow = {
  id: string;
  seasonId: string;
  condition: string;
  bibNumber: number;
  rankable: boolean;
};

export type SeasonConfig = {
  reviewLabel: string;
  baselineDays: number | null;
  ldlHighMgDl: number | null;
  tgDirectMgDl: number | null;
  ldlFactor: number | null;
  tgFactor: number | null;
  ldlPlausibleMin: number | null;
  ldlPlausibleMax: number | null;
  ldlPlausibleText: string | null;
  ldlHighText: string | null;
  tgDirectText: string | null;
  paymentText: string | null;
  bpLaterText: string | null;
  registrationClosedText: string | null;
  ageBlockText: string | null;
  minimumAge: number | null;
  bpSystolic: number | null;
  bpDiastolic: number | null;
  bpBaselineDays: number | null;
  bpFinishDays: number | null;
  bpMinDays: number | null;
  ldlTargets: SeasonTarget[];
  apobTargets: SeasonTarget[];
  bpTargets: SeasonTarget[];
};

export type SeasonTarget = {
  id: string;
  label: string;
};

export type SeasonMissionOption = {
  id: string;
  slug: string;
  name: string;
  target: string;
  conditions: string[];
};

export const PHASE_LABEL: Record<SeasonPhase, string> = {
  upcoming: "Coming up",
  registration: "Registration open",
  active: "In progress",
  finishing: "Finishing",
  final: "Final",
};

export function missingCalendarSeasonSql(error: { code?: string; message?: string } | null | undefined) {
  if (!error) {
    return false;
  }

  const message = error.message ?? "";
  const missing =
    error.code === "PGRST202" ||
    error.code === "42883" ||
    /Could not find the function/i.test(message) ||
    /does not exist/i.test(message);

  return missing && /ensure_calendar_seasons/i.test(message);
}

export function missingSeasonFullSql(error: { code?: string; message?: string } | null | undefined) {
  if (!error) {
    return false;
  }

  const message = error.message ?? "";
  const missing =
    error.code === "PGRST202" ||
    error.code === "42883" ||
    error.code === "42703" ||
    /Could not find the function/i.test(message) ||
    /does not exist/i.test(message);

  return (
    missing &&
    /season_board|assess_season_bp|register_bp_season|submit_season_finish|staff_season_reviews|staff_clear_season_outlier|due_season_notices|record_season_notice|season_notice_sends|leave_season|marker/i.test(
      message,
    )
  );
}

export function missingSeasonSql(error: { code?: string; message?: string } | null | undefined) {
  if (!error) {
    return false;
  }

  const message = error.message ?? "";

  return (
    error.code === "PGRST202" ||
    error.code === "PGRST204" ||
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    error.code === "42883" ||
    /Could not find the (table|function|column).*(season|register_cholesterol_season|assess_season_baseline|create_season)/i.test(
      message,
    ) ||
    /relation ["']public\.season/i.test(message) ||
    /function public\.(assess_season_baseline|register_cholesterol_season|create_season|season_phase_on)/i.test(
      message,
    )
  );
}
