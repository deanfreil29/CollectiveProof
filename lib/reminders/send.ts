import "server-only";

import { reminderFromAddress, reminderMailReady, siteOrigin } from "@/lib/reminders/config";

export type ReminderTarget = {
  memberId: string;
  email: string;
  reminder: string;
  timezone: string;
  missionSlug: string | null;
  missionName: string | null;
};

export async function sendReminderEmail(target: ReminderTarget) {
  if (!reminderMailReady()) {
    return { ok: false as const, skipped: true as const, message: "Email is not configured." };
  }

  const key = process.env.RESEND_API_KEY!.trim();
  const from = reminderFromAddress();
  const href = target.missionSlug
    ? `${siteOrigin()}/missions/${target.missionSlug}`
    : `${siteOrigin()}/missions`;
  const challenge = target.missionName?.trim() || "your challenge";
  const subject = "Done today?";
  const text = [
    `Time for ${challenge}.`,
    "",
    "Open Collective Proof and tap Done today when you finish.",
    href,
    "",
    "You can change or turn off this reminder in the app.",
  ].join("\n");
  const html = `
    <p style="font-size:18px;line-height:1.5;color:#111">Time for <strong>${escapeHtml(challenge)}</strong>.</p>
    <p style="font-size:17px;line-height:1.5;color:#222">Open Collective Proof and tap Done today when you finish.</p>
    <p><a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 18px;background:#0F766E;color:#fff;text-decoration:none;border-radius:10px;font-weight:600">Open challenge</a></p>
    <p style="font-size:14px;color:#555">You can change or turn off this reminder in the app.</p>
  `;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [target.email],
      subject,
      text,
      html,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    return {
      ok: false as const,
      skipped: false as const,
      message: detail.slice(0, 300) || "Resend rejected the email.",
    };
  }

  return { ok: true as const, skipped: false as const };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
