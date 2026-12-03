import { postRpc } from "@/lib/missions/rpc";
import { SKIP_SQL_MESSAGE } from "@/lib/missions/types";

const skipSqlMessage =
  SKIP_SQL_MESSAGE ||
  "Skipping a day needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261203040000_challenge_day_skips.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try the skip again.";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};

  if (typeof record.enrollmentId !== "string" || typeof record.today !== "string") {
    return Response.json({ ok: false, message: "That date does not look right." }, { status: 400 });
  }

  return postRpc(
    "mark_skip",
    {
      p_enrollment_id: record.enrollmentId,
      p_today: record.today,
    },
    skipSqlMessage,
  );
}
