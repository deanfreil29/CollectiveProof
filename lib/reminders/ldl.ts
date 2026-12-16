import "server-only";

import { escapeHtml, sendEmail } from "@/lib/email/send";
import { siteOrigin } from "@/lib/reminders/config";
import { createAdminClient } from "@/lib/supabase/admin";

type DueBody = {
  ok?: boolean;
  message?: string;
  members?: { memberId?: string; email?: string; lastMeasuredOn?: string }[];
};

export async function runDueLdlRetests(now = new Date()) {
  const local = localParts(now, "America/Los_Angeles");

  if (local.hour !== "09") {
    return { ok: true as const, sent: 0, skipped: 0, failed: 0, message: "LDL retest emails send at 9 a.m. Pacific." };
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("due_ldl_retests", { p_local_date: local.date });

  if (error) {
    if (
      error.code === "PGRST202" ||
      /due_ldl_retests|ldl_retest_reminder|Could not find the function/i.test(error.message)
    ) {
      return { ok: true as const, sent: 0, skipped: 0, failed: 0, message: "LDL retest SQL is not pasted yet." };
    }

    return { ok: false as const, sent: 0, skipped: 0, failed: 0, message: "Could not load LDL retest reminders." };
  }

  const body = (data ?? {}) as DueBody;

  if (!body.ok) {
    return {
      ok: false as const,
      sent: 0,
      skipped: 0,
      failed: 0,
      message: body.message || "Could not load LDL retest reminders.",
    };
  }

  const members = Array.isArray(body.members) ? body.members : [];
  let sent = 0;
  let skipped = 0;
  let failed = 0;

  for (const member of members) {
    if (!member?.memberId || !member.email) {
      skipped += 1;
      continue;
    }

    const result = await sendLdlRetestEmail(member.email, member.lastMeasuredOn);

    if (!result.ok) {
      if (result.skipped) {
        skipped += 1;
      } else {
        failed += 1;
      }
      continue;
    }

    await supabase.rpc("record_ldl_retest_reminder", {
      p_member_id: member.memberId,
      p_local_date: local.date,
    });
    sent += 1;
  }

  return {
    ok: true as const,
    sent,
    skipped,
    failed,
    message: `Checked ${members.length} member${members.length === 1 ? "" : "s"} for LDL retest mail.`,
  };
}

async function sendLdlRetestEmail(email: string, lastMeasuredOn?: string) {
  const href = `${siteOrigin()}/missions`;
  const when = lastMeasuredOn ? ` Your last LDL or ApoB reading here was on ${lastMeasuredOn}.` : "";
  const subject = "Time to check on an LDL retest?";
  const text = [
    `A reminder from Collective Proof.${when}`,
    "",
    "Many people recheck LDL about every three months. Ask your clinician when you are due.",
    "",
    "Log a new panel on your dashboard when you have it:",
    href,
    "",
    "Turn this off in Settings whenever you want.",
  ].join("\n");
  const html = `
    <p style="font-size:18px;line-height:1.5;color:#111">A reminder from Collective Proof.${escapeHtml(when)}</p>
    <p style="font-size:17px;line-height:1.5;color:#222">Many people recheck LDL about every three months. Ask your clinician when you are due.</p>
    <p><a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 18px;background:#5c6756;color:#fff;text-decoration:none;border-radius:10px;font-weight:600">Open dashboard</a></p>
    <p style="font-size:14px;color:#555">Turn this off in Settings whenever you want.</p>
  `;

  return sendEmail({ to: [email], subject, text, html });
}

function localParts(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const read = (type: string) => parts.find((part) => part.type === type)?.value || "";
  return {
    date: `${read("year")}-${read("month")}-${read("day")}`,
    hour: read("hour"),
  };
}
