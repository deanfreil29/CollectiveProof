import "server-only";

import { REMINDER_SQL_MESSAGE, reminderMailReady, reminderNeeds } from "@/lib/reminders/config";
import { sendReminderEmail, type ReminderTarget } from "@/lib/reminders/send";
import { createAdminClient } from "@/lib/supabase/admin";

type DueBody = {
  ok?: boolean;
  message?: string;
  members?: ReminderTarget[];
};

export async function runDueReminders(now = new Date()) {
  const needs = reminderNeeds();

  if (!reminderMailReady()) {
    return {
      ok: false as const,
      configured: false as const,
      needs,
      message:
        "Reminder email is not configured. Add RESEND_API_KEY and REMINDER_FROM_EMAIL, then set CRON_SECRET for the hourly job.",
      sent: 0,
      skipped: 0,
      failed: 0,
    };
  }

  const supabase = createAdminClient();
  const local = localParts(now, "America/Los_Angeles");
  const { data, error } = await supabase.rpc("due_reminders", {
    p_local_date: local.date,
    p_hhmm: local.hhmm,
  });

  if (error) {
    const missing =
      error.code === "PGRST202" ||
      error.message.includes("due_reminders") ||
      error.message.includes("reminder_sends");
    return {
      ok: false as const,
      configured: true as const,
      needs: missing ? [REMINDER_SQL_MESSAGE] : needs,
      message: missing ? REMINDER_SQL_MESSAGE : "Could not load due reminders.",
      sent: 0,
      skipped: 0,
      failed: 0,
    };
  }

  const body = (data ?? {}) as DueBody;

  if (!body.ok) {
    return {
      ok: false as const,
      configured: true as const,
      needs,
      message: body.message || "Could not load due reminders.",
      sent: 0,
      skipped: 0,
      failed: 0,
    };
  }

  const members = Array.isArray(body.members) ? body.members : [];
  let sent = 0;
  let skipped = 0;
  let failed = 0;

  for (const member of members) {
    if (!member?.memberId || !member.email || !member.reminder) {
      skipped += 1;
      continue;
    }

    const result = await sendReminderEmail({
      memberId: member.memberId,
      email: member.email,
      reminder: member.reminder,
      timezone: member.timezone || "America/Los_Angeles",
      missionSlug: member.missionSlug || null,
      missionName: member.missionName || null,
    });

    if (!result.ok) {
      if (result.skipped) {
        skipped += 1;
      } else {
        failed += 1;
      }
      continue;
    }

    await supabase.rpc("record_reminder_send", {
      p_member_id: member.memberId,
      p_local_date: local.date,
      p_hhmm: local.hhmm,
      p_channel: "email",
      p_mission_slug: member.missionSlug || null,
    });
    sent += 1;
  }

  return {
    ok: true as const,
    configured: true as const,
    needs: [] as string[],
    message: `Checked ${members.length} member${members.length === 1 ? "" : "s"} for ${local.hhmm} ${local.date}.`,
    sent,
    skipped,
    failed,
  };
}

function localParts(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const read = (type: string) => parts.find((part) => part.type === type)?.value || "";
  const year = read("year");
  const month = read("month");
  const day = read("day");
  const hour = read("hour");
  // Match on the hour so a once-per-hour cron still hits :00–:59 saved times in that hour.
  return {
    date: `${year}-${month}-${day}`,
    hhmm: `${hour}:00`,
    hour,
  };
}
