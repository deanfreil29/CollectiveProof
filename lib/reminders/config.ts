import "server-only";

/** Reminder email + cron. See docs/reminders.md for Da Ma setup. */

export const REMINDER_SQL_FILE = "cp-app/supabase/migrations/20261202120000_engagement_belonging.sql";

export const REMINDER_SQL_MESSAGE =
  "Reminders that send need one SQL file on the testing project (id starts with mwxc and ends with kiyv). Paste the whole file cp-app/supabase/migrations/20261202120000_engagement_belonging.sql into the SQL editor, click Run with nothing highlighted, then refresh.";

export function reminderMailReady() {
  return Boolean(process.env.RESEND_API_KEY?.trim() && reminderFromAddress());
}

export function reminderFromAddress() {
  return process.env.REMINDER_FROM_EMAIL?.trim() || process.env.RESEND_FROM_EMAIL?.trim() || "";
}

export function reminderCronSecret() {
  return process.env.CRON_SECRET?.trim() || "";
}

export function siteOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (configured) {
    return configured.replace(/\/$/, "");
  }

  if (process.env.NEXT_PUBLIC_APP_ENV === "live") {
    return "https://collectiveproof.com";
  }

  return "http://127.0.0.1:3000";
}

export function reminderNeeds() {
  const needs: string[] = [];

  if (!process.env.RESEND_API_KEY?.trim()) {
    needs.push("RESEND_API_KEY");
  }

  if (!reminderFromAddress()) {
    needs.push("REMINDER_FROM_EMAIL");
  }

  if (!process.env.CRON_SECRET?.trim()) {
    needs.push("CRON_SECRET");
  }

  return needs;
}
