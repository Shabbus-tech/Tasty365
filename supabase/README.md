# Supabase

Database schema, security rules (RLS) and tests for Tasty365.

## Apply to your Supabase project

Either:
- **Dashboard:** open SQL Editor, paste each file in `migrations/` in order, run.
- **CLI:** `npx supabase link --project-ref <ref>` then `npx supabase db push`.

## Auth settings (Dashboard → Authentication)

1. **Sign In / Providers → Email:** enabled. Keep "Confirm email" on.
2. **Emails → Templates → Magic Link:** include the one-time code so users can type it
   in the app, e.g. `Your Tasty365 code is {{ .Token }}`. (Both the web and mobile apps
   sign in with the code, not a link.)
3. **URL Configuration:** set Site URL to the web app's URL; add `tasty365://` for the
   mobile app.
4. Before launch, configure a custom SMTP provider (Supabase's built-in email is
   rate-limited and meant for testing).

## Test locally

```bash
pnpm test:db
```

Spins up a throwaway PostgreSQL (needs PostgreSQL 15+ server binaries), installs a
stand-in for Supabase's `auth` schema and default grants (`tests/auth_stub.sql`),
applies every migration and runs `tests/*.test.sql`.
