import { postRpc } from "@/lib/missions/rpc";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const time = typeof record.time === "string" ? record.time : "";

  return postRpc("set_reminder", { p_time: time });
}
