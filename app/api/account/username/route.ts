import { accountRpc } from "@/lib/account/rpc";
import { parseUsername } from "@/lib/auth/validators";
import { jsonNoStore } from "@/lib/http/respond";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const parsed = parseUsername(record.username);

  if (!parsed.ok) {
    return jsonNoStore({ ok: false, message: parsed.message }, 400);
  }

  return accountRpc("change_username", { p_username: parsed.value });
}
