import "server-only";

import { jsonNoStore } from "@/lib/http/respond";
import { missingSeasonSql } from "@/lib/seasons/types";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";
import { createClient } from "@/lib/supabase/server";

export async function callSeason(name: string, args: Record<string, unknown>) {
  const { supabase, cacheHeaders } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonNoStore({ ok: false, message: "Sign in to continue." }, 401, cacheHeaders);
  }

  const { data, error } = await supabase.rpc(name, args);

  if (error) {
    const missing = missingSeasonSql(error);
    return jsonNoStore(
      { ok: false, message: missing ? MEMBER_UNAVAILABLE : "Something went wrong. Try again.", needsSql: missing },
      missing ? 503 : 500,
      cacheHeaders,
    );
  }

  const body = data && typeof data === "object" ? (data as { ok?: boolean; message?: string }) : {};

  if (!body.ok) {
    return jsonNoStore(
      { ok: false, ...(data && typeof data === "object" ? data : {}), message: body.message || "Something went wrong. Try again." },
      400,
      cacheHeaders,
    );
  }

  return jsonNoStore(data, 200, cacheHeaders);
}

export function textValue(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function scalarValue(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return textValue(value);
}

export function stringList(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

export function baselineEntry(body: Record<string, unknown>) {
  return {
    ldl_value: scalarValue(body.ldlValue),
    ldl_unit: textValue(body.ldlUnit),
    measured_on: textValue(body.measuredOn),
    source: textValue(body.source),
    ldl_method: textValue(body.ldlMethod),
    tg_value: scalarValue(body.tgValue),
    tg_unit: textValue(body.tgUnit),
  };
}

export async function readJson(request: Request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
