import { asCheckbox } from "@/lib/auth/validators";
import { jsonNoStore } from "@/lib/http/respond";
import { LEADERBOARD_PRIVACY_SQL_MESSAGE } from "@/lib/reviews/types";
import { adminSetupNotice } from "@/lib/setup/notice";
import { createClient } from "@/lib/supabase/server";

function missingLeaderboardSql(error: { code?: string; message?: string } | null) {
  if (!error) {
    return false;
  }

  return (
    error.code === "PGRST202" ||
    /set_leaderboard_opt_out|leaderboard_opt_out|Could not find the function/i.test(error.message ?? "")
  );
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const optOut = asCheckbox(record.leaderboardOptOut);
  const { supabase, cacheHeaders } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonNoStore({ ok: false, message: "Sign in to continue." }, 401, cacheHeaders);
  }

  const { data, error } = await supabase.rpc("set_leaderboard_opt_out", { p_opt_out: optOut });

  if (error) {
    const missing = missingLeaderboardSql(error);
    return jsonNoStore(
      {
        ok: false,
        message: missing ? adminSetupNotice(LEADERBOARD_PRIVACY_SQL_MESSAGE) : "Something went wrong. Try again.",
      },
      missing ? 503 : 500,
      cacheHeaders,
    );
  }

  const result = (data ?? {}) as { ok?: boolean; message?: string; leaderboardOptOut?: boolean };

  if (!result.ok) {
    return jsonNoStore(
      { ok: false, message: result.message || "Something went wrong. Try again." },
      400,
      cacheHeaders,
    );
  }

  return jsonNoStore(
    { ok: true, leaderboardOptOut: result.leaderboardOptOut === true },
    200,
    cacheHeaders,
  );
}
