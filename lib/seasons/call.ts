import "server-only";

import type { User } from "@supabase/supabase-js";

import { jsonNoStore } from "@/lib/http/respond";
import { missingSeasonFullSql, missingSeasonSql, SEASONS_FULL_SQL_MESSAGE } from "@/lib/seasons/types";
import { SEASONS_VISIBLE } from "@/lib/seasons/visible";
import { MEMBER_UNAVAILABLE, adminSetupNotice } from "@/lib/setup/notice";
import { createClient } from "@/lib/supabase/server";

const STAFF_SEASON_RPCS = new Set(["create_season", "staff_clear_season_outlier"]);

const LEAVE_SEASON_SQL_MESSAGE =
  "Leaving a season needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261206163500_leave_season.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try again. Safe to re-run.";

export async function callSeason(
  name: string,
  args: Record<string, unknown>,
  onSuccess?: (body: Record<string, unknown>, user: User) => Promise<Record<string, unknown> | void>,
) {
  if (!SEASONS_VISIBLE && !STAFF_SEASON_RPCS.has(name)) {
    return jsonNoStore({ ok: false, message: "Not found." }, 404);
  }

  const { supabase, cacheHeaders } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonNoStore({ ok: false, message: "Sign in to continue." }, 401, cacheHeaders);
  }

  const { data, error } = await supabase.rpc(name, args);

  if (error) {
    const detail = `${error.message ?? ""} ${"details" in error ? String(error.details ?? "") : ""} ${"hint" in error ? String(error.hint ?? "") : ""}`;
    const missingFunction =
      error.code === "PGRST202" || error.code === "42883" || /Could not find the function|does not exist/i.test(detail);
    const leaving = name === "leave_season" && missingFunction;
    const full = !leaving && missingSeasonFullSql(error);
    const missing = leaving || full || missingSeasonSql(error);
    const message = leaving
      ? adminSetupNotice(LEAVE_SEASON_SQL_MESSAGE)
      : full
        ? adminSetupNotice(SEASONS_FULL_SQL_MESSAGE)
        : missing
          ? MEMBER_UNAVAILABLE
          : "Something went wrong. Try again.";
    return jsonNoStore({ ok: false, message, needsSql: missing }, missing ? 503 : 500, cacheHeaders);
  }

  const body = data && typeof data === "object" ? (data as Record<string, unknown>) : {};

  if (!body.ok) {
    return jsonNoStore(
      { ok: false, ...body, message: typeof body.message === "string" && body.message ? body.message : "Something went wrong. Try again." },
      400,
      cacheHeaders,
    );
  }

  const extra = onSuccess ? await onSuccess(body, user) : undefined;
  return jsonNoStore({ ...body, ...(extra ?? {}) }, 200, cacheHeaders);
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

export function lipidEntry(body: Record<string, unknown>) {
  const panel = Array.isArray(body.panel)
    ? body.panel.flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const row = item as Record<string, unknown>;
        const metric = textValue(row.metric);
        const value = scalarValue(row.value);
        const unit = textValue(row.unit);
        if (!metric || !value || !unit) return [];
        return [{ metric, value, unit }];
      })
    : [];

  return {
    marker: textValue(body.marker) === "apob" ? "apob" : "ldl",
    value: scalarValue(body.value),
    unit: textValue(body.unit),
    measured_on: textValue(body.measuredOn),
    source: textValue(body.source),
    ldl_method: textValue(body.ldlMethod),
    tg_value: scalarValue(body.tgValue),
    tg_unit: textValue(body.tgUnit),
    ...(panel.length > 0 ? { panel } : {}),
  };
}

export function bpEntry(body: Record<string, unknown>) {
  const days = Array.isArray(body.days)
    ? body.days.flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const day = item as Record<string, unknown>;
        const measuredOn = textValue(day.measuredOn);
        const systolic = scalarValue(day.systolic);
        const diastolic = scalarValue(day.diastolic);
        if (!measuredOn || !systolic || !diastolic) return [];
        return [{ measured_on: measuredOn, systolic, diastolic }];
      })
    : [];

  return {
    systolic: scalarValue(body.systolic),
    diastolic: scalarValue(body.diastolic),
    ...(days.length > 0 ? { days } : {}),
  };
}

export function sharedEntry(body: Record<string, unknown>) {
  return {
    meds: stringList(body.meds),
    personal_goal: textValue(body.personalGoal),
    mission_ids: stringList(body.missionIds),
  };
}

const SEASON_PRIVACY_SQL_MESSAGE =
  "Keeping a season entry off the public board needs one more SQL file. Paste the whole file cp-app/supabase/migrations/20261206180000_season_privacy.sql into the testing project (id starts with mwxc and ends with kiyv), click Run with nothing highlighted, then try again. Safe to re-run. Until that file is in place, checking the private box will not sign you up.";

/** Returns an error response when a private season entry cannot be saved. Null means public, or the private flag is stored. */
export async function saveSeasonPrivacy(slug: string, keepPrivate: boolean) {
  if (!SEASONS_VISIBLE) {
    return jsonNoStore({ ok: false, message: "Not found." }, 404);
  }

  if (!keepPrivate) return null;

  const { supabase, cacheHeaders } = await createClient();
  const { data, error } = await supabase.rpc("apply_season_privacy", { p_slug: slug, p_keep: true });

  if (error) {
    const detail = `${error.message ?? ""} ${"details" in error ? String(error.details ?? "") : ""} ${"hint" in error ? String(error.hint ?? "") : ""}`;
    const missing =
      error.code === "PGRST202" ||
      error.code === "42883" ||
      error.code === "42703" ||
      /Could not find the function|does not exist|keep_private/i.test(detail);
    return jsonNoStore(
      {
        ok: false,
        message: missing ? adminSetupNotice(SEASON_PRIVACY_SQL_MESSAGE) : "Something went wrong. Try again.",
        needsSql: missing,
      },
      missing ? 503 : 500,
      cacheHeaders,
    );
  }

  const body = data && typeof data === "object" ? (data as Record<string, unknown>) : {};
  if (body.ok === false) {
    return jsonNoStore(
      {
        ok: false,
        message: typeof body.message === "string" && body.message ? body.message : "Something went wrong. Try again.",
      },
      400,
      cacheHeaders,
    );
  }

  return null;
}

export async function readJson(request: Request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
