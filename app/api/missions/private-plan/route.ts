import { postRpc } from "@/lib/missions/rpc";
import { PRIVATE_PLAN_SQL_MESSAGE } from "@/lib/missions/types";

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

  if (typeof record.plan !== "string") {
    return Response.json({ ok: false, message: "Write a short plan, or clear it." }, { status: 400 });
  }

  return postRpc(
    "save_private_plan",
    {
      p_enrollment_id: record.enrollmentId,
      p_plan: record.plan,
    },
    PRIVATE_PLAN_SQL_MESSAGE,
  );
}
