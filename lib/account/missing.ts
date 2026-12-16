import { MEMBER_SETTINGS_SQL_MESSAGE } from "@/lib/account/types";
import { LEADERBOARD_PRIVACY_SQL_MESSAGE } from "@/lib/reviews/types";

type RpcError = { code?: string; message?: string };

export function missingLeaderboardSql(error: RpcError | null) {
  if (!error) {
    return false;
  }

  return (
    error.code === "PGRST202" ||
    /set_leaderboard_opt_out|leaderboard_opt_out|Could not find the function/i.test(error.message ?? "")
  );
}

export function missingMemberSettingsSql(error: RpcError | null) {
  if (!error) {
    return false;
  }

  return /set_share_community_readings|share_community_readings|set_ldl_retest_reminder|ldl_retest_reminder|change_username|due_ldl_retests|ldl_retest_reminded_on/i.test(
    error.message ?? "",
  );
}

export function settingsSqlMessage(error: RpcError | null) {
  if (missingMemberSettingsSql(error)) {
    return MEMBER_SETTINGS_SQL_MESSAGE;
  }

  return LEADERBOARD_PRIVACY_SQL_MESSAGE;
}
