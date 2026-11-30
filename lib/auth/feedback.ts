import type { SignupField } from "@/lib/auth/validators";

const loginMessages = {
  missing: "Enter your email or username, and your password.",
  invalid: "That email, username, or password is incorrect.",
  suspended: "This account is suspended.",
  setup: "Add the Supabase values to cp-app/.env.local, then restart the app.",
  migration: "Run the Phase 1 SQL migration in your Supabase SQL editor, then try again.",
  created: "Your account was created. Log in to continue.",
  generic: "Something went wrong. Try again.",
} as const;

export type LoginErrorCode = keyof typeof loginMessages;

export function loginMessage(code: string | undefined): string | null {
  if (!code) {
    return null;
  }

  if (code in loginMessages) {
    return loginMessages[code as LoginErrorCode];
  }

  return loginMessages.generic;
}

const signupMessages: Record<string, { field?: SignupField; message: string }> = {
  username: { field: "username", message: "Use 3 to 20 letters, numbers, or underscores." },
  email: { field: "email", message: "Enter a valid email address." },
  password: { field: "password", message: "Use at least 8 characters." },
  birth: {
    field: "dateOfBirth",
    message: "Enter your date of birth. Collective Proof is for adults 18 and older.",
  },
  age: { field: "dateOfBirth", message: "You must be 18 or older to join." },
  username_taken: { field: "username", message: "That username is taken." },
  email_taken: { field: "email", message: "An account with this email already exists." },
  migration: {
    message: "Run the Phase 1 SQL migration in your Supabase SQL editor, then try again.",
  },
  generic: { message: "We could not create your account. Try again." },
  setup: {
    message: "Add the Supabase values to cp-app/.env.local, then restart the app.",
  },
};

export function signupFeedback(code: string | undefined): { field?: SignupField; message: string } | null {
  if (!code) {
    return null;
  }

  return signupMessages[code] ?? signupMessages.generic;
}

export function signupErrorCode(field: string | undefined, message: string): string {
  if (field === "dateOfBirth") {
    return message.includes("18 or older") && !message.includes("Enter your date") ? "age" : "birth";
  }

  if (field === "username") {
    return message.includes("taken") ? "username_taken" : "username";
  }

  if (field === "email") {
    return message.includes("already") ? "email_taken" : "email";
  }

  if (field === "password") {
    return "password";
  }

  if (message.includes("SQL migration")) {
    return "migration";
  }

  if (message.includes(".env.local")) {
    return "setup";
  }

  if (message.includes("account was created")) {
    return "created";
  }

  return "generic";
}
