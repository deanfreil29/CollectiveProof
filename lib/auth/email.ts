const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseEmail(value: unknown): { ok: true; value: string } | { ok: false; message: string } {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";

  if (!EMAIL.test(email) || email.length > 254) {
    return { ok: false, message: "Enter a valid email address." };
  }

  return { ok: true, value: email };
}
