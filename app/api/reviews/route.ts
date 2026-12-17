import { jsonNoStore } from "@/lib/http/respond";
import { decorateHeldReview, screenReview } from "@/lib/moderation/check";
import { loadMissionHome } from "@/lib/missions/load";
import { postRpc } from "@/lib/missions/rpc";
import { isReviewableEnrollment } from "@/lib/reviews/eligibility";
import { REVIEW_MED_SQL_MESSAGE } from "@/lib/reviews/types";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};

  const review = typeof record.review === "string" ? record.review : "";

  const itemId = typeof record.itemId === "string" ? record.itemId : null;
  const missionId = typeof record.missionId === "string" ? record.missionId : null;

  if ((!itemId && !missionId) || (itemId && missionId) || typeof record.medicationChanged !== "boolean") {
    return jsonNoStore({ ok: false, message: "Choose a star rating and answer the medication question." }, 400);
  }

  const { supabase } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (missionId) {
    const home = await loadMissionHome();
    const allowed = home.enrollments.some(
      (enrollment) => enrollment.missionId === missionId && isReviewableEnrollment(enrollment),
    );

    if (!allowed) {
      return jsonNoStore(
        { ok: false, code: "not_complete", message: "Finish or leave this challenge before reviewing." },
        403,
      );
    }

    const screening = await screenReview(review);
    const points = Array.isArray(record.points) ? record.points : [];
    const args: Record<string, unknown> = {
      p_mission_id: missionId,
      p_stars: Number(record.stars),
      p_review: review,
      p_medication_changed: record.medicationChanged,
      p_effects: Array.isArray(record.effects) ? record.effects : [],
      p_hidden: screening === "hold",
      p_bp_medication_changed: asOptionalBool(record.bpMedicationChanged),
      p_cholesterol_medication_changed: asOptionalBool(record.cholesterolMedicationChanged),
    };

    if (points.length > 0) {
      args.p_share = record.share === true;
      args.p_points = points;
      args.p_confirm_unusual = record.confirmUnusual === true;
    }

    const saved = await postRpc(
      "submit_mission_review",
      args,
      REVIEW_MED_SQL_MESSAGE,
    );

    if (screening !== "hold") {
      return saved;
    }

    let payload: { ok?: boolean };

    try {
      payload = (await saved.clone().json()) as { ok?: boolean };
    } catch {
      return saved;
    }

    return payload.ok
      ? jsonNoStore(
          {
            ...payload,
            held: true,
            message:
              "Your rating was saved. The written note is held for a reviewer because it may tell people to change a prescription.",
          },
          saved.status,
        )
      : saved;
  }

  const saved = await postRpc(
    "submit_item_review",
    {
      p_item_id: itemId,
      p_stars: Number(record.stars),
      p_review: review,
      p_medication_changed: record.medicationChanged,
      p_effects: Array.isArray(record.effects) ? record.effects : [],
      p_share: record.share === true,
      p_points: Array.isArray(record.points) ? record.points : [],
      p_confirm_unusual: record.confirmUnusual === true,
      p_bp_medication_changed: asOptionalBool(record.bpMedicationChanged),
      p_cholesterol_medication_changed: asOptionalBool(record.cholesterolMedicationChanged),
    },
    REVIEW_MED_SQL_MESSAGE,
  );

  if (!user) {
    return saved;
  }

  return decorateHeldReview(saved, {
    text: review,
    memberId: user.id,
    itemId: itemId ?? undefined,
  });
}

function asOptionalBool(value: unknown) {
  if (value === true) {
    return true;
  }

  if (value === false) {
    return false;
  }

  return null;
}
