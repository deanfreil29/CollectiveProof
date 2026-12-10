import { postRpc } from "@/lib/missions/rpc";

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

  return postRpc(
    "repeat_challenge",
    { p_enrollment_id: record.enrollmentId },
    "Starting a challenge again needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261208235000_repeat_challenge.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try again.",
  );
}
