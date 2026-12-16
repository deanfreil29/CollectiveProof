import { asCheckbox } from "@/lib/auth/validators";
import { accountRpc } from "@/lib/account/rpc";
import { jsonNoStore } from "@/lib/http/respond";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const field = typeof record.field === "string" ? record.field : "";

  if (field === "shareCommunityReadings") {
    return accountRpc("set_share_community_readings", {
      p_share: asCheckbox(record.value),
    });
  }

  if (field === "showOnLeaderboard") {
    return accountRpc("set_leaderboard_opt_out", {
      p_opt_out: !asCheckbox(record.value),
    });
  }

  if (field === "ldlRetestReminder") {
    return accountRpc("set_ldl_retest_reminder", {
      p_on: asCheckbox(record.value),
    });
  }

  return jsonNoStore({ ok: false, message: "Unknown setting." }, 400);
}
