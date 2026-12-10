# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Collective Proof: a mobile-first PWA for adults lowering blood pressure and cholesterol. The product spec is `../Product_Spec.md` (one folder up). The Seasons feature spec is `docs/seasons-spec-v1.md`.

**Read AGENTS.md first.** This is Next.js 16.4 with React 19.3, and its APIs differ from older versions. Before using a Next API, check `node_modules/next/dist/docs/`. For example, middleware is `proxy.ts` and exports `proxy()`.

## Commands

- `npm run dev`: dev server at http://localhost:3000. Needs `.env.local` (copy `.env.example`). Use the TESTING Supabase project there, never the live one.
- `npm run build` / `npm start`
- `npm run lint`: ESLint 9 flat config (next core-web-vitals and typescript)
- `npm run typecheck`: `tsc --noEmit`
- Tests: there is no test runner. `scripts/` holds plain assertion scripts that Node 24 runs directly with native type stripping:
  - `node scripts/check-age.ts`
  - `node scripts/check-season-rules.mts`
  Add new pure-logic checks the same way. Plain Node can't resolve the `@/` alias, so the checked module and everything it imports must use relative paths. `scripts/` is excluded from tsconfig.

## Architecture

**Stack:** Next App Router, Supabase (Postgres, Auth, RLS) through `@supabase/ssr`, and Tailwind v4 (tokens in `@theme` in `app/globals.css`, plus many hand-written classes such as `.card`, `.btn-primary`, `.stack`). Cloudflare Workers hosts it via OpenNext (`wrangler.jsonc`). `cacheComponents` is off on purpose: member pages show private health data and must stay dynamic.

**Naming:** the code says "missions" and the UI says "challenges". Routes and `lib/missions` use "missions"; user-facing copy says "challenge".

**Supabase clients** (`lib/supabase/`):
- `server.ts` `createClient()` returns `{ supabase, cacheHeaders }`. It uses the anon key with cookies. Pass `cacheHeaders` through to the response.
- `admin.ts` `createAdminClient()` uses the service role key and bypasses RLS. Import it only in server code (`server-only`). Use it sparingly: auth, admin, moderation and readings.
- `browser.ts` is the client-side client. `proxy.ts` refreshes the auth session on every request.

**Business logic lives in Postgres.** Most writes are `security definer` RPC functions defined in `supabase/migrations/`. They return a JSON body shaped like `{ ok, code, message, ... }`. API routes in `app/api/**/route.ts` stay thin. They validate the JSON body and then call a shared helper:
- `lib/missions/rpc.ts` `postRpc()` (missions, reviews)
- `lib/experiments/call.ts` `memberRpc()`, plus similar `call.ts` files in `lib/seasons` and `lib/events`

These helpers check the user, call `supabase.rpc`, and map errors. Every response goes through `jsonNoStore` / `redirectNoStore` in `lib/http/respond.ts`, which sets `private, no-store`.

**Migrations are applied by hand.** There is no Supabase CLI workflow. Each `supabase/migrations/*.sql` file is pasted into the Supabase SQL editor of each project (testing, then live). If a function is missing, PostgREST returns `PGRST202`. The code catches that and shows a "paste this SQL file" message (`SQL_MESSAGE`, `PHASE4_SQL_MESSAGE` and `SEASONS_SQL_MESSAGE` in each feature's `types.ts`). A new migration that adds RPCs needs the same detection and message.

**Feature modules** in `lib/<feature>/` share one layout: `types.ts` (types and SQL messages), `load.ts` (server reads for pages), `present.ts` (formatting), and `call.ts`/`rpc.ts` (writes). Features: missions, readings, reviews, experiments, discussions, learn, seasons, events, admin, moderation, auth.

**Session gating:** `lib/auth/session.ts` `getSessionState()` returns one of `unconfigured | unavailable | anonymous | missing-profile | ready`, and `redirectFor(session, area)` handles routing. The `(shell)` layout (signed-in tabs) and the `admin` layout both gate on it. Roles are `member | moderator | admin`, and `/admin` pages check the role. `(learn)` is public.

**AI moderation:** `lib/moderation/check.ts` calls the Anthropic Messages API with a raw `fetch` (no SDK). The model is `ANTHROPIC_MODEL`, default `claude-haiku-5-5`. It holds back reviews that tell people to change a prescription. Experiment proposals do not use it: every proposal lands in the `/admin` review queue, and `lib/experiments/notify.ts` emails the member (received and decided) and `ADMIN_NOTIFY_EMAIL` through Resend.

**PWA:** the service worker is `public/sw.js` (with `public/offline.html`) and `components/pwa-register.tsx` registers it. `app/manifest.ts`, `robots.ts` and `sitemap.ts` hold the metadata.

## Conventions and constraints

- Medical copy and clinical thresholds are DRAFT until the product owner (a cardiologist) approves them. Seeded challenges stay unreadable until approved. Season thresholds live in the `season_config` table or `lib/seasons/config.ts`, never hard-coded in components.
- Never give the service role key or `ANTHROPIC_API_KEY` a `NEXT_PUBLIC_` prefix.
- `NEXT_PUBLIC_APP_ENV` is `testing` or `live`. Some setup hints show only when it is not `live`.
- Design rules from the specs: tap targets of 44px or more, body text 17–18px, and never color alone to carry meaning.
- `fixtures/*.html` are static layout mockups for reference, not tests.
