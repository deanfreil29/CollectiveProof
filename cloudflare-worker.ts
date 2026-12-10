// OpenNext generates `.open-next/worker.js` at build time. This wrapper adds
// the hourly reminder cron. Typecheck excludes this file.
import { default as handler } from "./.open-next/worker.js";

type WorkerEnv = {
  CRON_SECRET?: string;
  NEXT_PUBLIC_SITE_URL?: string;
};

export default {
  fetch: handler.fetch,

  async scheduled(_controller: unknown, env: WorkerEnv, ctx: { waitUntil(promise: Promise<unknown>): void }) {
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
