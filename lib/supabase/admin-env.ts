import "server-only";

import { getCloudflareContext } from "@opennextjs/cloudflare";

import { missingPublicEnv } from "@/lib/supabase/env";

function cloudflareEnv(): Record<string, unknown> | null {
  try {
    return getCloudflareContext().env as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function readRuntimeEnv(name: string): string {
  const fromProcess = process.env[name];

  if (typeof fromProcess === "string" && fromProcess.trim()) {
    return fromProcess.trim();
  }

  const fromCf = cloudflareEnv()?.[name];

  if (typeof fromCf === "string" && fromCf.trim()) {
    process.env[name] = fromCf.trim();
    return fromCf.trim();
  }

  return "";
}

export function missingServerEnv(): string[] {
  const missing = [...missingPublicEnv()];

  if (!readRuntimeEnv("SUPABASE_SERVICE_ROLE_KEY")) {
    missing.push("SUPABASE_SERVICE_ROLE_KEY");
  }

  return missing;
}
