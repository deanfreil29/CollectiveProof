import { emailAdminsNewProposal, emailProposalReceived } from "@/lib/experiments/notify";
import {
  chosenProposalTargets,
  legacyProposalTargets,
  MANUAL_REVIEW_REASON,
  PROPOSE_SQL_MESSAGE,
  PROPOSE_TARGETS_SQL_MESSAGE,
} from "@/lib/experiments/types";
import { jsonNoStore } from "@/lib/http/respond";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const sources = new Set(["study", "doctor", "article", "personal"]);
const legacyTargets = new Set<string>(legacyProposalTargets);

export async function POST(request: Request) {
  const record = await readBody(request);
  const parsed = parseProposal(record);

  if (!parsed.ok) {
    return jsonNoStore({ ok: false, message: parsed.message }, 400);
  }

  const { supabase, cacheHeaders } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonNoStore({ ok: false, message: "Sign in to continue." }, 401, cacheHeaders);
  }

  try {
    const admin = createAdminClient();
    const payload = {
      p_member_id: user.id,
      p_mission_id: parsed.value.id,
      p_name: parsed.value.name,
      p_what: parsed.value.what,
      p_amount: parsed.value.amount,
      p_days: parsed.value.days,
      p_target: parsed.value.target,
      p_source: parsed.value.source,
      p_condition: parsed.value.condition,
      p_lane: "yellow",
      p_reason: MANUAL_REVIEW_REASON,
      p_reasoning: parsed.value.reasoning,
      p_citations: parsed.value.citations,
    };
    let { data, error } = await admin.rpc("apply_proposal", {
      ...payload,
      p_targets: parsed.value.targets,
    });
    let missing = isMissingProposal(error);

    if (missing && parsed.value.targets.length === 1 && legacyTargets.has(parsed.value.target)) {
      const fallback = await admin.rpc("apply_proposal", payload);
      data = fallback.data;
      error = fallback.error;
      missing = isMissingProposal(error);
    }

    const result = (data ?? {}) as {
      ok?: boolean;
      message?: string;
      lane?: string;
      slug?: string;
      missionId?: string;
      reason?: string;
      status?: string;
    };

    if (error || !result.ok) {
      return jsonNoStore(
        {
          ok: false,
          message: missing
            ? needsTargetSql(parsed.value.targets)
              ? PROPOSE_TARGETS_SQL_MESSAGE
              : PROPOSE_SQL_MESSAGE || MEMBER_UNAVAILABLE
            : result.message || "Something went wrong. Try again.",
        },
        missing ? 503 : 400,
        cacheHeaders,
      );
    }

    const editing = Boolean(parsed.value.id);
    const [emailed] = await Promise.all([
      emailProposalReceived({ to: user.email, name: parsed.value.name, editing }),
      emailAdminsNewProposal({ name: parsed.value.name, editing }),
    ]);

    return jsonNoStore(
      {
        ok: true,
        lane: result.lane,
        slug: result.slug,
        missionId: result.missionId,
        reason: result.reason,
        status: result.status,
        editing,
        emailed,
      },
      200,
      cacheHeaders,
    );
  } catch {
    return jsonNoStore({ ok: false, message: "Something went wrong. Try again." }, 500, cacheHeaders);
  }
}

function parseProposal(record: Record<string, unknown>) {
  const name = text(record.name);
  const what = text(record.what);
  const amount = text(record.amount);
  const targets = chosenProposalTargets(record.targets, text(record.target));
  const target = targets[0] ?? "";
  const source = text(record.source);
  const reasoning = text(record.reasoning);
  const citations = text(record.citations);
  const condition =
    record.condition === "cholesterol"
      ? "cholesterol"
      : record.condition === "blood_pressure"
        ? "blood_pressure"
        : record.condition === "both"
          ? "both"
          : "";
  const count = Number(record.length);
  const unit = record.unit === "weeks" ? 7 : 1;
  const days = Number.isInteger(count) ? count * unit : 0;
  const id = typeof record.id === "string" && record.id ? record.id : null;

  if (record.notMedication !== true || record.understands !== true) {
    return { ok: false as const, message: "Check both boxes before posting." };
  }

  if (name.length < 3 || name.length > 80) {
    return { ok: false as const, message: "Name the experiment in 3 to 80 characters." };
  }

  if (what.length < 10 || what.length > 1000) {
    return { ok: false as const, message: "Say what to do in 10 to 1000 characters." };
  }

  if (amount.length < 1 || amount.length > 200) {
    return { ok: false as const, message: "Say how much or how often." };
  }

  if (reasoning.length < 20 || reasoning.length > 2000) {
    return { ok: false as const, message: "Explain why this should help, in 20 to 2,000 characters." };
  }

  if (citations.length < 8 || citations.length > 4000) {
    return { ok: false as const, message: "Cite at least one study or source (8 to 4,000 characters)." };
  }

  if (days < 1 || days > 3650) {
    return { ok: false as const, message: "Choose a length between 1 day and 10 years." };
  }

  if (targets.length < 1 || !sources.has(source) || !condition) {
    return { ok: false as const, message: "Choose at least one target, a source, and a condition." };
  }

  return {
    ok: true as const,
    value: { id, name, what, amount, days, target, targets, source, condition, reasoning, citations },
  };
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

function isMissingProposal(error: { code?: string; message?: string } | null) {
  return error?.code === "PGRST202" || /Could not find the function|apply_proposal/i.test(error?.message ?? "");
}

function needsTargetSql(targets: string[]) {
  return targets.length > 1 || targets.some((target) => !legacyTargets.has(target));
}
