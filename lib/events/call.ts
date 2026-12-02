import "server-only";

import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";
import { jsonNoStore } from "@/lib/http/respond";
import { createClient } from "@/lib/supabase/server";

export async function eventRpc(name: string, args: Record<string, unknown>) {
  const { supabase, cacheHeaders } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonNoStore({ ok: false, message: "Sign in to continue." }, 401, cacheHeaders);
  }

  const { data, error } = await supabase.rpc(name, args);

  if (error) {
    const missing = error.code === "PGRST202" || /Could not find the function/i.test(error.message ?? "");
    return jsonNoStore(
      { ok: false, message: missing ? MEMBER_UNAVAILABLE : "Something went wrong. Try again." },
      missing ? 503 : 500,
      cacheHeaders,
    );
  }

  if (data && typeof data === "object" && !Array.isArray(data)) {
    const result = data as { ok?: boolean; message?: string };

    if (result.ok === false) {
      return jsonNoStore({ ok: false, message: result.message || "Something went wrong. Try again." }, 400, cacheHeaders);
    }
  }

  return jsonNoStore(data ?? { ok: true }, 200, cacheHeaders);
}
