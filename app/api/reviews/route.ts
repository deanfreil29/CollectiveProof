import { jsonNoStore } from "@/lib/http/respond";
import { decorateHeldReview, screenReview } from "@/lib/moderation/check";
import { postRpc } from "@/lib/missions/rpc";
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
    const screening = await screenReview(review);
    const saved = await postRpc("submit_mission_review", {
      p_mission_id: missionId,
      p_stars: Number(record.stars),
      p_review: review,
      p_medication_changed: record.medicationChanged,
      p_effects: Array.isArray(record.effects) ? record.effects : [],
      p_hidden: screening === "hold",
    });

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

  const saved = await postRpc("submit_item_review", {
    p_item_id: itemId,
    p_stars: Number(record.stars),
    p_review: review,
    p_medication_changed: record.medicationChanged,
    p_effects: Array.isArray(record.effects) ? record.effects : [],
    p_share: record.share === true,
    p_points: Array.isArray(record.points) ? record.points : [],
    p_confirm_unusual: record.confirmUnusual === true,
  });

  if (!user) {
    return saved;
  }

  return decorateHeldReview(saved, {
    text: review,
    memberId: user.id,
    itemId: itemId ?? undefined,
  });
}
