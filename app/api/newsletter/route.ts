import { parseEmail } from "@/lib/auth/email";
import { jsonNoStore } from "@/lib/http/respond";
import { NEWSLETTER_SQL_MESSAGE } from "@/lib/learn/types";
import { adminSetupNotice } from "@/lib/setup/notice";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return jsonNoStore({ ok: false, message: "Enter a valid email address." }, 400);
  }

  const body = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
  const email = parseEmail(body.email);

  if (!email.ok) {
    return jsonNoStore({ ok: false, message: email.message }, 400);
  }

  const source = typeof body.source === "string" ? body.source.trim().toLowerCase() : "";
  const { supabase, cacheHeaders } = await createClient();
  const { data, error } = await supabase.rpc("subscribe_newsletter", {
    p_email: email.value,
    p_source: /^[a-z0-9][a-z0-9-]{0,78}$/.test(source) ? source : null,
  });

  if (error) {
    const missing =
      error.code === "PGRST202" || /subscribe_newsletter|Could not find the function/i.test(error.message ?? "");
    return jsonNoStore(
      {
        ok: false,
        message: missing ? adminSetupNotice(NEWSLETTER_SQL_MESSAGE) : "Something went wrong. Try again.",
      },
      missing ? 503 : 500,
      cacheHeaders,
    );
  }

  const result = data && typeof data === "object" ? (data as { ok?: boolean; message?: string }) : {};

  if (result.ok !== true) {
    return jsonNoStore(
      { ok: false, message: result.message || "Enter a valid email address." },
      400,
      cacheHeaders,
    );
  }

  return jsonNoStore({ ok: true }, 200, cacheHeaders);
}
