import "server-only";

import { missingLeaderboardSql, missingMemberSettingsSql, settingsSqlMessage } from "@/lib/account/missing";
import { jsonNoStore } from "@/lib/http/respond";
import { adminSetupNotice } from "@/lib/setup/notice";
import { createClient } from "@/lib/supabase/server";

export async function accountRpc(name: string, args: Record<string, unknown>) {
  const { supabase, cacheHeaders } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonNoStore({ ok: false, message: "Sign in to continue." }, 401, cacheHeaders);
  }

  const { data, error } = await supabase.rpc(name, args);

  if (error) {
    const missing = missingMemberSettingsSql(error) || missingLeaderboardSql(error);
    return jsonNoStore(
      {
        ok: false,
        message: missing
          ? adminSetupNotice(settingsSqlMessage(error))
          : "Something went wrong. Try again.",
      },
      missing ? 503 : 500,
      cacheHeaders,
    );
  }

  const result = (data ?? {}) as { ok?: boolean; message?: string; code?: string };

  if (result.ok === false) {
    return jsonNoStore(
      { ok: false, message: result.message || "Something went wrong. Try again.", code: result.code },
      400,
      cacheHeaders,
    );
  }

  return jsonNoStore(data ?? { ok: true }, 200, cacheHeaders);
}
