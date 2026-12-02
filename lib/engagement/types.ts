export const ENGAGEMENT_SQL_FILE = "cp-app/supabase/migrations/20261202120000_engagement_belonging.sql";

export const ENGAGEMENT_SQL_MESSAGE =
  "Belonging counts and Proof Board wins need one SQL file on the testing project (id starts with mwxc and ends with kiyv). Paste the whole file cp-app/supabase/migrations/20261202120000_engagement_belonging.sql into the SQL editor, click Run with nothing highlighted, then refresh.";

export type ProofWin = {
  missionSlug: string;
  missionName: string;
  target: string;
  absolute: number;
  diastolicAbsolute: number | null;
  percent: number | null;
  endedAt: string;
};

export type SeasonCohort = {
  seasonId: string;
  slug: string;
  enrolled: number;
};
