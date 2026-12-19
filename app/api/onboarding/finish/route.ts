import { parseOnboardingBody } from "@/lib/auth/onboarding-input";
import {
  challengeBySlug,
  challengesToSave,
  challengesToStart,
  focusForGoal,
  readingsFromDraft,
  type Habit,
  type MedChip,
  type EatingChip,
  type OnboardingDraft,
  type SafetyChip,
  type StarterCard,
} from "@/lib/onboarding/catalog";
import { jsonNoStore } from "@/lib/http/respond";
import { missingEnvMessage, missingServerEnv } from "@/lib/supabase/admin-env";
import { createClient } from "@/lib/supabase/server";

const ANSWERS_SQL = "cp-app/supabase/migrations/20261209180000_onboarding_answers.sql";

const HABITS = new Set<Habit>(["diet", "exercise", "lifestyle", "medication"]);
const MEDS = new Set<MedChip>(["statin", "bp", "other", "none"]);
const EATING = new Set<EatingChip>(["none", "vegetarian", "vegan", "allergies"]);
const SAFETY = new Set<SafetyChip>(["kidney", "pregnant", "diabetes", "heart", "none"]);

function stringList<T extends string>(value: unknown, allowed: Set<T>, limit: number) {
  if (!Array.isArray(value)) {
    return [];
  }

  const next: T[] = [];

  for (const item of value) {
    if (typeof item === "string" && allowed.has(item as T) && !next.includes(item as T)) {
      next.push(item as T);
    }

    if (next.length >= limit) {
      break;
    }
  }

  return next;
}

function starterCards(value: unknown): StarterCard[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const cards: StarterCard[] = [];

  for (const item of value) {
    if (!item || typeof item !== "object") {
      continue;
    }

    const card = item as Record<string, unknown>;
    const slug = card.slug;
    const week = card.startWeek;

    if (typeof slug !== "string" || !challengeBySlug(slug)) {
      continue;
    }

    if (week !== 1 && week !== 4 && week !== 7 && week !== 8 && week !== 10 && week !== 12) {
      continue;
    }

    cards.push({ slug, startWeek: week, paused: card.paused === true });

    if (cards.length >= 5) {
      break;
    }
  }

  return cards;
}

async function startSelectedChallenges(
  supabase: Awaited<ReturnType<typeof createClient>>["supabase"],
  slugs: string[],
  share: boolean,
) {
  const started: string[] = [];
  const startNotes: string[] = [];

  if (slugs.length === 0) {
    return { started, startNotes };
  }

  const { data: rows } = await supabase.from("missions").select("id, slug").in("slug", slugs);
  const ids = new Map(
    (Array.isArray(rows) ? rows : []).flatMap((row) => {
      if (!row || typeof row !== "object") {
        return [];
      }

      const item = row as { id?: unknown; slug?: unknown };

      return typeof item.id === "string" && typeof item.slug === "string" ? [[item.slug, item.id] as const] : [];
    }),
  );

  for (const slug of slugs) {
    const missionId = ids.get(slug);

    if (!missionId) {
      const name = challengeBySlug(slug)?.name ?? "that challenge";
      startNotes.push(`${name} could not be started yet. Open it from Discover when you are ready.`);
      continue;
    }

    const { data } = await supabase.rpc("start_mission", {
      p_mission_id: missionId,
      p_share: share,
    });
    const result = (data ?? {}) as { ok?: boolean; code?: string; message?: string };

    if (result.ok || result.code === "already_active") {
      started.push(slug);
      continue;
    }

    startNotes.push(result.message || `${challengeBySlug(slug)?.name ?? "That challenge"} could not be started.`);
  }

  return { started, startNotes };
}

function draftFromBody(body: Record<string, unknown>): OnboardingDraft | null {
  const goal = body.goal;

  if (goal !== "ldl" && goal !== "bp" && goal !== "both") {
    return null;
  }

  const path = body.path === "starter" || body.path === "pick" ? body.path : null;

  return {
    step: "account",
    goal,
    ldl: typeof body.ldl === "string" ? body.ldl.slice(0, 8) : "",
    apob: typeof body.apob === "string" ? body.apob.slice(0, 8) : "",
    triglycerides: typeof body.triglycerides === "string" ? body.triglycerides.slice(0, 8) : "",
    totalCholesterol: typeof body.totalCholesterol === "string" ? body.totalCholesterol.slice(0, 8) : "",
    lipidDate: typeof body.lipidDate === "string" ? body.lipidDate.slice(0, 10) : "",
    systolic: typeof body.systolic === "string" ? body.systolic.slice(0, 8) : "",
    diastolic: typeof body.diastolic === "string" ? body.diastolic.slice(0, 8) : "",
    bpDate: typeof body.bpDate === "string" ? body.bpDate.slice(0, 10) : "",
    skippedNumbers: body.skippedNumbers === true,
    habits: stringList(body.habits, HABITS, 4),
    meds: stringList(body.meds, MEDS, 4),
    eating: stringList(body.eating, EATING, 4),
    safety: stringList(body.safety, SAFETY, 5),
    path,
    starter: starterCards(body.starter),
    picked: [],
    shareResults: body.shareResults === true,
  };
}

export async function POST(request: Request) {
  const missing = missingServerEnv();

  if (missing.length > 0) {
    return jsonNoStore(
      { ok: false, message: missingEnvMessage(missing) },
      503,
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return jsonNoStore({ ok: false, message: "Something went wrong. Try again." }, 400);
  }

  const body = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};

  if (body.skip === true) {
    const { supabase, cacheHeaders } = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return jsonNoStore({ ok: false, message: "Sign in to continue." }, 401, cacheHeaders);
    }

    const { data, error } = await supabase.rpc("complete_onboarding", {
      p_focus: "both",
      p_unit: "mg_dl",
      p_readings: [],
      p_confirm_unusual: false,
    });

    if (error) {
      const missingFunction = error.code === "PGRST202" || error.message.includes("complete_onboarding");
      return jsonNoStore(
        {
          ok: false,
          message: missingFunction
            ? "Run the Phase 1 SQL migration in your Supabase SQL editor, then try again."
            : "Something went wrong. Try again.",
        },
        500,
        cacheHeaders,
      );
    }

    const result = (data ?? {}) as { ok?: boolean; code?: string; message?: string };

    if (!result.ok && result.code !== "already_onboarded") {
      return jsonNoStore(
        { ok: false, code: result.code, message: result.message || "Something went wrong. Try again." },
        result.code === "unauthorized" ? 401 : 422,
        cacheHeaders,
      );
    }

    await supabase.rpc("save_onboarding_answers", {
      p_answers: { skipped: true, path: null, goal: null, habits: [] },
    });

    return jsonNoStore({ ok: true, skipped: true, started: [], saved: [], startNotes: [] }, 200, cacheHeaders);
  }

  const draft = draftFromBody(body);

  if (!draft) {
    return jsonNoStore({ ok: false, message: "Choose LDL cholesterol, blood pressure, or both." }, 400);
  }

  const picked = Array.isArray(body.picked)
    ? body.picked.filter((slug): slug is string => typeof slug === "string" && Boolean(challengeBySlug(slug))).slice(0, 5)
    : [];
  draft.picked = picked;

  const built = readingsFromDraft(draft);

  if ("error" in built && built.error) {
    return jsonNoStore({ ok: false, message: built.error }, 400);
  }

  const parsed = parseOnboardingBody({
    focus: focusForGoal(draft.goal as NonNullable<typeof draft.goal>),
    unit: "mg_dl",
    confirmUnusual: body.confirmUnusual === true,
    readings: built.readings,
  });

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

  const { data, error } = await supabase.rpc("complete_onboarding", {
    p_focus: parsed.value.focus,
    p_unit: parsed.value.unit,
    p_readings: parsed.value.readings,
    p_confirm_unusual: parsed.value.confirmUnusual,
  });

  if (error) {
    const missingFunction = error.code === "PGRST202" || error.message.includes("complete_onboarding");
    return jsonNoStore(
      {
        ok: false,
        message: missingFunction
          ? "Run the Phase 1 SQL migration in your Supabase SQL editor, then try again."
          : "Something went wrong. Try again.",
      },
      500,
      cacheHeaders,
    );
  }

  const result = (data ?? {}) as {
    ok?: boolean;
    code?: string;
    message?: string;
    results?: { impossible?: boolean; impossible_message?: string | null; unusual?: boolean; unusual_message?: string | null }[];
    red_flags?: { code: string; message: string }[];
  };

  if (!result.ok && result.code !== "already_onboarded") {
    const results = result.results ?? [];
    return jsonNoStore(
      {
        ok: false,
        code: result.code,
        message: result.message,
        errors: results.filter((item) => item.impossible && item.impossible_message).map((item) => item.impossible_message),
        warnings: results.filter((item) => item.unusual && item.unusual_message).map((item) => item.unusual_message),
      },
      result.code === "unauthorized" ? 401 : 422,
      cacheHeaders,
    );
  }

  const answers = {
    goal: draft.goal,
    habits: draft.habits,
    meds: draft.meds,
    eating: draft.eating,
    safety: draft.safety,
    path: draft.path,
    skippedNumbers: draft.skippedNumbers,
    shareResults: draft.shareResults,
    starter: draft.starter,
    picked: draft.picked,
  };

  const saved = await supabase.rpc("save_onboarding_answers", { p_answers: answers });
  const answersMissing = saved.error?.code === "PGRST202" || (saved.error?.message ?? "").includes("save_onboarding_answers");
  const { data: profile } = await supabase.from("profiles").select("share_community_readings").eq("id", user.id).maybeSingle();
  const share = profile?.share_community_readings !== false;
  const { started, startNotes } = await startSelectedChallenges(supabase, challengesToStart(draft), share);

  return jsonNoStore(
    {
      ok: true,
      redFlags: result.red_flags ?? [],
      started,
      saved: challengesToSave(draft),
      startNotes,
      answersSaved: !saved.error,
      answersMessage: answersMissing
        ? `Paste the whole file ${ANSWERS_SQL} into the testing project, click Run with nothing highlighted, then save again if these answers are missing from the profile.`
        : null,
    },
    200,
    cacheHeaders,
  );
}
