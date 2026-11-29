# Changelog

## Phase 2 — Accounts and onboarding

- **Rebrand to white and royal blue** (primary `#2448C4`, secondary `#4169E1`); all text colours pass WCAG AA (contrast tests extended).
- **Database** (`supabase/migrations`): `profiles` (auto-created on sign-up), `user_roles`, `has_role()`, `delete_my_account()`. RLS owner-only access; column-level update grants; CHECK constraints mirror the app vocabularies; allergy data requires a consent timestamp (DPDP).
- **Database tests** (`pnpm test:db`): migrations + RLS verified on a real PostgreSQL with a Supabase auth stand-in. Caught and fixed two permission bugs (default grants allowing DELETE; column revoke ineffective under a table grant).
- **@tasty365/core**: profile schema (zod), onboarding steps, labels, row mapping, consent handling; custom allergies now also trigger fail-closed filtering; test that app vocabularies match database constraints.
- **@tasty365/api** (new): Supabase config, email-code sign-in, sign-out, profile load/save, account deletion, friendly error messages.
- **Web**: `/login` (email → code), 5-step `/onboarding` (also used to edit), `/profile` with preferences, sign-out and typed-confirmation account deletion; draft privacy policy and terms; fixed a stale-state redirect caused by Next.js keeping hidden pages mounted.
- **Mobile**: account context, sign-in modal, onboarding screen, profile tab with preferences, sign-out and account deletion; session stored on device and refreshed only in the foreground.
- **CI**: database tests added; GitHub Actions updated off deprecated Node 20.

## Phase 1 — Foundation

- pnpm + Turborepo monorepo with `apps/web` (Next.js 16), `apps/mobile` (Expo SDK 58), `packages/core`, `packages/design`.
- Design tokens from the blueprint palette, shared by web (CSS variables + Tailwind) and mobile; WCAG AA contrast tests.
- `@tasty365/core`: brand config, diet/allergen/cuisine/meal/goal vocabularies (adds Jain, eggetarian, sesame), `checkSuitability` diet + allergy filter that fails closed on unreviewed allergens, shared navigation.
- Web: responsive shell (desktop top nav, phone bottom tabs), home layout with veg/non-veg pick cards, placeholder pages for all sections plus privacy and terms.
- Mobile: native tab navigation (SF Symbols / Material icons), matching home layout, placeholder screens, Saved under Profile, Android edge-to-edge insets; EAS build profiles; Expo web target disabled.
- CI: lint, typecheck, tests, web build, Android + iOS bundle.
- Docs: spec (converted from PDF with agreed decisions), architecture, database plan, design system, roadmap, testing, AI rules.
