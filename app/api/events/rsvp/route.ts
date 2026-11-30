import { eventRpc } from "@/lib/events/call";

export async function POST(request: Request) {
  const record = await readBody(request);
  const action = record.action;

  if (typeof record.eventId !== "string" || (action !== "going" && action !== "went" && action !== "clear")) {
    return Response.json({ ok: false, message: "That event was not found." }, { status: 400 });
  }

  return eventRpc("set_event_rsvp", {
    p_event_id: record.eventId,
    p_action: action,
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
