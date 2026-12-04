import { PROPOSE_SQL_MESSAGE } from "@/lib/experiments/types";
import { jsonNoStore } from "@/lib/http/respond";
import { triageProposal } from "@/lib/moderation/check";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const targets = new Set(["blood_pressure", "ldl", "triglycerides", "other"]);
const sources = new Set(["study", "doctor", "article", "personal"]);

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

  const triage = await triageProposal({
    name: parsed.value.name,
    what: parsed.value.what,
    amount: parsed.value.amount,
    days: parsed.value.days,
    target: parsed.value.target,
    source: parsed.value.source,
    reasoning: parsed.value.reasoning,
    citations: parsed.value.citations,
    condition: parsed.value.condition,
  });

  if (!triage.ok) {
    return jsonNoStore(
      {
        ok: false,
        message:
          "Add ANTHROPIC_API_KEY to the testing env file and restart the dev server before proposing an experiment. Nothing was posted.",
      },
      503,
      cacheHeaders,
    );
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin.rpc("apply_proposal", {
      p_member_id: user.id,
      p_mission_id: parsed.value.id,
      p_name: parsed.value.name,
      p_what: parsed.value.what,
      p_amount: parsed.value.amount,
      p_days: parsed.value.days,
      p_target: parsed.value.target,
      p_source: parsed.value.source,
      p_condition: parsed.value.condition,
      p_lane: triage.lane,
      p_reason: triage.reason,
      p_reasoning: parsed.value.reasoning,
      p_citations: parsed.value.citations,
    });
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
      const missing = error?.code === "PGRST202" || /Could not find the function|apply_proposal/i.test(error?.message ?? "");
      return jsonNoStore(
        {
          ok: false,
          message: missing
            ? PROPOSE_SQL_MESSAGE || MEMBER_UNAVAILABLE
            : result.message || "Something went wrong. Try again.",
        },
        missing ? 503 : 400,
        cacheHeaders,
      );
    }

    return jsonNoStore(
      {
        ok: true,
        lane: result.lane,
        slug: result.slug,
        missionId: result.missionId,
        reason: result.reason,
        status: result.status,
        editing: Boolean(parsed.value.id),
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
  const target = text(record.target);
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

  if (!targets.has(target) || !sources.has(source) || !condition) {
    return { ok: false as const, message: "Choose a target, a source, and a condition." };
  }

  return {
    ok: true as const,
    value: { id, name, what, amount, days, target, source, condition, reasoning, citations },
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
