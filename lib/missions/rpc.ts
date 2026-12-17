import "server-only";

import { jsonNoStore } from "@/lib/http/respond";
import { RATINGS_ONE_TARGET_SQL_MESSAGE } from "@/lib/reviews/types";
import { adminSetupNotice, MEMBER_UNAVAILABLE } from "@/lib/setup/notice";
import { createClient } from "@/lib/supabase/server";

type RpcError = { code?: string; message?: string; details?: string; hint?: string };

type RpcBody = {
  ok?: boolean;
  code?: string;
  message?: string;
  results?: { unusual_message?: string | null }[];
  red_flags?: { code?: string; message?: string }[];
  slug?: string;
  resultTag?: string;
  reminder?: string | null;
  privatePlan?: string | null;
  planAnswers?: { key?: string; value?: string; hidden?: boolean }[];
  enrollmentId?: string;
  milestoneCompletions?: Record<string, string>;
  helpful?: number;
  voted?: boolean;
  checkedInToday?: number;
  done?: boolean;
  skipped?: boolean;
  skipsUsed?: number;
  skipsLeft?: number;
};

export function missingMissionSql(error: RpcError | null) {
  if (!error) {
    return false;
  }

  const detail = `${error.message ?? ""} ${error.details ?? ""} ${error.hint ?? ""}`;

  return (
    error.code === "PGRST202" ||
    error.code === "42501" ||
    (error.code === "23514" && /ratings_one_target/i.test(detail)) ||
    /permission denied/i.test(detail) ||
    /mission_id does not exist/i.test(detail) ||
    /browse_missions|my_missions|mission_detail|start_mission|save_private_plan|save_challenge_plan_answer|restore_challenge_plan_prompts|complete_enrollment_milestone|clear_enrollment_milestone|mark_done|repeat_challenge|submit_challenge_review|finish_mission|Could not find the function/i.test(
      detail,
    )
  );
}

export async function postRpc(name: string, args: Record<string, unknown>, missingMessage?: string) {
  const { supabase, cacheHeaders } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonNoStore({ ok: false, message: "Sign in to continue." }, 401, cacheHeaders);
  }

  const { data, error } = await supabase.rpc(name, args);

  if (error) {
    const detail = `${error.message ?? ""} ${error.details ?? ""} ${error.hint ?? ""}`.trim();
    console.error("rpc failed", name, error.code, detail);
    console.log("rpc failed", name, error.code, detail);
    const missingTarget = error.code === "23514" && /ratings_one_target/i.test(detail);
    const missing = missingMissionSql(error);
    const testing = process.env.NEXT_PUBLIC_APP_ENV !== "live";
    const paste = missingTarget
      ? adminSetupNotice(RATINGS_ONE_TARGET_SQL_MESSAGE)
      : missingMessage
        ? adminSetupNotice(missingMessage)
        : MEMBER_UNAVAILABLE;
    const fallback = "Something went wrong. Try again.";
    const showPaste = missing || (testing && Boolean(missingMessage) && name === "finish_mission");
    const base = showPaste ? paste : fallback;
    const message = testing && detail && !missingTarget ? `${base} (${error.code ?? "error"}: ${detail})` : base;
    return jsonNoStore(
      {
        ok: false,
        message,
      },
      missing ? 503 : 500,
      cacheHeaders,
    );
  }

  const result = (data ?? {}) as RpcBody;

  if (!result.ok) {
    const detail = result.results?.find((item) => item.unusual_message)?.unusual_message;
    return jsonNoStore(
      {
        ok: false,
        code: result.code ?? "invalid",
        message:
          result.code === "needs_confirmation"
            ? detail || "Are you sure?"
            : result.message || "Something went wrong. Try again.",
      },
      400,
      cacheHeaders,
    );
  }

  return jsonNoStore(
    {
      ok: true,
      redFlags: (result.red_flags ?? [])
        .map((flag) => flag.message)
        .filter((message): message is string => Boolean(message)),
      slug: result.slug,
      enrollmentId: result.enrollmentId,
      resultTag: result.resultTag,
      reminder: result.reminder,
      ...(typeof result.helpful === "number" ? { helpful: result.helpful } : {}),
      ...(typeof result.voted === "boolean" ? { voted: result.voted } : {}),
      ...(typeof result.checkedInToday === "number" ? { checkedInToday: result.checkedInToday } : {}),
      ...(typeof result.done === "boolean" ? { done: result.done } : {}),
      ...(typeof result.skipped === "boolean" ? { skipped: result.skipped } : {}),
      ...(typeof result.skipsUsed === "number" ? { skipsUsed: result.skipsUsed } : {}),
      ...(typeof result.skipsLeft === "number" ? { skipsLeft: result.skipsLeft } : {}),
      ...("privatePlan" in result ? { privatePlan: result.privatePlan ?? null } : {}),
      ...("planAnswers" in result ? { planAnswers: result.planAnswers ?? [] } : {}),
      ...("milestoneCompletions" in result
        ? { milestoneCompletions: result.milestoneCompletions ?? {} }
        : {}),
    },
    200,
    cacheHeaders,
  );
}
