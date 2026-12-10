import { jsonNoStore } from "@/lib/http/respond";
import { postRpc } from "@/lib/missions/rpc";

const PASTE_MESSAGE =
  "Saving a challenge review needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261209001000_science_grades.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then save again.";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const enrollmentId = typeof record.enrollmentId === "string" ? record.enrollmentId : "";

  if (!enrollmentId || typeof record.medicationChanged !== "boolean" || !Array.isArray(record.readings)) {
    return jsonNoStore({ ok: false, message: "Choose a community grade, enter the outcome, and answer the medication question." }, 400);
  }

  return postRpc(
    "submit_challenge_review",
    {
      p_enrollment_id: enrollmentId,
      p_stars: Number(record.stars),
      p_medication_changed: record.medicationChanged,
      p_share: record.share === true,
      p_readings: record.readings,
      p_confirm_unusual: record.confirmUnusual === true,
    },
    PASTE_MESSAGE,
  );
}
