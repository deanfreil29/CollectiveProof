import "server-only";

import { createClient } from "@supabase/supabase-js";

import { readRuntimeEnv } from "@/lib/supabase/admin-env";
import { requirePublicEnv } from "@/lib/supabase/env";

export function createAdminClient() {
  const { url } = requirePublicEnv();
  const serviceKey = readRuntimeEnv("SUPABASE_SERVICE_ROLE_KEY");

  if (!serviceKey) {
    throw new Error("Supabase is not configured");
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
