# Product audit — December 2026

This audit checks the code against the "UI/UX improvements & product enhancement" brief. It records what already works, what is missing, and the order of work. Stages are ticked off in `CHANGELOG.md` as they ship.

## Current implementation

- **Stack:** a pnpm/Turborepo monorepo.
  - Web: Next.js 16 (App Router, Tailwind 4) on Vercel.
  - Phone app: Expo SDK 58.
  - Backend: Supabase (Postgres with row-level security, email-code and Google sign-in).
  - Shared code: `packages/core` holds the business rules, `packages/content` the recipes and ingredients, `packages/design` the design tokens, and `packages/api` the Supabase calls.
- **Recipes:** 374 TypeScript files compiled by `compileRecipe`. Diet, allergens, nutrition and health tags are worked out from ingredient quantities using USDA data and are never typed by hand. There is no recipe table in the database (decision D17).
- **Images:** 327 openly licensed Wikimedia Commons photos at 800×600, credited on each recipe page (`data/photos.json`). The other 46 recipes show a neutral "Photo coming soon" tile (listed in `docs/PHOTO_GAPS.md`).
- **User data (Supabase, row-level security on every table):**
  - profiles
  - saved and cooked recipes
  - meal-plan entries
  - grocery items
  - subscriptions and waitlist
  - contact messages
  - testing period

## Working today

| Area | Working |
|---|---|
| Home | Greeting by time of day; search; category circles; Today's plate (personal picks with reasons, "something else", plate order by time of day); recipe rows ordered by time of day; planner banner; seasons and festivals; shortcuts |
| What can I cook | Pick ingredients (search with emoji); results ranked by match; missing ingredients listed; time and meal filters; safe for the user's diet and allergies |
| Discover | Search; Veg/Vegan/Non-veg with egg/chicken/mutton/fish/prawn; dish types; collapsible Filters panel (meal, time, collections, health goals, cuisine, difficulty); filters kept in the URL; result count; clear filters; no-results message |
| Recipe page | Photo with credit; time, servings, kcal, difficulty, cost, equipment; ingredients that scale with servings and metric/cup units; nutrition panel (kcal, protein, carbs, fat, saturated fat, fibre, sugar, sodium, with estimate notes); balance score; numbered steps that name their ingredients and amounts, with per-step timers and cooking words explained; tips; substitutions; allergens; personal warnings; save; add to planner; mark cooked; cook's menu in Indian languages; Recipe JSON-LD; Open Graph |
| Cook mode | One step at a time, large text, previous/next, progress, timers, ingredients for the step |
| Planner | Seven days × breakfast, lunch, snack and dinner; add, move, swap, remove; servings per meal; "Fill empty slots" (Premium) using the recommender; WhatsApp menu in Indian languages |
| Grocery | Built from the week's plan; duplicates merged; grouped by aisle; tick off; manual items; WhatsApp share |
| Saved | Grid of saved recipes; sign-in prompt; empty state |
| Profile | All preference fields; journey (cooking log, streaks, milestones); delete account |
| Premium | Plans, limits and paywall in place; RevenueCat webhook; testing period gives everyone Premium for now |
| SEO | Titles and descriptions on every page; sitemap; robots (private pages disallowed); Recipe JSON-LD; Open Graph |

## Missing or weak against the brief

**Recipe cards**
- Cards don't show cuisine or protein.
- There is no save button on the card.
- Thumbnails use different aspect ratios on different pages.
- The emoji fallback looks unfinished.
- There is no list of recipes that still need a photo.

**Discover**
- No sorting.
- No "load more": all matching recipes render at once (up to 374).
- Active filters aren't shown as removable chips.
- The no-results message gives no way forward.

**Recipe page**
- No share button.
- No print view.
- No similar recipes.
- "Add to grocery list" exists (ingredients section) but sends one request per ingredient and allows duplicates.
- No step photos. None exist, and we won't fake them.

**Planner**
- "Fill empty slots" exists but doesn't present itself as "Generate my weekly plan".
- No regenerate-week action.
- No daily or weekly nutrition totals.
- No ingredient-reuse scoring.
- Budget and cooking time are used for ranking only.

**Grocery**
- The empty state is a single line.
- Quantities can't be edited.
- Ticked items aren't moved into a separate "bought" group.
- There is no price data, so we show no cost estimate. We won't invent prices.

**Saved**
- No collections, search or sort.
- No recently viewed or recently cooked lists.

**Profile**
- One long list of fields.
- No family profiles.
- No notification preferences.
- No data export.
- The subscription section shows the testing period.

**Not built yet** (all built since: food diary and Ask in stage 8, family profiles in stage 7)
- Food diary.
- Family profiles.
- "Ask Tasty365" assistant. Built without a live AI provider: no provider, key or budget has been chosen, and AI_RULES §15 forbids presenting it as AI. It answers from the recipe database behind a provider interface, so an AI provider can be added later.

**Jain:** the brief lists Jain, but the founder had it removed on 7 Dec 2026 (D34). It stays removed unless the founder asks for it back.

**Most popular sort:** no popularity data exists yet. Saves are private per user. This needs an aggregate-only database function before it can be offered honestly.

## Technical issues

- Discover renders every match at once. Load-more fixes the main cost.
- The 46 recipes without a photo need real photos. A neutral fallback is used meanwhile, and `docs/PHOTO_GAPS.md` lists them.
- The phone app lags the website on newer screens (planner generation, saved collections).

## Database changes needed (later stages)

Each change gets its own migration, with row-level security and tests:

| Stage | Change |
|---|---|
| Saved collections | `recipe_collections` and `recipe_collection_items`, owner-only (done: `20261209000000_recipe_collections`) |
| Grocery amounts | `amount` column on `grocery_items` (done: `20261208000000_grocery_amounts`) |
| Recently viewed | Stays on the device; no table needed (done) |
| Food diary | `food_diary_entries` (date, meal, recipe slug or typed note, servings), owner-only, 40 a day (done: `20261211000000_food_diary`) |
| Family profiles | `household_members` (name, diets, allergies, dislikes, included switch), owner-only (done: `20261210000000_household_members`) |
| Notification preferences | Columns on `profiles` — not added: the app sends no notifications yet, so a settings screen would control nothing |
| Popular sort | A security-definer function that returns save counts per recipe only, never who saved what |

## Order of work

1. Recipe cards and images.
2. Discover: sort, load more, filter chips.
3. Recipe page: share, print, similar recipes, add to grocery.
4. Planner: generate or regenerate the week, nutrition totals, ingredient reuse.
5. Grocery: empty state, editable quantities, bought section.
6. Saved: search, sort, recently viewed, collections.
7. Profile: sections, export, subscription; then family profiles.
8. Food diary, then the "Ask Tasty365" assistant: a provider-agnostic interface answered from the recipe database first, with AI calls kept optional and capped.
