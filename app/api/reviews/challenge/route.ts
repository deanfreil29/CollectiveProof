import { jsonNoStore } from "@/lib/http/respond";
import { postRpc } from "@/lib/missions/rpc";
import { REVIEW_MED_SQL_MESSAGE } from "@/lib/reviews/types";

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
      p_bp_medication_changed: record.bpMedicationChanged === true ? true : record.bpMedicationChanged === false ? false : null,
      p_cholesterol_medication_changed:
        record.cholesterolMedicationChanged === true
          ? true
          : record.cholesterolMedicationChanged === false
            ? false
            : null,
    },
    REVIEW_MED_SQL_MESSAGE,
  );
}
