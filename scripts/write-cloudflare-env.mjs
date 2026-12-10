import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const keys = [
  "ADMIN_NOTIFY_EMAIL",
  "ANTHROPIC_API_KEY",
  "ANTHROPIC_MODEL",
  "CRON_SECRET",
  "NEXT_PUBLIC_APP_ENV",
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "NEXT_PUBLIC_SUPABASE_URL",
  "REMINDER_FROM_EMAIL",
  "RESEND_API_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
];

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const names = [];
const lines = [];

for (const key of keys) {
  const value = process.env[key];

  if (typeof value === "string" && value.length > 0) {
    names.push(key);
    lines.push(`${key}=${JSON.stringify(value)}`);
  }
}

if (lines.length > 0) {
  writeFileSync(path.join(root, ".env.production"), `${lines.join("\n")}\n`);
}

console.log(`Cloudflare build env names: ${names.join(", ") || "(none)"}`);
