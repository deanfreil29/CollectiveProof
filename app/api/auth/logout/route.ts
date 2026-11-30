import { jsonNoStore } from "@/lib/http/respond";
import { missingServerEnv } from "@/lib/supabase/admin-env";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  const missing = missingServerEnv();

  if (missing.length > 0) {
    return jsonNoStore({ ok: true }, 200);
  }

  const { supabase, cacheHeaders } = await createClient();
  await supabase.auth.signOut();
  return jsonNoStore({ ok: true }, 200, cacheHeaders);
}
