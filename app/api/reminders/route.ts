import { reminderMailReady } from "@/lib/reminders/config";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";
import { jsonNoStore } from "@/lib/http/respond";
import { missingMissionSql } from "@/lib/missions/rpc";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const time = typeof record.time === "string" ? record.time : "";
  const { supabase, cacheHeaders } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonNoStore({ ok: false, message: "Sign in to continue." }, 401, cacheHeaders);
  }

  const { data, error } = await supabase.rpc("set_reminder", { p_time: time });

  if (error) {
    const missing = missingMissionSql(error);
    return jsonNoStore(
      { ok: false, message: missing ? MEMBER_UNAVAILABLE : "Something went wrong. Try again." },
      missing ? 503 : 500,
      cacheHeaders,
    );
  }

  const result = (data ?? {}) as { ok?: boolean; message?: string; reminder?: string | null };

  if (!result.ok) {
    return jsonNoStore(
      { ok: false, message: result.message || "Something went wrong. Try again." },
      400,
      cacheHeaders,
    );
  }

  return jsonNoStore(
    {
      ok: true,
      reminder: result.reminder ?? null,
      emailReady: reminderMailReady(),
    },
    200,
    cacheHeaders,
  );
}
