import "server-only";

import { createClient } from "@supabase/supabase-js";

import { publicAuthMessage } from "@/lib/auth/public-error";
import { parseResetIdentifier } from "@/lib/auth/reset-input";
import { createAdminClient } from "@/lib/supabase/admin";
import { missingServerEnv } from "@/lib/supabase/admin-env";
import { requirePublicEnv } from "@/lib/supabase/env";

export const PASSWORD_RESET_REDIRECT = "http://127.0.0.1:3000/reset-password";

const FALLBACK = "We could not send the reset email. Try again.";

export type PasswordResetResult = {
  ok: boolean;
  message: string;
  code?: string;
  status?: number;
};

function testingProject(url: string) {
  try {
    const host = new URL(url).hostname;
    return host.startsWith("mwxc") && host.endsWith("kiyv.supabase.co");
  } catch {
    return false;
  }
}

async function emailForIdentifier(
  identifier: string,
): Promise<{ ok: true; email: string | null } | { ok: false; message: string; code: string }> {
  if (identifier.includes("@")) {
    return { ok: true, email: identifier };
  }

  const missing = missingServerEnv();

  if (missing.length > 0) {
    return {
      ok: false,
      code: "setup",
      message: `Add ${missing.join(", ")} to .env.local in the cp-app folder, then restart the app.`,
    };
  }

  const admin = createAdminClient();
  const { data: profileId, error } = await admin.rpc("profile_id_for_username", {
    p_username: identifier,
  });

  if (error) {
    const missingFunction =
      error.code === "PGRST202" || error.message.includes("profile_id_for_username");

    return {
      ok: false,
      code: missingFunction ? "migration" : "generic",
      message: missingFunction
        ? "Run the Phase 1 SQL migration in your Supabase SQL editor, then try again."
        : FALLBACK,
    };
  }

  if (!profileId || typeof profileId !== "string") {
    return { ok: true, email: null };
  }

  const { data, error: userError } = await admin.auth.admin.getUserById(profileId);

  if (userError || !data.user?.email) {
    return { ok: true, email: null };
  }

  return { ok: true, email: data.user.email };
}

export async function sendPasswordReset(identifier: string): Promise<PasswordResetResult> {
  const parsed = parseResetIdentifier(identifier);

  if (!parsed.ok) {
    return { ok: false, message: parsed.message, code: "email", status: 400 };
  }

  let url: string;
  let anonKey: string;

  try {
    ({ url, anonKey } = requirePublicEnv());
  } catch {
    return {
      ok: false,
      code: "setup",
      status: 503,
      message: "Add the Supabase values to cp-app/.env.local, then restart the app.",
    };
  }

  if (!testingProject(url)) {
    return {
      ok: false,
      code: "project",
      status: 503,
      message: "Password reset is pointed at a different Supabase project than the testing project.",
    };
  }

  const resolved = await emailForIdentifier(parsed.value);

  if (!resolved.ok) {
    return {
      ok: false,
      message: resolved.message,
      code: resolved.code,
      status: resolved.code === "migration" || resolved.code === "setup" ? 503 : 502,
    };
  }

  if (!resolved.email) {
    return {
      ok: true,
      status: 200,
      message: "If an account uses that email or username, we sent a reset link.",
    };
  }

  // The shared server client forces PKCE and keeps the code verifier on the
  // caller. This mail has to open in whichever browser receives it, so the
  // anon client asks for an implicit recovery redirect instead.
  const supabase = createClient(url, anonKey, {
    auth: {
      flowType: "implicit",
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  const { error } = await supabase.auth.resetPasswordForEmail(resolved.email, {
    redirectTo: PASSWORD_RESET_REDIRECT,
  });

  if (error) {
    const code = typeof error.code === "string" && /^[a-z0-9_]+$/i.test(error.code) ? error.code : undefined;

    return {
      ok: false,
      code,
      status: typeof error.status === "number" ? error.status : 502,
      message: publicAuthMessage(error.message, FALLBACK),
    };
  }

  return {
    ok: true,
    status: 200,
    message: "If an account uses that email or username, we sent a reset link.",
  };
}
