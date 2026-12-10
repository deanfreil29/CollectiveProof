import "server-only";

import { reminderFromAddress, reminderMailReady } from "@/lib/reminders/config";

export type EmailMessage = {
  to: string[];
  subject: string;
  text: string;
  html: string;
};

export type EmailResult =
  | { ok: true; skipped: false }
  | { ok: false; skipped: true; message: string }
  | { ok: false; skipped: false; message: string };

export async function sendEmail(message: EmailMessage): Promise<EmailResult> {
  if (!reminderMailReady()) {
    return { ok: false, skipped: true, message: "Email is not configured." };
  }

  const to = message.to.map((address) => address.trim()).filter(Boolean);

  if (to.length === 0) {
    return { ok: false, skipped: true, message: "No email address." };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: reminderFromAddress(),
        to,
        subject: message.subject,
        text: message.text,
        html: message.html,
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      const detail = await response.text();
      return { ok: false, skipped: false, message: detail.slice(0, 300) || "Resend rejected the email." };
    }

    return { ok: true, skipped: false };
  } catch {
    return { ok: false, skipped: false, message: "The email service did not respond." };
  }
}

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
