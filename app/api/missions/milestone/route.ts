import { postRpc } from "@/lib/missions/rpc";
import { MILESTONE_LOG_SQL_MESSAGE, MILESTONE_SQL_MESSAGE } from "@/lib/missions/types";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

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

  if (record.undo === true) {
    const keys = milestoneKeys(record);

    if (keys.length === 0) {
      return Response.json({ ok: false, message: "Pick a milestone to undo." }, { status: 400 });
    }

    return postRpc(
      "clear_enrollment_milestone",
      {
        p_enrollment_id: record.enrollmentId,
        p_milestone_keys: keys,
      },
      MILESTONE_LOG_SQL_MESSAGE,
    );
  }

  if (typeof record.milestoneKey !== "string" || !record.milestoneKey.trim()) {
    return Response.json({ ok: false, message: "Pick a milestone to mark." }, { status: 400 });
  }

  const on = typeof record.on === "string" ? record.on.trim() : "";

  if (on && !datePattern.test(on)) {
    return Response.json({ ok: false, message: "Pick a date that is not in the future." }, { status: 400 });
  }

  return postRpc(
    "complete_enrollment_milestone",
    on
      ? {
          p_enrollment_id: record.enrollmentId,
          p_milestone_key: record.milestoneKey.trim(),
          p_on: on,
        }
      : {
          p_enrollment_id: record.enrollmentId,
          p_milestone_key: record.milestoneKey.trim(),
        },
    on ? MILESTONE_LOG_SQL_MESSAGE : MILESTONE_SQL_MESSAGE,
  );
}

function milestoneKeys(record: Record<string, unknown>) {
  const raw = Array.isArray(record.milestoneKeys)
    ? record.milestoneKeys
    : typeof record.milestoneKey === "string"
      ? [record.milestoneKey]
      : [];

  return raw
    .filter((key): key is string => typeof key === "string" && key.trim().length > 0)
    .map((key) => key.trim())
    .slice(0, 8);
}
