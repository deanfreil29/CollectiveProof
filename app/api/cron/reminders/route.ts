import { reminderCronSecret, reminderNeeds } from "@/lib/reminders/config";
import { runDueLdlRetests } from "@/lib/reminders/ldl";
import { runDueReminders } from "@/lib/reminders/run";
import { runSeasonNotices } from "@/lib/seasons/notify";
import { SEASONS_VISIBLE } from "@/lib/seasons/visible";
import { jsonNoStore } from "@/lib/http/respond";

export const dynamic = "force-dynamic";

async function handle(request: Request) {
  const secret = reminderCronSecret();
  const header = request.headers.get("authorization") || "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7) : "";

  if (!secret || bearer !== secret) {
    return jsonNoStore({ ok: false, message: "Unauthorized." }, 401);
  }

  const result = await runDueReminders();
  const ldl = await runDueLdlRetests();
  const seasons = SEASONS_VISIBLE
    ? await runSeasonNotices()
    : { ok: true, message: "Seasons are hidden.", sent: 0, failed: 0 };
  const status = result.ok ? 200 : result.configured ? 503 : 503;
  return jsonNoStore(
    {
      ok: result.ok,
      message: result.message,
      needs: result.needs.length ? result.needs : reminderNeeds(),
      sent: result.sent,
      skipped: result.skipped,
      failed: result.failed,
      ldl,
      seasons,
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
