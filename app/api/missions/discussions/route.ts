import { DISCUSSION_SQL_MESSAGE } from "@/lib/discussions/types";
import { missingDiscussionSql } from "@/lib/discussions/load";
import { jsonNoStore } from "@/lib/http/respond";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const record = await readBody(request);
  const { supabase, cacheHeaders } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonNoStore({ ok: false, message: "Sign in to continue." }, 401, cacheHeaders);
  }

  const helpful = record.action === "helpful";
  const { data, error } = helpful
    ? await supabase.rpc("toggle_challenge_post_helpful", { p_post_id: record.postId })
    : await supabase.rpc("save_challenge_post", {
        p_mission_id: record.missionId,
        p_parent_id: typeof record.parentId === "string" ? record.parentId : null,
        p_kind: record.kind === "question" ? "question" : "discussion",
        p_body: typeof record.body === "string" ? record.body : "",
      });

  if (error) {
    return jsonNoStore(
      { ok: false, message: missingDiscussionSql(error) ? DISCUSSION_SQL_MESSAGE : "Something went wrong. Try again." },
      missingDiscussionSql(error) ? 503 : 500,
      cacheHeaders,
    );
  }

  if (data && typeof data === "object" && !Array.isArray(data) && (data as { ok?: boolean }).ok === false) {
    const result = data as { message?: string };
    return jsonNoStore({ ok: false, message: result.message || "Something went wrong. Try again." }, 400, cacheHeaders);
  }

  return jsonNoStore(data ?? { ok: true }, 200, cacheHeaders);
}

async function readBody(request: Request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
