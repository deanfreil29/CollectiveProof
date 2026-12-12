import { decorateHeldReview } from "@/lib/moderation/check";
import { postRpc } from "@/lib/missions/rpc";
import { FINISH_RATING_SQL_MESSAGE } from "@/lib/missions/types";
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

  if (typeof record.enrollmentId !== "string") {
    return Response.json({ ok: false, message: "That challenge is not active." }, { status: 400 });
  }

  const { supabase } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const saved = await postRpc(
    "finish_mission",
    {
      p_enrollment_id: record.enrollmentId,
      p_outcome: record.outcome,
      p_stars: Number(record.stars),
      p_review: review,
      p_stopped_reason: typeof record.stoppedReason === "string" ? record.stoppedReason : "",
      p_medication_changed: record.medicationChanged === true,
      p_effects: Array.isArray(record.effects) ? record.effects : [],
    },
    FINISH_RATING_SQL_MESSAGE,
  );

  if (!user) {
    return saved;
  }

  return decorateHeldReview(saved, {
    text: review,
    memberId: user.id,
    enrollmentId: record.enrollmentId,
  });
}
