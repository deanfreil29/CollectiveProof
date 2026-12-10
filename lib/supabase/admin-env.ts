import "server-only";

import { getCloudflareContext } from "@opennextjs/cloudflare";

import { missingPublicEnv } from "@/lib/supabase/env";

type RuntimeGlobal = typeof globalThis & { __CP_RUNTIME_ENV?: Record<string, string> };

function cloudflareEnv(): Record<string, unknown> | null {
  try {
    return getCloudflareContext().env as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function readRuntimeEnv(name: string): string {
  const remembered = (globalThis as RuntimeGlobal).__CP_RUNTIME_ENV?.[name]?.trim();

  if (remembered) {
    return remembered;
  }

  const fromProcess = process.env[name];

  if (typeof fromProcess === "string" && fromProcess.trim()) {
    return fromProcess.trim();
  }

  const fromCf = cloudflareEnv()?.[name];

  if (typeof fromCf === "string" && fromCf.trim()) {
    const value = fromCf.trim();
    const runtime = (globalThis as RuntimeGlobal).__CP_RUNTIME_ENV ?? {};
    runtime[name] = value;
    (globalThis as RuntimeGlobal).__CP_RUNTIME_ENV = runtime;
    process.env[name] = value;
    return value;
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

export function missingEnvMessage(missing: string[]): string {
  const live =
    readRuntimeEnv("NEXT_PUBLIC_APP_ENV") === "live" ||
    readRuntimeEnv("NEXT_PUBLIC_SITE_URL") === "https://collectiveproof.com";

  if (live) {
    return `The live Worker is missing ${missing.join(", ")}.`;
  }

  return `Add ${missing.join(", ")} to .env.local in the cp-app folder, then restart the app.`;
}
