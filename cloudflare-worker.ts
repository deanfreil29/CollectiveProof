// OpenNext generates `.open-next/worker.js` at build time. This wrapper adds
// the hourly reminder cron. Typecheck excludes this file.
import { default as handler } from "./.open-next/worker.js";

type WorkerEnv = Record<string, unknown> & {
  CRON_SECRET?: string;
  NEXT_PUBLIC_SITE_URL?: string;
};

const RUNTIME_KEYS = [
  "ADMIN_NOTIFY_EMAIL",
  "ANTHROPIC_API_KEY",
  "ANTHROPIC_MODEL",
  "CF_WEB_ANALYTICS_TOKEN",
  "CRON_SECRET",
  "NEXT_PUBLIC_APP_ENV",
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "NEXT_PUBLIC_SUPABASE_URL",
  "REMINDER_FROM_EMAIL",
  "RESEND_API_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
] as const;

function applyEnv(env: WorkerEnv) {
  const copied: Record<string, string> = {
    ...((globalThis as { __CP_RUNTIME_ENV?: Record<string, string> }).__CP_RUNTIME_ENV ?? {}),
  };

  // Worker bindings are not enumerable. Object.entries(env) is empty, so copy by name.
  for (const key of RUNTIME_KEYS) {
    const value = Reflect.get(env, key);
    if (typeof value === "string" && value.trim()) {
      copied[key] = value.trim();
      process.env[key] = value.trim();
    }
  }

  (globalThis as { __CP_RUNTIME_ENV?: Record<string, string> }).__CP_RUNTIME_ENV = copied;
}

export default {
  async fetch(request: Request, env: WorkerEnv, ctx: unknown) {
    applyEnv(env);
    return handler.fetch(request, env, ctx);
  },

  async scheduled(_controller: unknown, env: WorkerEnv, ctx: { waitUntil(promise: Promise<unknown>): void }) {
    applyEnv(env);
    const secret = env.CRON_SECRET?.trim();
    if (!secret) {
      return;
    }

    const origin = (env.NEXT_PUBLIC_SITE_URL || "https://collectiveproof.com").trim().replace(/\/$/, "");
    await handler.fetch(
      new Request(`${origin}/api/cron/reminders`, {
        method: "POST",
        headers: { authorization: `Bearer ${secret}` },
      }),
      env,
      ctx,
    );
  },
};

export { BucketCachePurge, DOQueueHandler, DOShardedTagCache } from "./.open-next/worker.js";
