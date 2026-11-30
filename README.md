# Collective Proof

Mobile-first app for adults lowering blood pressure and cholesterol. Phase 1 is the foundation: accounts, onboarding, the three-tab shell, and the database.

The product spec is `Product_Spec.md` in the parent folder.

## Run it

```bash
cd cp-app
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Supabase

Create two projects, for example `collective-proof-testing` and `collective-proof-live`.

In each project's SQL editor, run `supabase/migrations/20261123160000_foundation.sql` once.

Paste the testing project's API values into `cp-app/.env.local`. Paste the live project's values into Vercel Production environment variables when you deploy. Use the same variable names:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_APP_ENV` (`testing` or `live`)

The anon key is safe to expose. The service role key stays on the server.

Seeded challenges are drafts. Members cannot read that medical copy until it is approved.
