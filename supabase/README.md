# Supabase

Database schema, security rules (RLS) and tests for Tasty365.

## Apply to your Supabase project

Either:
- **Dashboard:** open SQL Editor, paste each file in `migrations/` in order, run.
- **CLI:** `npx supabase link --project-ref <ref>` then `npx supabase db push`.

## Auth settings (Dashboard → Authentication)

The apps sign people in with a **6-digit code typed into the app**, not a link. Supabase's
default emails contain only a link, so the emails must be changed to show the code.
`{{ .Token }}` is the placeholder Supabase replaces with the code.

1. **Authentication → Emails → Templates** (older dashboards: Authentication → Email Templates).
2. Open **Magic Link** (sent to existing users). Subject: `Your Tasty365 sign-in code`.
   Replace the message body with the contents of `email-templates/sign-in-code.html`. Save.
3. Open **Confirm signup** (sent to brand-new users) and do the same. Save.
4. **Authentication → Sign In / Providers → Email:** enabled.
5. **URL Configuration:** Site URL = the web app's URL; add `tasty365://` as a redirect URL.
6. Before launch, configure a custom SMTP provider (the built-in sender is rate-limited and
   meant for testing).

## Test locally

```bash
pnpm test:db
```

Spins up a throwaway PostgreSQL (needs PostgreSQL 15+ server binaries), installs a
stand-in for Supabase's `auth` schema and default grants (`tests/auth_stub.sql`),
applies every migration and runs `tests/*.test.sql`.
