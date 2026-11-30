import { publicAuthMessage } from "@/lib/auth/public-error";
import { sendPasswordReset } from "@/lib/auth/password-reset";
import { jsonNoStore } from "@/lib/http/respond";

async function readIdentifier(request: Request): Promise<string | null> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    try {
      const payload = await request.json();
      const record = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
      const value = record.email ?? record.identifier;
      return typeof value === "string" ? value : "";
    } catch {
      return null;
    }
  }

  try {
    const form = await request.formData();
    const value = form.get("email") ?? form.get("identifier");
    return typeof value === "string" ? value : "";
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const identifier = await readIdentifier(request);

  if (identifier === null) {
    return jsonNoStore({ ok: false, message: "Enter the email on your account.", code: "email" }, 400);
  }

  try {
    const result = await sendPasswordReset(identifier);
    const status = result.ok
      ? 200
      : result.code === "email"
        ? 400
        : result.code === "setup" || result.code === "project" || result.code === "migration"
          ? 503
          : result.status === 429
            ? 429
            : 502;

    return jsonNoStore(
      {
        ok: result.ok,
        message: result.message,
        ...(result.code ? { code: result.code } : {}),
      },
      status,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    return jsonNoStore(
      {
        ok: false,
        message: publicAuthMessage(message, "We could not send the reset email. Try again."),
        code: "generic",
      },
      500,
    );
  }
}
