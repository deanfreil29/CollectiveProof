import { memberRpc } from "@/lib/experiments/call";
import { jsonNoStore } from "@/lib/http/respond";

export async function POST(request: Request) {
  const record = await readBody(request);

  if (typeof record.id !== "string") {
    return jsonNoStore({ ok: false, message: "That proposal was not found." }, 400);
  }

  return memberRpc("withdraw_proposal", { p_mission_id: record.id });
}

async function readBody(request: Request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
