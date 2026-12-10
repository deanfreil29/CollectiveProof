import { missingPhase4Sql } from "@/lib/experiments/call";
import { emailProposalDecision } from "@/lib/experiments/notify";
import { PHASE4_SQL_MESSAGE } from "@/lib/experiments/types";
import { LEARN_SQL_MESSAGE } from "@/lib/learn/types";
import { adminSetupNotice } from "@/lib/setup/notice";
import { jsonNoStore } from "@/lib/http/respond";
import { createAdminClient } from "@/lib/supabase/admin";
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

  if (record.op === "delete-member") {
    return deleteMember(supabase, record, cacheHeaders);
  }

  const call = staffCall(record);

  if (!call) {
    return jsonNoStore({ ok: false, message: "That action is not available." }, 400, cacheHeaders);
  }

  const { data, error } = await supabase.rpc(call.name, call.args);

  if (error) {
    const missing = missingPhase4Sql(error);
    const message = missing
      ? adminSetupNotice(call.name === "staff_save_learn_article" ? LEARN_SQL_MESSAGE : PHASE4_SQL_MESSAGE)
      : "Something went wrong. Try again.";
    return jsonNoStore({ ok: false, message }, missing ? 503 : 500, cacheHeaders);
  }

  const result = (data ?? {}) as { ok?: boolean; message?: string };

  if (!result.ok) {
    return jsonNoStore({ ok: false, message: result.message || "Something went wrong. Try again." }, 400, cacheHeaders);
  }

  if (call.name === "staff_experiment") {
    await emailProposalDecision(text(record.id), text(record.decision));
  }

  return jsonNoStore({ ok: true }, 200, cacheHeaders);
}

function staffCall(record: Record<string, unknown>) {
  const id = text(record.id);
  const decision = text(record.decision);

  if (record.op === "experiment" && id) {
    return { name: "staff_experiment", args: { p_id: id, p_action: decision, p_note: text(record.note) } };
  }

  if (record.op === "event" && id) {
    return { name: "staff_event", args: { p_id: id, p_action: decision, p_url: text(record.url) } };
  }

  if (record.op === "review" && id) {
    return { name: "staff_review", args: { p_id: id, p_action: decision } };
  }

  if (record.op === "flag" && id && (decision === "hide" || decision === "restore" || decision === "remove")) {
    const targetType = text(record.targetType);
    return { name: "staff_flag", args: { p_type: targetType, p_id: id, p_action: decision } };
  }

  if (record.op === "suspend" && id) {
    return { name: "staff_suspend", args: { p_member_id: id, p_suspend: record.suspend === true } };
  }

  if (record.op === "grade" && id) {
    const sources = text(record.sources)
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 8)
      .map((url) => ({ label: url, url }));

    return {
      name: "staff_save_grade",
      args: {
        p_id: id,
        p_grade: text(record.grade),
        p_note: text(record.note),
        p_sources: sources,
        p_approve: record.approve === true,
      },
    };
  }

  if (record.op === "article") {
    const minutes = text(record.minutes);
    return {
      name: "staff_save_learn_article",
      args: {
        p_id: id || null,
        p_title: text(record.title),
        p_section: text(record.section),
        p_body: text(record.body),
        p_credit: text(record.credit),
        p_reviewed: text(record.reviewed) || null,
        p_publish: record.publish === true,
        p_key: text(record.keyNumber),
        p_bottom: text(record.bottomLine),
        p_minutes: /^\d+$/.test(minutes) ? Number(minutes) : null,
        p_sources: learnSources(text(record.sources)),
        p_action: text(record.actionType),
        p_target: text(record.actionTarget),
        p_condition: text(record.condition) || "both",
      },
    };
  }

  if (record.op === "product") {
    return {
      name: "staff_save_product",
      args: {
        p_id: id || null,
        p_name: text(record.name),
        p_url: text(record.url),
        p_mission_slug: text(record.mission),
        p_disclosure: text(record.disclosure),
      },
    };
  }

  if (record.op === "delete-product" && id) {
    return { name: "staff_delete_product", args: { p_id: id } };
  }

  return null;
}

async function deleteMember(
  supabase: Awaited<ReturnType<typeof createClient>>["supabase"],
  record: Record<string, unknown>,
  cacheHeaders: Record<string, string>,
) {
  const username = text(record.username);

  if (!username || username !== text(record.confirm)) {
    return jsonNoStore({ ok: false, message: "Type the username exactly to confirm." }, 400, cacheHeaders);
  }

  const { data, error } = await supabase.rpc("staff_prepare_delete", { p_username: username });
  const result = (data ?? {}) as { ok?: boolean; message?: string; memberId?: string };

  if (error || !result.ok || !result.memberId) {
    const missing = missingPhase4Sql(error);
    return jsonNoStore(
      { ok: false, message: missing ? adminSetupNotice(PHASE4_SQL_MESSAGE) : result.message || "That member was not found." },
      missing ? 503 : 400,
      cacheHeaders,
    );
  }

  try {
    const admin = createAdminClient();
    const { error: deleteError } = await admin.auth.admin.deleteUser(result.memberId);

    if (deleteError) {
      return jsonNoStore({ ok: false, message: "The account could not be deleted. Try again." }, 500, cacheHeaders);
    }
  } catch {
    return jsonNoStore({ ok: false, message: "The account could not be deleted. Try again." }, 500, cacheHeaders);
  }

  return jsonNoStore({ ok: true }, 200, cacheHeaders);
}

async function readBody(request: Request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function learnSources(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 8)
    .map((line) => {
      const parts = line.split("|").map((part) => part.trim());
      const url = parts.length > 1 ? parts[1] : parts[0];
      const label = parts.length > 1 ? parts[0] : url;
      return { label, url };
    });
}
