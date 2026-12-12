import { postRpc } from "@/lib/missions/rpc";
import { PLAN_SQL_MESSAGE } from "@/lib/missions/types";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};

  if (typeof record.slug !== "string" || !record.slug.trim()) {
    return Response.json({ ok: false, message: "That challenge was not found." }, { status: 400 });
  }

  if (record.restore === true) {
    return postRpc("restore_challenge_plan_prompts", { p_slug: record.slug.trim() }, PLAN_SQL_MESSAGE);
  }

  if (typeof record.key !== "string" || !record.key.trim()) {
    return Response.json({ ok: false, message: "That plan line could not be saved." }, { status: 400 });
  }

  if (typeof record.value !== "string") {
    return Response.json({ ok: false, message: "Write a short answer, or clear it." }, { status: 400 });
  }

  return postRpc(
    "save_challenge_plan_answer",
    {
      p_slug: record.slug.trim(),
      p_key: record.key.trim(),
      p_value: record.value,
      p_hidden: record.hidden === true,
    },
    PLAN_SQL_MESSAGE,
  );
}
