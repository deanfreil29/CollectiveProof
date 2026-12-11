import "server-only";

import { challengeName } from "@/lib/missions/names";
import { upcomingNearby } from "@/lib/events/present";
import { emptyLocalBoard, type EventRecurrence, type EventType, type LocalBoard, type LocalEvent } from "@/lib/events/types";
import { zipPoint } from "@/lib/events/zip";
import { createClient } from "@/lib/supabase/server";

export async function loadLocalEvents(): Promise<LocalBoard> {
  try {
    return await loadLocalEventsBoard();
  } catch (error) {
    console.error("local events could not be loaded", error);
    return emptyLocalBoard();
  }
}

async function loadLocalEventsBoard(): Promise<LocalBoard> {
  const { supabase } = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return emptyLocalBoard();
  }

  const { data: profile } = await supabase.from("profiles").select("zip_code").eq("id", user.id).maybeSingle();
  const zip = typeof profile?.zip_code === "string" && /^[0-9]{5}$/.test(profile.zip_code) ? profile.zip_code : null;
  const point = zip ? zipPoint(zip) : null;
  const { data, error } = await supabase.rpc("nearby_events", {
    p_latitude: point?.latitude ?? null,
    p_longitude: point?.longitude ?? null,
  });

  if (missingLocalSql(error)) {
    return { ...emptyLocalBoard(), zip, placed: Boolean(point), needsSql: true };
  }

  const body = (data ?? {}) as { ok?: boolean; events?: unknown };

  if (error || body.ok === false) {
    return { ...emptyLocalBoard(), zip, placed: Boolean(point) };
  }

  const events = asArray(body.events).flatMap(asEvent);
  return {
    zip,
    placed: Boolean(point),
    needsSql: false,
    events,
    upcomingCount: upcomingNearby(events).length,
  };
}

function missingLocalSql(error: { code?: string; message?: string } | null) {
  if (!error) {
    return false;
  }

  return error.code === "PGRST202" || /nearby_events|Could not find the function/i.test(error.message ?? "");
}

function asArray(value: unknown) {
  return Array.isArray(value) ? value : [];
}

function asEvent(value: unknown): LocalEvent[] {
  if (!value || typeof value !== "object") {
    return [];
  }

  const row = value as Record<string, unknown>;
  const eventType = row.eventType;
  const recurrence = row.recurrence;
  const status = row.status;
  const myStatus = row.myStatus;

  if (typeof row.id !== "string" || typeof row.name !== "string" || typeof row.startsAt !== "string") {
    return [];
  }

  if (!isEventType(eventType) || !isRecurrence(recurrence) || (status !== "live" && status !== "pending_review")) {
    return [];
  }

  const missionSlug = textOrNull(row.missionSlug);
  const missionName = textOrNull(row.missionName);

  return [
    {
      id: row.id,
      name: row.name,
      startsAt: row.startsAt,
      address: textOrNull(row.address),
      zip: textOrNull(row.zip),
      description: textOrNull(row.description),
      eventType,
      missionId: textOrNull(row.missionId),
      missionSlug,
      missionName: missionName ? challengeName(missionName, missionSlug) : null,
      conditions: asArray(row.conditions).filter((item): item is string => typeof item === "string"),
      isFree: row.isFree !== false,
      costCents: asNumber(row.costCents),
      officialUrl: textOrNull(row.officialUrl),
      recurrence,
      status,
      distanceMiles: asNumber(row.distanceMiles),
      goingCount: asNumber(row.goingCount) ?? 0,
      myStatus: myStatus === "going" || myStatus === "went" ? myStatus : null,
      mine: row.mine === true,
    },
  ];
}

function isEventType(value: unknown): value is EventType {
  return value === "run" || value === "walking_group" || value === "food_fair" || value === "bp_screening" || value === "other";
}

function isRecurrence(value: unknown): value is EventRecurrence {
  return value === "none" || value === "weekly" || value === "monthly";
}

function textOrNull(value: unknown) {
  return typeof value === "string" && value.trim() ? value : null;
}

function asNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
    return Number(value);
  }

  return null;
}
