import { pacificDateTime } from "@/lib/events/time";
import { zipPoint } from "@/lib/events/zip";
import { eventRpc } from "@/lib/events/call";
import { jsonNoStore } from "@/lib/http/respond";

export async function POST(request: Request) {
  const record = await readBody(request);
  const date = typeof record.date === "string" ? record.date : "";
  const time = typeof record.time === "string" ? record.time : "";
  const startsAt = pacificDateTime(date, time);
  const zip = typeof record.zip === "string" ? record.zip.trim() : "";
  const point = /^[0-9]{5}$/.test(zip) ? zipPoint(zip) : null;

  if (!startsAt) {
    return jsonNoStore({ ok: false, message: "Choose a date and time." }, 400);
  }

  if (!point) {
    return jsonNoStore({ ok: false, message: "Use a US zip code so the event can be placed." }, 400);
  }

  const missionId = typeof record.missionId === "string" && record.missionId ? record.missionId : null;
  const free = record.free !== false;
  const cost = typeof record.cost === "string" ? record.cost.trim() : "";
  const dollars = cost ? Number(cost) : null;
  const costCents = dollars === null ? null : Math.round(dollars * 100);

  if (!free && dollars !== null && (!Number.isFinite(dollars) || dollars < 0 || costCents === null || costCents > 100000)) {
    return jsonNoStore({ ok: false, message: "Check the cost." }, 400);
  }

  return eventRpc("suggest_event", {
    p_name: typeof record.name === "string" ? record.name : "",
    p_starts_at: startsAt,
    p_address: typeof record.address === "string" ? record.address : "",
    p_zip: zip,
    p_latitude: point.latitude,
    p_longitude: point.longitude,
    p_description: typeof record.description === "string" ? record.description : "",
    p_event_type: typeof record.eventType === "string" ? record.eventType : "",
    p_mission_id: missionId,
    p_is_free: free,
    p_cost_cents: free ? null : costCents,
    p_official_url: typeof record.officialUrl === "string" ? record.officialUrl : "",
    p_recurrence: typeof record.recurrence === "string" ? record.recurrence : "none",
  });
}

async function readBody(request: Request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
