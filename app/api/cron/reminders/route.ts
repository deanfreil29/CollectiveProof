import { reminderCronSecret, reminderNeeds } from "@/lib/reminders/config";
import { runDueReminders } from "@/lib/reminders/run";
import { jsonNoStore } from "@/lib/http/respond";

export const dynamic = "force-dynamic";

async function handle(request: Request) {
  const secret = reminderCronSecret();
  const header = request.headers.get("authorization") || "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7) : "";
  const query = new URL(request.url).searchParams.get("secret") || "";

  if (!secret || (bearer !== secret && query !== secret)) {
    return jsonNoStore({ ok: false, message: "Unauthorized." }, 401);
  }

  const result = await runDueReminders();
  const status = result.ok ? 200 : result.configured ? 503 : 503;
  return jsonNoStore(
    {
      ok: result.ok,
      message: result.message,
      needs: result.needs.length ? result.needs : reminderNeeds(),
      sent: result.sent,
      skipped: result.skipped,
      failed: result.failed,
    },
    status,
  );
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}
