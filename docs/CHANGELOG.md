# Changelog

## Phase 1 — Foundation

- pnpm + Turborepo monorepo with `apps/web` (Next.js 16), `apps/mobile` (Expo SDK 58), `packages/core`, `packages/design`.
- Design tokens from the blueprint palette, shared by web (CSS variables + Tailwind) and mobile; WCAG AA contrast tests.
- `@tasty365/core`: brand config, diet/allergen/cuisine/meal/goal vocabularies (adds Jain, eggetarian, sesame), `checkSuitability` diet + allergy filter that fails closed on unreviewed allergens, shared navigation.
- Web: responsive shell (desktop top nav, phone bottom tabs), home layout with veg/non-veg pick cards, placeholder pages for all sections plus privacy and terms.
- Mobile: native tab navigation (SF Symbols / Material icons), matching home layout, placeholder screens, Saved under Profile, Android edge-to-edge insets; EAS build profiles; Expo web target disabled.
- CI: lint, typecheck, tests, web build, Android + iOS bundle.
- Docs: spec (converted from PDF with agreed decisions), architecture, database plan, design system, roadmap, testing, AI rules.
