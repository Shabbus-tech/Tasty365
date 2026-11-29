# Supabase

Database schema, security rules (RLS) and tests for Tasty365.

## Apply to your Supabase project

Either:
- **Dashboard:** open SQL Editor, paste each file in `migrations/` in order (oldest first), run. Each new phase may add a file; run only the new ones.
- **CLI:** `npx supabase link --project-ref <ref>` then `npx supabase db push`.

## Auth settings (Dashboard → Authentication)

Users can sign in two ways from the same email:
- **Tap the link** in the email (works with Supabase's default emails, no setup). The link
  only works on the device and browser where sign-in was started.
- **Type the code** from the email. This needs the email templates to show `{{ .Token }}`,
  and Supabase only allows editing templates once **custom SMTP** is set up (step 6).

### Required now: redirect URLs

**Authentication → URL Configuration → Redirect URLs**, add:
- `http://localhost:3000/auth/callback` (local web development)
- `tasty365://auth/callback` (Android/iOS app)
- `exp://**` (testing in Expo Go)
- later, your live web address, e.g. `https://<your-site>/auth/callback`

Set **Site URL** to the live web address once deployed.

### Later, with custom SMTP: show the code in emails

1. **Authentication → Emails → Templates** (older dashboards: Authentication → Email Templates).
2. Open **Magic Link** (sent to existing users). Subject: `Your Tasty365 sign-in code`.
   Replace the message body with the contents of `email-templates/sign-in-code.html`. Save.
3. Open **Confirm signup** (sent to brand-new users) and do the same. Save.
4. **Authentication → Sign In / Providers → Email:** enabled.
5. Keep `{{ .ConfirmationURL }}` in the template too if you want the link to keep working.
6. **Custom SMTP is required before launch:** Supabase's built-in sender only emails members
   of your Supabase team and is heavily rate-limited. Recommended: Resend with your own
   domain (Authentication → Emails → Set up SMTP).

## Test locally

```bash
pnpm test:db
```

Spins up a throwaway PostgreSQL (needs PostgreSQL 15+ server binaries), installs a
stand-in for Supabase's `auth` schema and default grants (`tests/auth_stub.sql`),
applies every migration and runs `tests/*.test.sql`.
