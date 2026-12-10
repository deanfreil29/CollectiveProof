import { jsonNoStore } from "@/lib/http/respond";
import { missingMissionSql } from "@/lib/missions/rpc";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

type ReadingResult = {
  ok?: boolean;
  code?: string;
  message?: string;
  results?: { unusual_message?: string | null }[];
  red_flags?: { message?: string }[];
};

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};

  if (!Array.isArray(record.readings)) {
    return Response.json({ ok: false, message: "Enter a number to save." }, { status: 400 });
  }

  const keepPrivate = record.keepPrivate === true;
  const enrollmentIds = keepPrivate
    ? []
    : Array.isArray(record.enrollmentIds)
      ? record.enrollmentIds.filter((id): id is string => typeof id === "string" && uuidPattern.test(id))
      : typeof record.enrollmentId === "string" && uuidPattern.test(record.enrollmentId)
        ? [record.enrollmentId]
        : [];

  const { supabase, cacheHeaders } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonNoStore({ ok: false, message: "Sign in to continue." }, 401, cacheHeaders);
  }

  const logged = await supabase.rpc("save_logged_readings", {
    p_readings: record.readings,
    p_confirm_unusual: record.confirmUnusual === true,
    p_keep_private: keepPrivate,
  });

  if (!logged.error) {
    return readingResponse((logged.data ?? {}) as ReadingResult, cacheHeaders);
  }

  if (!missingLoggedReadings(logged.error)) {
    return jsonNoStore({ ok: false, message: "Something went wrong. Try again." }, 500, cacheHeaders);
  }

  const shared = await supabase.rpc("save_shared_readings", {
    p_enrollment_ids: enrollmentIds,
    p_readings: record.readings,
    p_confirm_unusual: record.confirmUnusual === true,
  });

  if (shared.error && missingSharedReadings(shared.error)) {
    if (enrollmentIds.length > 0) {
      return jsonNoStore({ ok: false, message: MEMBER_UNAVAILABLE }, 503, cacheHeaders);
    }

    const saved = await supabase.rpc("save_readings", {
      p_enrollment_id: null,
      p_readings: record.readings,
      p_confirm_unusual: record.confirmUnusual === true,
    });

    if (saved.error) {
      const missing = missingMissionSql(saved.error);
      return jsonNoStore(
        { ok: false, message: missing ? MEMBER_UNAVAILABLE : "Something went wrong. Try again." },
        missing ? 503 : 500,
        cacheHeaders,
      );
    }

    return readingResponse((saved.data ?? {}) as ReadingResult, cacheHeaders);
  }

  if (shared.error) {
    return jsonNoStore({ ok: false, message: "Something went wrong. Try again." }, 500, cacheHeaders);
  }

  return readingResponse((shared.data ?? {}) as ReadingResult, cacheHeaders);
}

export async function DELETE(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const ids = Array.isArray(record.ids)
    ? record.ids.filter((id): id is string => typeof id === "string" && uuidPattern.test(id))
    : [];

  if (ids.length < 1 || ids.length > 8) {
    return Response.json({ ok: false, message: "Choose an entry to delete." }, { status: 400 });
  }

  const { supabase, cacheHeaders } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonNoStore({ ok: false, message: "Sign in to continue." }, 401, cacheHeaders);
  }

  const removed = await supabase.rpc("delete_readings", { p_ids: ids });

  if (!removed.error) {
    const result = (removed.data ?? {}) as { ok?: boolean; message?: string };
    if (!result.ok) {
      return jsonNoStore({ ok: false, message: result.message || "That entry is already gone." }, 400, cacheHeaders);
    }
    return jsonNoStore({ ok: true }, 200, cacheHeaders);
  }

  if (!missingDeleteReadings(removed.error)) {
    return jsonNoStore({ ok: false, message: "Something went wrong. Try again." }, 500, cacheHeaders);
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin.from("readings").delete().in("id", ids).eq("member_id", user.id).select("id");

    if (error) {
      return jsonNoStore({ ok: false, message: "Something went wrong. Try again." }, 500, cacheHeaders);
    }

    if (!data || data.length === 0) {
      return jsonNoStore({ ok: false, message: "That entry is already gone." }, 400, cacheHeaders);
    }

    return jsonNoStore({ ok: true }, 200, cacheHeaders);
  } catch {
    return jsonNoStore(
      {
        ok: false,
        message: MEMBER_UNAVAILABLE,
      },
      503,
      cacheHeaders,
    );
  }
}

function missingDeleteReadings(error: { code?: string; message?: string }) {
  return error.code === "PGRST202" || /delete_readings|Could not find the function/i.test(error.message ?? "");
}

function missingLoggedReadings(error: { code?: string; message?: string; details?: string; hint?: string }) {
  const detail = `${error.message ?? ""} ${error.details ?? ""} ${error.hint ?? ""}`;
  return (
    (error.code === "PGRST202" || error.code === "42883" || /Could not find the function/i.test(detail)) &&
    /save_logged_readings/i.test(detail)
  );
}

function missingSharedReadings(error: { code?: string; message?: string }) {
  return error.code === "PGRST202" || /save_shared_readings|Could not find the function/i.test(error.message ?? "");
}

function readingResponse(result: ReadingResult, cacheHeaders: Record<string, string>) {
  if (!result.ok) {
    const detail = result.results?.find((item) => item.unusual_message)?.unusual_message;

    return jsonNoStore(
      {
        ok: false,
        code: result.code ?? "invalid",
        message:
          result.code === "needs_confirmation"
            ? detail || "Are you sure?"
            : result.message || "Something went wrong. Try again.",
      },
      400,
      cacheHeaders,
    );
  }

  return jsonNoStore(
    {
      ok: true,
      redFlags: (result.red_flags ?? [])
        .map((flag) => flag.message)
        .filter((message): message is string => Boolean(message)),
    },
    200,
    cacheHeaders,
  );
}
