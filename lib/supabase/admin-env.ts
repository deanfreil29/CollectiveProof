import "server-only";

import { getCloudflareContext } from "@opennextjs/cloudflare";

import { missingPublicEnv } from "@/lib/supabase/env";

const RUNTIME_KEYS = [
  "NEXT_PUBLIC_APP_ENV",
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
] as const;

function cloudflareEnv(): Record<string, unknown> | null {
  try {
    return getCloudflareContext().env as Record<string, unknown>;
  } catch {
    return null;
  }
}

function hydrateRuntimeEnv() {
  const env = cloudflareEnv();

  if (!env) {
    return;
  }

  for (const key of RUNTIME_KEYS) {
    if (process.env[key]?.trim()) {
      continue;
    }

    const value = env[key];

    if (typeof value === "string" && value.trim()) {
      process.env[key] = value.trim();
    }
  }
}

export function missingServerEnv(): string[] {
  hydrateRuntimeEnv();

  const missing = [...missingPublicEnv()];

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
    missing.push("SUPABASE_SERVICE_ROLE_KEY");
  }

  return missing;
}
