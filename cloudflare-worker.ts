// OpenNext generates `.open-next/worker.js` at build time. This wrapper adds
// the hourly reminder cron. Typecheck excludes this file.
import { default as handler } from "./.open-next/worker.js";

type WorkerEnv = Record<string, unknown> & {
  CRON_SECRET?: string;
  NEXT_PUBLIC_SITE_URL?: string;
};

function applyEnv(env: unknown) {
  if (!env || typeof env !== "object") {
    return;
  }

  for (const [key, value] of Object.entries(env as Record<string, unknown>)) {
    if (typeof value === "string") {
      process.env[key] = value;
    }
  }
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

    const origin = (env.NEXT_PUBLIC_SITE_URL || "https://collectiveproof.com").replace(/\/$/, "");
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
