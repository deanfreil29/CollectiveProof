import { postRpc } from "@/lib/missions/rpc";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const missionId = record.missionId;

  if (typeof missionId !== "string") {
    return Response.json({ ok: false, message: "Choose a challenge." }, { status: 400 });
  }

  return postRpc("start_mission", {
    p_mission_id: missionId,
    p_share: record.share === true,
  });
}
