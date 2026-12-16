export const MEMBER_SETTINGS_SQL_FILE =
  "cp-app/supabase/migrations/20261215200000_member_settings.sql";

export const MEMBER_SETTINGS_SQL_MESSAGE =
  "Settings for community readings, LDL retest email, and username change need one SQL file. Paste the whole file cp-app/supabase/migrations/20261215200000_member_settings.sql into the testing project (id starts with mwxc and ends with kiyv). If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted, then refresh. Safe to re-run.";

export type MemberSettings = {
  username: string;
  shareCommunityReadings: boolean;
  showOnLeaderboard: boolean;
  ldlRetestReminder: boolean;
};
