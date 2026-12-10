import { missingDiscussionSql } from "@/lib/discussions/load";
import { DISCUSSION_ACTIONS_SQL_MESSAGE } from "@/lib/discussions/types";
import { jsonNoStore } from "@/lib/http/respond";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";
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

  const action = typeof record.action === "string" ? record.action : "save";
  const postId = typeof record.postId === "string" ? record.postId : "";
  const call =
    action === "helpful"
      ? supabase.rpc("toggle_challenge_post_helpful", { p_post_id: postId })
      : action === "vote"
        ? supabase.rpc("set_challenge_post_vote", {
            p_post_id: postId,
            p_vote: record.vote === 1 || record.vote === -1 || record.vote === 0 ? record.vote : 0,
          })
        : action === "edit"
          ? supabase.rpc("update_challenge_post", {
              p_post_id: postId,
              p_body: typeof record.body === "string" ? record.body : "",
            })
          : action === "delete"
            ? supabase.rpc("delete_challenge_post", { p_post_id: postId })
            : action === "report"
              ? supabase.rpc("report_challenge_post", {
                  p_post_id: postId,
                  p_reason: typeof record.reason === "string" ? record.reason : "",
                })
              : supabase.rpc("save_challenge_post", {
                  p_mission_id: record.missionId,
                  p_parent_id: typeof record.parentId === "string" ? record.parentId : null,
                  p_kind: record.kind === "question" ? "question" : "discussion",
                  p_body: typeof record.body === "string" ? record.body : "",
                });

  const { data, error } = await call;

  if (error) {
    const missing = missingDiscussionSql(error);
    return jsonNoStore(
      {
        ok: false,
        message: missing
          ? action === "save" || action === "helpful"
            ? MEMBER_UNAVAILABLE
            : DISCUSSION_ACTIONS_SQL_MESSAGE
          : "Something went wrong. Try again.",
      },
      missing ? 503 : 500,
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
