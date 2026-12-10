# Reminders that send

Members pick a time on a challenge page. Collective Proof stores it on `profiles.reminder_time` (America/Los_Angeles by default).

## What is wired

1. Save/clear time via `/api/reminders` → `set_reminder`.
2. Hourly Worker cron `POST /api/cron/reminders` (Cloudflare trigger `5 * * * *` UTC, Authorization bearer) loads due members and emails them through Resend with a deep link to the active challenge.
3. Browser Notification permission can be requested when saving a reminder (home-screen install). Full wake-the-phone push still needs web-push keys.

## SQL to paste

Paste the whole file once on testing:

`cp-app/supabase/migrations/20261202120000_engagement_belonging.sql`

## Env Da Ma still needs

| Name | Where | Purpose |
| --- | --- | --- |
| `RESEND_API_KEY` | `.env.local` / Cloudflare secrets | Send reminder email |
| `REMINDER_FROM_EMAIL` | same | Verified Resend from address, e.g. `Collective Proof <reminders@yourdomain>` |
| `CRON_SECRET` | same | Bearer token for `/api/cron/reminders` |
| `NEXT_PUBLIC_SITE_URL` | optional | Deep link host; defaults to localhost in testing |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` | later | Home-screen push when you want true background alerts |

Without `RESEND_API_KEY` + from-address, the cron reports what is missing and does not fake sends.

## Local smoke test

```bash
curl -s -H "Authorization: Bearer $CRON_SECRET" http://127.0.0.1:3000/api/cron/reminders
```

## Not in this pass

- Per-challenge reminder times (one time per member)
- Web-push delivery through the service worker
- Streaks / Done-today celebration (skipped on purpose)
