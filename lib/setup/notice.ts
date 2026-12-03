export const MEMBER_UNAVAILABLE = "This isn't available right now.";

/** Paste-this-file instructions stay on admin screens, and only outside live. */
export function adminSetupNotice(message: string) {
  return process.env.NEXT_PUBLIC_APP_ENV === "live" ? MEMBER_UNAVAILABLE : message;
}
