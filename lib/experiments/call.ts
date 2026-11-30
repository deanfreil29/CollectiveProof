import "server-only";

import { PHASE4_SQL_MESSAGE } from "@/lib/experiments/types";
import { jsonNoStore } from "@/lib/http/respond";
import { createClient } from "@/lib/supabase/server";

type RpcError = { code?: string; message?: string };

export function missingPhase4Sql(error: RpcError | null) {
  if (!error) {
    return false;
  }

  return error.code === "PGRST202" || /Could not find the function/i.test(error.message ?? "");
}

export async function memberRpc(name: string, args: Record<string, unknown>) {
  const { supabase, cacheHeaders } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonNoStore({ ok: false, message: "Sign in to continue." }, 401, cacheHeaders);
  }

  const { data, error } = await supabase.rpc(name, args);

  if (error) {
    const missing = missingPhase4Sql(error);
    return jsonNoStore(
      { ok: false, message: missing ? PHASE4_SQL_MESSAGE : "Something went wrong. Try again." },
      missing ? 503 : 500,
      cacheHeaders,
    );
  }

  if (data && typeof data === "object" && !Array.isArray(data)) {
    const result = data as { ok?: boolean; message?: string; code?: string };

    if (result.ok === false) {
      return jsonNoStore(
        { ok: false, message: result.message || "Something went wrong. Try again.", code: result.code },
        400,
        cacheHeaders,
      );
    }
  }

  return jsonNoStore(data ?? { ok: true }, 200, cacheHeaders);
}
