# Testing

Run everything: `pnpm check` (lint + typecheck + unit tests across the monorepo).

| Layer | Tool | Where |
|---|---|---|
| Shared logic | Vitest | `packages/*/src/**/*.test.ts` |
| Web build | `next build` | CI |
| Mobile bundle | `expo export` for Android + iOS | CI |
| Web end-to-end | `pnpm --filter web e2e` — Playwright against a simulated Supabase (desktop + phone) | `apps/web/e2e` |
| Mobile end-to-end | Maestro (from Phase 3) | `apps/mobile/.maestro` |
| Database | `pnpm test:db`: migrations + RLS on real PostgreSQL with Supabase auth stand-in | `supabase/tests` |

## Non-negotiable tests

- Diet and allergy filtering (`packages/core/src/diet.test.ts`): every rule, including fail-closed on unreviewed allergens.
- Nutrition engine (Phase 3): unit conversions, aggregation and per-serving maths against hand-calculated reference recipes.
- RLS (Phase 2): a user can never read or write another user's profile, plans, lists or saved recipes.
- Premium (Phase 6): entitlement checked server-side.
- Colour contrast for core token pairs.

## Phase 2 verification

- Unit: 31 core + 10 api + 12 design tests.
- Database: every RLS rule, constraint, consent rule and account deletion asserted on PostgreSQL 16.
- Web: browser run-through against a simulated Supabase (network interception): sign-in with wrong and right code, all onboarding steps incl. consent enforcement, exact saved payload, profile summary, typed-confirmation deletion. (Scripted ad hoc; a committed Playwright suite comes in Phase 3.)

## Phase 3 verification

- Unit: 68 core (incl. nutrition hand-calculation, unit conversion, health-tag thresholds, search/filter/daily picks, personal warnings), 26 content (every recipe compiles; energy sanity check vs macros; derived diet/allergens/Jain for known dishes; allergy users always have recipes; unreviewed ones carry a warning), 15 api, 12 design.
- Database: saved recipes and cooking log RLS, constraints and cascade on account deletion.
- Browser: 9 Playwright tests — daily picks, discover filters/search, recipe page scaling and structured data, cooking mode, save → Saved → cooked with rating, allergy/diet warnings and hiding, sitemap.

## Phase 4 verification

- Unit: planner/grocery/share/fill logic (core 84 tests), grocery list across all real recipes (content 28), planner and grocery api (api 26).
- Database: planner and grocery RLS, constraints, column grants and cascade.
- Browser: 17 Playwright tests incl. planning, servings, removal, fill week, WhatsApp text, picker safety, grocery amounts, ticks, custom items.

## Phase 5 verification

- Unit: every scoring rule, safety as a hard filter even for saved/high-scoring recipes, stability, refresh cycling, pin invalidation, day-to-day variety, personalised week fill (core 101); real-library checks (content 30); api 28.
- Browser: 20 Playwright tests incl. reasons shown, refresh persists across reload, vegetarian week stays vegetarian.

## Phase 6 verification

- Database: free limits (10 saves, today + 2), Premium bypass, users can't grant themselves Premium or call the webhook function, event idempotency, out-of-order events, cancellation keeps Premium until expiry, expiry/past-dated rows, anonymous/unknown users ignored, cascade.
- Unit: plans and limits (core), entitlement mirroring, limit-aware errors, waitlist, webhook auth/validation/retry (api).
- Browser: 35 Playwright tests incl. Premium page and waitlist, 11th-save paywall, locked planner days and fill, nutrition-filter lock, Premium user without locks.

## Not yet verified

- **Against a real Supabase project** — needs the founder's project URL and key.
- Mobile apps compile for Android and iOS but have **not yet run on a device or simulator** (needs Expo Go or a dev build on a phone).
