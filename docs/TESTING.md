# Testing

Run everything: `pnpm check` (lint + typecheck + unit tests across the monorepo).

| Layer | Tool | Where |
|---|---|---|
| Shared logic | Vitest | `packages/*/src/**/*.test.ts` |
| Web build | `next build` | CI |
| Mobile bundle | `expo export` for Android + iOS | CI |
| Web end-to-end | Playwright (from Phase 2) | `apps/web/e2e` |
| Mobile end-to-end | Maestro (from Phase 3) | `apps/mobile/.maestro` |
| Database | pgTAP / Supabase tests for RLS (from Phase 2) | `supabase/tests` |

## Non-negotiable tests

- Diet and allergy filtering (`packages/core/src/diet.test.ts`): every rule, including fail-closed on unreviewed allergens.
- Nutrition engine (Phase 3): unit conversions, aggregation and per-serving maths against hand-calculated reference recipes.
- RLS (Phase 2): a user can never read or write another user's profile, plans, lists or saved recipes.
- Premium (Phase 6): entitlement checked server-side.
- Colour contrast for core token pairs.

## Not yet verified

- Mobile apps have been bundled for Android and iOS but **not yet run on a device or simulator** (requires an Expo dev build or Expo Go on the founder's phone).
