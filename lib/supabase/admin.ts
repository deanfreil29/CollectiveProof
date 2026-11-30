import "server-only";

import { createClient } from "@supabase/supabase-js";

import { requirePublicEnv } from "@/lib/supabase/env";

export function createAdminClient() {
  const { url } = requirePublicEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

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
