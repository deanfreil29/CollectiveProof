# Collective Proof

Mobile-first app for adults lowering blood pressure and cholesterol.

The product spec is `Product_Spec.md` in the parent folder.

## Run it

```bash
cd cp-app
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Keep the TESTING Supabase project in `.env.local`. Never put live keys there.

## Supabase

Create two projects, for example `collective-proof-testing` and `collective-proof-live`.

In each project's SQL editor, run the files in `supabase/migrations/` in filename order, once each. Click Run with nothing highlighted. Safe to re-run.

Paste the testing project's API values into `cp-app/.env.local`. Paste the live project's values into Cloudflare only (Workers → Settings → Variables and secrets, and the same names again under Workers Builds). Use the same variable names:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_APP_ENV` (`testing` locally, `live` in Cloudflare production)

The anon key is safe to expose. The service role key stays on the server. Never give it, or `ANTHROPIC_API_KEY`, a `NEXT_PUBLIC_` prefix.

In the **live** Supabase project, set Authentication → URL configuration:

- Site URL: `https://collectiveproof.com`
- Redirect URLs: `https://collectiveproof.com/**` and `https://collective-proof.<your-subdomain>.workers.dev/**` until the custom domain is attached

## Deploy (GitHub → Cloudflare)

This app is a Next.js Worker via OpenNext, not a static Pages site.

1. Push this repo to GitHub (`deanfreil29/CollectiveProof`).
2. In Cloudflare: Workers & Pages → Create → Import a git repository → connect that repo.
3. Production branch: `main`. Worker name in the dashboard must stay `collectiveproofapp` (same as `wrangler.jsonc`).
4. Build command: `node scripts/cf-build.mjs`
5. Deploy command: `npx opennextjs-cloudflare deploy -- --keep-vars`
6. Set **Build** variables and **Runtime** variables (same names in both places). `NEXT_PUBLIC_*` must exist at build time.

Public / build (live project values):

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_APP_ENV` | `live` |
| `NEXT_PUBLIC_SITE_URL` | `https://collectiveproof.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | live project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | live anon key |

Secrets (runtime, and also as build secrets if a page reads them at compile time):

| Name | Purpose |
| --- | --- |
| `SUPABASE_SERVICE_ROLE_KEY` | server writes that bypass RLS |
| `ANTHROPIC_API_KEY` | hold reviews that tell people to change a prescription |
| `RESEND_API_KEY` | reminder and notice email |
| `REMINDER_FROM_EMAIL` | verified Resend from address |
| `CRON_SECRET` | long random string; Worker cron sends it as `Authorization: Bearer` |
| `ADMIN_NOTIFY_EMAIL` | optional; experiment proposal notices |
| `CF_WEB_ANALYTICS_TOKEN` | optional; Cloudflare Web Analytics site token. Leave empty until privacy copy is approved. In the dashboard choose **Enable with JS snippet installation**, not automatic injection. |

7. Workers → Settings → Triggers: cron `5 * * * *` is already in `wrangler.jsonc`.
8. Add the custom domain `collectiveproof.com` on the Worker.
9. Disconnect any old Vercel project so it does not keep deploying or sending a second reminder cron.

`npm run deploy` from this folder also works after `npx wrangler login`, and `--keep-vars` leaves dashboard secrets in place.

The site stays out of search indexes (`robots.ts` and the root layout) until medical copy is approved.

Seeded challenges are drafts. Members cannot read that medical copy until it is approved.
