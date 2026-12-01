export const SEASONS_SQL_FILE = "cp-app/supabase/migrations/20261127170000_seasons_s1.sql";

export const SEASONS_SQL_MESSAGE =
  "Seasons need a database update on the testing project whose id starts with mwxc and ends with kiyv. Paste the WHOLE file cp-app/supabase/migrations/20261127170000_seasons_s1.sql into the SQL editor. If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted. Safe to re-run. Re-running that file refreshes season_config. After it, paste cp-app/supabase/migrations/20261130190000_calendar_seasons.sql. Re-running the calendar file does not change season_config and does not overwrite season dates that are already saved.";

export const CALENDAR_SEASONS_SQL_FILE = "cp-app/supabase/migrations/20261130190000_calendar_seasons.sql";

export const CALENDAR_SEASONS_SQL_MESSAGE =
  "Calendar seasons need a database update on the testing project whose id starts with mwxc and ends with kiyv. Paste the WHOLE file cp-app/supabase/migrations/20261130190000_calendar_seasons.sql into the SQL editor. If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted. Re-running does not change season_config and does not overwrite season dates that are already saved. Paste 20261127170000_seasons_s1.sql first if the seasons tables are not there yet.";

export const DRAFT_REVIEW_LABEL = "DRAFT, needs review";

export const PAYMENT_NOTE_FALLBACK =
  "A single-season entry will be a paid step later. Payment is not turned on in this testing build.";

export const BP_LATER_FALLBACK = "Coming after clinical review";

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
};

export type SeasonMissionOption = {
  id: string;
  name: string;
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
