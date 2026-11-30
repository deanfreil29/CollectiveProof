import { loginMessage, type LoginErrorCode } from "@/lib/auth/feedback";
import { safeReturnPath } from "@/lib/auth/return-path";
import { parseLogin } from "@/lib/auth/validators";
import { jsonNoStore, redirectNoStore } from "@/lib/http/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { missingServerEnv } from "@/lib/supabase/admin-env";
import { createClient } from "@/lib/supabase/server";

async function readLoginRequest(
  request: Request,
): Promise<{ form: boolean; record: Record<string, unknown> } | null> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    try {
      const payload = await request.json();
      return {
        form: false,
        record: payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {},
      };
    } catch {
      return null;
    }
  }

  try {
    const form = await request.formData();
    const record: Record<string, unknown> = {};

    for (const key of ["identifier", "password", "next"]) {
      const value = form.get(key);
      record[key] = typeof value === "string" ? value : "";
    }

    return { form: true, record };
  } catch {
    return null;
  }
}

function fail(
  request: Request,
  form: boolean,
  code: LoginErrorCode,
  status: number,
  cacheHeaders?: Record<string, string>,
  message?: string,
) {
  if (form) {
    return redirectNoStore(request, `/login?error=${code}`, cacheHeaders);
  }

  return jsonNoStore(
    { ok: false, message: message ?? loginMessage(code) },
    status,
    cacheHeaders,
  );
}

export async function POST(request: Request) {
  const received = await readLoginRequest(request);

  if (!received) {
    return fail(request, false, "generic", 400);
  }

  const { form, record } = received;
  const missing = missingServerEnv();

  if (missing.length > 0) {
    return fail(
      request,
      form,
      "setup",
      503,
      undefined,
      `Add ${missing.join(", ")} to .env.local in the cp-app folder, then restart the app.`,
    );
  }

  const parsed = parseLogin(record);
  const nextPath = safeReturnPath(record.next);

  if (!parsed.ok) {
    return fail(request, form, "missing", 400);
  }

  let email = parsed.value.identifier;

  if (!email.includes("@")) {
    const admin = createAdminClient();
    const { data: profileId, error: lookupError } = await admin.rpc("profile_id_for_username", {
      p_username: email,
    });

    if (lookupError) {
      const missingFunction =
        lookupError.code === "PGRST202" || lookupError.message.includes("profile_id_for_username");
      return fail(request, form, missingFunction ? "migration" : "generic", 500);
    }

    if (!profileId || typeof profileId !== "string") {
      return fail(request, form, "invalid", 401);
    }

    const { data: userData, error: userError } = await admin.auth.admin.getUserById(profileId);

    if (userError || !userData.user?.email) {
      return fail(request, form, "invalid", 401);
    }

    email = userData.user.email;
  } else {
    email = email.toLowerCase();
  }

  const { supabase, cacheHeaders } = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password: parsed.value.password,
  });

  if (signInError) {
    return fail(request, form, "invalid", 401, cacheHeaders);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("suspended_at, onboarding_completed_at")
    .maybeSingle();

  if (profile?.suspended_at) {
    await supabase.auth.signOut();
    return fail(request, form, "suspended", 403, cacheHeaders);
  }

  const destination = profile?.onboarding_completed_at ? nextPath || "/missions" : "/onboarding";

  if (form) {
    return redirectNoStore(request, destination, cacheHeaders);
  }

  return jsonNoStore({ ok: true, destination }, 200, cacheHeaders);
}
