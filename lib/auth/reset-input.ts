const USERNAME = /^[A-Za-z0-9_]{3,20}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseResetIdentifier(
  input: unknown,
): { ok: true; value: string } | { ok: false; message: string } {
  const value = typeof input === "string" ? input.trim() : "";

  if (value.includes("@")) {
    const email = value.toLowerCase();

    if (!EMAIL.test(email) || email.length > 254) {
      return { ok: false, message: "Enter the email on your account." };
    }

    return { ok: true, value: email };
  }

  if (!USERNAME.test(value)) {
    return { ok: false, message: "Enter the email or username on your account." };
  }

  return { ok: true, value };
}

export function parseNewPassword(input: {
  password?: unknown;
  confirm?: unknown;
}): { ok: true; value: string } | { ok: false; message: string } {
  const password = typeof input.password === "string" ? input.password : "";
  const confirm = typeof input.confirm === "string" ? input.confirm : "";

  if (password.length < 8 || password.length > 72) {
    return { ok: false, message: "Use at least 8 characters." };
  }

  if (password !== confirm) {
    return { ok: false, message: "Those passwords do not match." };
  }

  return { ok: true, value: password };
}
