import { NextResponse } from "next/server";

import { signupErrorCode } from "@/lib/auth/feedback";
import { parseSignup } from "@/lib/auth/validators";
import { jsonNoStore, redirectNoStore } from "@/lib/http/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { missingEnvMessage, missingServerEnv } from "@/lib/supabase/admin-env";
import { createClient } from "@/lib/supabase/server";

function migrationMessage(error: { code?: string; message?: string }) {
  return error.code === "PGRST202" || (error.message ?? "").includes("profile_id_for_username");
}

async function readSignupRequest(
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

    for (const key of ["username", "email", "password", "dateOfBirth", "leaderboardOptOut"]) {
      const value = form.get(key);
      record[key] = typeof value === "string" ? value : "";
    }

    return { form: true, record };
  } catch {
    return null;
  }
}

function finish(
  request: Request,
  form: boolean,
  status: number,
  body: { ok: boolean; message?: string; field?: string; destination?: string; code?: string },
  cacheHeaders?: Record<string, string>,
) {
  if (!form) {
    return jsonNoStore(body, status, cacheHeaders);
  }

  if (body.ok && body.destination) {
    return redirectNoStore(request, body.destination, cacheHeaders);
  }

  if (body.code === "needs_login") {
    return redirectNoStore(request, "/login?error=created", cacheHeaders);
  }

  const code = body.code || "generic";
  return redirectNoStore(request, `/signup?error=${code}`, cacheHeaders);
}

export async function POST(request: Request) {
  const received = await readSignupRequest(request);

  if (!received) {
    return finish(request, false, 400, { ok: false, message: "Something went wrong. Try again.", code: "generic" });
  }

  const { form, record } = received;
  const missing = missingServerEnv();

  if (missing.length > 0) {
    const message = missingEnvMessage(missing);
    return finish(request, form, 503, { ok: false, message, code: "setup" });
  }

  const parsed = parseSignup(record);

  if (!parsed.ok) {
    return finish(request, form, 400, {
      ok: false,
      field: parsed.field,
      message: parsed.message,
      code: signupErrorCode(parsed.field, parsed.message),
    });
  }

  const admin = createAdminClient();
  const { data: existingId, error: lookupError } = await admin.rpc("profile_id_for_username", {
    p_username: parsed.value.username,
  });

  if (lookupError) {
    const message = migrationMessage(lookupError)
      ? "Run the Phase 1 SQL migration in your Supabase SQL editor, then try again."
      : "Something went wrong. Try again.";
    return finish(request, form, 500, {
      ok: false,
      message,
      code: signupErrorCode(undefined, message),
    });
  }

  if (existingId) {
    const message = "That username is taken.";
    return finish(request, form, 409, {
      ok: false,
      field: "username",
      message,
      code: "username_taken",
    });
  }

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: parsed.value.email,
    password: parsed.value.password,
    email_confirm: true,
    user_metadata: {
      username: parsed.value.username,
      date_of_birth: parsed.value.dateOfBirth,
      leaderboard_opt_out: parsed.value.leaderboardOptOut,
    },
  });

  if (createError || !created.user) {
    const text = createError?.message ?? "";
    const message = "We could not create your account. Try again.";

    if (/already|registered|exists/i.test(text)) {
      return finish(request, form, 409, {
        ok: false,
        field: "email",
        message: "An account with this email already exists.",
        code: "email_taken",
      });
    }

    if (/18 or older/i.test(text)) {
      return finish(request, form, 400, {
        ok: false,
        field: "dateOfBirth",
        message: "You must be 18 or older to join.",
        code: "age",
      });
    }

    if (/username|unique/i.test(text)) {
      return finish(request, form, 409, {
        ok: false,
        field: "username",
        message: "That username is taken.",
        code: "username_taken",
      });
    }

    return finish(request, form, 400, {
      ok: false,
      message,
      code: "generic",
    });
  }

  // The secret key can run this function. It cannot select the profiles table
  // until service_role is granted on that table.
  const { data: profileId, error: profileError } = await admin.rpc("profile_id_for_username", {
    p_username: parsed.value.username,
  });

  if (profileError || profileId !== created.user.id) {
    await admin.auth.admin.deleteUser(created.user.id);
    return finish(request, form, 400, {
      ok: false,
      message: "We could not finish creating your account. Try again.",
      code: "generic",
    });
  }

  const { supabase, cacheHeaders } = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: parsed.value.email,
    password: parsed.value.password,
  });

  if (signInError) {
    const message = "Your account was created. Log in to continue.";
    return finish(
      request,
      form,
      200,
      { ok: false, code: "needs_login", message },
      cacheHeaders,
    );
  }

  return finish(request, form, 200, { ok: true, destination: "/start" }, cacheHeaders);
}

export function GET() {
  return NextResponse.json({ ok: false, message: "Not found." }, { status: 404 });
}
