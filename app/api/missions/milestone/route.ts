import { postRpc } from "@/lib/missions/rpc";
import { MILESTONE_SQL_MESSAGE } from "@/lib/missions/types";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};

  if (typeof record.enrollmentId !== "string") {
    return Response.json({ ok: false, message: "That challenge is not yours." }, { status: 400 });
  }

  if (typeof record.milestoneKey !== "string" || !record.milestoneKey.trim()) {
    return Response.json({ ok: false, message: "Pick a milestone to mark." }, { status: 400 });
  }

  return postRpc(
    "complete_enrollment_milestone",
    {
      p_enrollment_id: record.enrollmentId,
      p_milestone_key: record.milestoneKey.trim(),
    },
    MILESTONE_SQL_MESSAGE,
  );
}
