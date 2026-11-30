import { eventRpc } from "@/lib/events/call";

export async function POST(request: Request) {
  const record = await readBody(request);
  const zip = typeof record.zip === "string" ? record.zip.trim() : "";

  if (zip !== "" && !/^[0-9]{5}$/.test(zip)) {
    return Response.json({ ok: false, message: "Use a 5-digit US zip code." }, { status: 400 });
  }

  return eventRpc("save_zip", { p_zip: zip });
}

async function readBody(request: Request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
