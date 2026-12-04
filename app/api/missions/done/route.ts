import { postRpc } from "@/lib/missions/rpc";
import { UNMARK_SQL_MESSAGE } from "@/lib/missions/types";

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
    "mark_done",
    {
      p_enrollment_id: record.enrollmentId,
      p_today: record.today,
    },
    UNMARK_SQL_MESSAGE,
  );
}
