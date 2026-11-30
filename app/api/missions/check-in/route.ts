import { postRpc } from "@/lib/missions/rpc";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const week = Number(record.week);
  const difficulty = Number(record.difficulty);

  if (typeof record.enrollmentId !== "string" || typeof record.today !== "string") {
    return Response.json({ ok: false, message: "This check-in is not due yet." }, { status: 400 });
  }

  return postRpc("save_check_in", {
    p_enrollment_id: record.enrollmentId,
    p_today: record.today,
    p_week: week,
    p_difficulty: difficulty,
    p_readings: Array.isArray(record.readings) ? record.readings : [],
    p_confirm_unusual: record.confirmUnusual === true,
  });
}
