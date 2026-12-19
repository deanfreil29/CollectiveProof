import { isAtLeast18, parseDobInput } from "@/lib/auth/age";
import { parseEmail } from "@/lib/auth/email";

const USERNAME = /^[A-Za-z0-9_]{3,20}$/;

export function parseUsername(value: unknown): FieldParse<string> {
  const username = typeof value === "string" ? value.trim() : "";

  if (!USERNAME.test(username)) {
    return {
      ok: false,
      field: "username",
      message: "Use 3 to 20 letters, numbers, or underscores.",
    };
  }

  return { ok: true, value: username };
}

export type SignupField = "username" | "email" | "password" | "dateOfBirth";

export type SignupValues = {
  username: string;
  email: string;
  password: string;
  dateOfBirth: string;
  leaderboardOptOut: boolean;
};

export function asCheckbox(value: unknown) {
  return value === true || value === "true" || value === "on" || value === "1" || value === "yes";
}

export type FieldParse<T> =
  | { ok: true; value: T }
  | { ok: false; field?: SignupField; message: string };

function dateOfBirthMessage(value: string): string | null {
  const iso = parseDobInput(value);

  if (!iso || iso < "1900-01-01") {
    return "Enter your date of birth. Collective Proof is for adults 18 and older.";
  }

  if (!isAtLeast18(iso)) {
    return "You must be 18 or older to join.";
  }

  return null;
}

export function parseSignup(input: {
  username?: unknown;
  email?: unknown;
  password?: unknown;
  dateOfBirth?: unknown;
  leaderboardOptOut?: unknown;
}): FieldParse<SignupValues> {
  const username = parseUsername(input.username);

  if (!username.ok) {
    return { ok: false, field: username.field, message: username.message };
  }

  const email = parseEmail(input.email);

  if (!email.ok) {
    return { ok: false, field: "email", message: email.message };
  }

  const password = typeof input.password === "string" ? input.password : "";

  if (password.length < 8 || password.length > 72) {
    return { ok: false, field: "password", message: "Use at least 8 characters." };
  }

  const dateOfBirth = typeof input.dateOfBirth === "string" ? input.dateOfBirth : "";
  const isoDate = parseDobInput(dateOfBirth);
  const dateMessage = dateOfBirthMessage(dateOfBirth);

  if (dateMessage || !isoDate) {
    return { ok: false, field: "dateOfBirth", message: dateMessage ?? "Enter your date of birth. Collective Proof is for adults 18 and older." };
  }

  return {
    ok: true,
    value: {
      username: username.value,
      email: email.value,
      password,
      dateOfBirth: isoDate,
      leaderboardOptOut: asCheckbox(input.leaderboardOptOut),
    },
  };
}

export function parseLogin(input: { identifier?: unknown; password?: unknown }):
  | { ok: true; value: { identifier: string; password: string } }
  | { ok: false; message: string } {
  const identifier = typeof input.identifier === "string" ? input.identifier.trim() : "";
  const password = typeof input.password === "string" ? input.password : "";

  if (!identifier || !password || identifier.length > 254 || password.length > 72) {
    return { ok: false, message: "Enter your email or username, and your password." };
  }

  return { ok: true, value: { identifier, password } };
}
