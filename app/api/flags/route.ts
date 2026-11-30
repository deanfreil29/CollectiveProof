import { memberRpc } from "@/lib/experiments/call";
import { jsonNoStore } from "@/lib/http/respond";

export async function POST(request: Request) {
  const record = await readBody(request);
  const targetType = record.targetType;

  if ((targetType !== "mission" && targetType !== "event" && targetType !== "review") || typeof record.targetId !== "string") {
    return jsonNoStore({ ok: false, message: "That item was not found." }, 400);
  }

  return memberRpc("flag_content", {
    p_type: targetType,
    p_id: record.targetId,
    p_reason: typeof record.reason === "string" ? record.reason : "",
  });
}

async function readBody(request: Request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
