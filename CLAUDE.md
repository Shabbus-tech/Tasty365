# Tasty365 — instructions for Claude

Health-first Indian recipe and meal-planning app: web (Next.js) + Android/iOS (Expo) in one pnpm/Turborepo monorepo.

## Read first
- `docs/PROJECT_SPEC.md` — product source of truth (incl. §0 decisions log)
- `docs/ARCHITECTURE.md`, `docs/AI_RULES.md` (nutrition/allergy/health-claim rules — mandatory)
- `apps/web/AGENTS.md` (Next.js 16: read bundled docs before using APIs) and `apps/mobile/AGENTS.md` (Expo SDK 58: check versioned docs; use `npx expo install` for native deps)

## Commands
- `pnpm check` — lint, typecheck, tests (run before declaring work done)
- `pnpm dev:web` — web on http://localhost:3000
- `pnpm dev:mobile` — Expo dev server
- `pnpm --filter web build` — production web build
- `pnpm test:db` — apply migrations + run RLS tests on a throwaway local PostgreSQL
- `pnpm --filter web e2e` — Playwright browser tests against a simulated Supabase (builds the app first)
- Adding recipes or ingredients: see `docs/CONTENT.md`
- Env: `apps/web/.env.local` (`NEXT_PUBLIC_SUPABASE_*`), `apps/mobile/.env` (`EXPO_PUBLIC_SUPABASE_*`); see `.env.example` files

## Rules
- Work one roadmap phase at a time (`docs/ROADMAP.md`); report exactly what was built, tested and left.
- Business rules go in `packages/core` as pure, tested functions — never duplicated in apps.
- Colours/spacing come from `@tasty365/design`; no hard-coded hex values in apps.
- User-facing brand name comes from `brand` in `@tasty365/core` (working name, may change).
- Unbuilt features use the ComingSoon placeholder; never fake data or claim completeness.
- Update `docs/CHANGELOG.md`, `docs/ROADMAP.md` and other docs when decisions or features change.
- Secrets never committed or bundled into clients. Apps only ever get the Supabase anon key. Server-only secrets (`SUPABASE_SERVICE_ROLE_KEY`, `REVENUECAT_WEBHOOK_SECRET`) are used only in `apps/web/src/app/api/**` route handlers.
- Free/Premium limits live in `core/premium.ts` and the premium migration; change both (a sync test enforces it).
- Nutrition, diet, allergens, Jain suitability and health tags are always **derived** by `compileRecipe`; never hand-write them.
- Every schema change: new migration in `supabase/migrations`, RLS on every table, tests in `supabase/tests`, vocabulary sync test must pass.
