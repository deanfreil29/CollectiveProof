import "server-only";

import { missingPublicEnv } from "@/lib/supabase/env";

export function missingServerEnv(): string[] {
  const missing = [...missingPublicEnv()];

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
    missing.push("SUPABASE_SERVICE_ROLE_KEY");
  }

  return missing;
}
