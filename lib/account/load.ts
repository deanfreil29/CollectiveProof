import "server-only";

import type { MemberSettings } from "@/lib/account/types";
import { createClient } from "@/lib/supabase/server";

const FULL =
  "username, leaderboard_opt_out, share_community_readings, ldl_retest_reminder";
const CORE = "username, leaderboard_opt_out";

export async function loadMemberSettings(
  memberId: string,
): Promise<{ settings: MemberSettings | null; needsLeaderboardSql: boolean }> {
  const { supabase } = await createClient();
  const full = await supabase.from("profiles").select(FULL).eq("id", memberId).maybeSingle();

  if (!full.error && full.data) {
    return {
      settings: asSettings(full.data as Record<string, unknown>),
      needsLeaderboardSql: false,
    };
  }

  const core = await supabase.from("profiles").select(CORE).eq("id", memberId).maybeSingle();

  if (core.error || !core.data || typeof core.data.username !== "string") {
    return { settings: null, needsLeaderboardSql: true };
  }

  return {
    settings: asSettings(core.data as Record<string, unknown>),
    needsLeaderboardSql: typeof core.data.leaderboard_opt_out !== "boolean",
  };
}

function asSettings(row: Record<string, unknown>): MemberSettings {
  return {
    username: typeof row.username === "string" ? row.username : "",
    shareCommunityReadings: row.share_community_readings !== false,
    showOnLeaderboard: row.leaderboard_opt_out !== true,
    ldlRetestReminder: row.ldl_retest_reminder !== false,
  };
}
