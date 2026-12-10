import "server-only";

import { escapeHtml, sendEmail } from "@/lib/email/send";
import { siteOrigin } from "@/lib/reminders/config";

export type ReminderTarget = {
  memberId: string;
  email: string;
  reminder: string;
  timezone: string;
  missionSlug: string | null;
  missionName: string | null;
};

export async function sendReminderEmail(target: ReminderTarget) {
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

  return sendEmail({ to: [target.email], subject, text, html });
}
