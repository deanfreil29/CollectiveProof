import { postRpc } from "@/lib/missions/rpc";
import { jsonNoStore } from "@/lib/http/respond";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};

  if (typeof record.ratingId !== "string") {
    return jsonNoStore({ ok: false, message: "That review is not available." }, 400);
  }

  return postRpc("toggle_helpful", { p_rating_id: record.ratingId });
}
