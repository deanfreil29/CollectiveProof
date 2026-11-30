import { parseOnboardingBody } from "@/lib/auth/onboarding-input";
import { jsonNoStore } from "@/lib/http/respond";
import { missingServerEnv } from "@/lib/supabase/admin-env";
import { createClient } from "@/lib/supabase/server";

type Assessment = {
  impossible?: boolean;
  impossible_message?: string | null;
  unusual?: boolean;
  unusual_message?: string | null;
};

type OnboardingResult = {
  ok?: boolean;
  code?: string;
  message?: string;
  results?: Assessment[];
  red_flags?: { code: string; message: string }[];
};

export async function POST(request: Request) {
  const missing = missingServerEnv();

  if (missing.length > 0) {
    return jsonNoStore(
      {
        ok: false,
        message: `Add ${missing.join(", ")} to .env.local in the cp-app folder, then restart the app.`,
      },
      503,
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return jsonNoStore({ ok: false, message: "Something went wrong. Try again." }, 400);
  }

  const parsed = parseOnboardingBody(payload);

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
    const missingFunction =
      error.code === "PGRST202" || error.message.includes("complete_onboarding");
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

  const result = (data ?? {}) as OnboardingResult;

  if (result.ok) {
    return jsonNoStore(
      { ok: true, redFlags: result.red_flags ?? [] },
      200,
      cacheHeaders,
    );
  }

  const results = result.results ?? [];
  const errors = results
    .filter((item) => item.impossible && item.impossible_message)
    .map((item) => item.impossible_message as string);
  const warnings = results
    .filter((item) => item.unusual && item.unusual_message)
    .map((item) => item.unusual_message as string);

  const status = result.code === "unauthorized" ? 401 : result.code === "suspended" ? 403 : 422;

  return jsonNoStore(
    {
      ok: false,
      code: result.code,
      message: result.message,
      errors,
      warnings,
    },
    status,
    cacheHeaders,
  );
}
