# Database

Status: `profiles`, `user_roles`, `has_role()` and `delete_my_account()` are **implemented** (`supabase/migrations/20261129000000_profiles.sql`, tested by `pnpm test:db`). Recipe tables arrive in Phase 3. Columns below marked ✅ exist.

All tables get primary keys, foreign keys, indexes on lookup columns, `created_at`/`updated_at` timestamps, check constraints for enum-like fields, and **Row Level Security**. Admin roles are enforced server-side.

## Core tables (from the blueprint, with agreed changes)

| Table | Key columns | Notes |
|---|---|---|
| ✅ `profiles` | id (= auth user), display_name, diet, cuisines[], goals[], allergies[], custom_allergies[], disliked_ingredients[] (free text until the ingredient table exists), cooking_time, budget, household_size, allergy_data_consent_at, onboarding_completed_at | Created by sign-up trigger. Owner-only RLS (select/update; column-level grants). Allergies require consent timestamp. |
| ✅ `saved_recipes` | user_id, recipe_slug | Own rows only (select/insert/delete). |
| ✅ `cooked_log` | user_id, recipe_slug, cooked_on, rating | North Star. One entry per recipe per day; rating editable. Own rows only. |
| `recipes` *(deferred, D17)* | id, slug, title, description, image_url, diet, cuisine, meal_types[], prep/cook/total_time, difficulty, servings, cost_band, status, source, review_status | Public read when `status = 'published'`. |
| `ingredients` | id, name, canonical_name, category, food_composition_ref, allergen_tags[] |  |
| `recipe_ingredients` | recipe_id, ingredient_id, quantity, unit, grams, preparation_note, optional | `grams` is the normalised quantity used by the nutrition engine. |
| `recipe_nutrition` | recipe_id, serving_size_g, calories, protein, carbohydrates, fat, fibre, sugar, sodium, saturated_fat, data_source, calculation_version, is_estimate | Calculated, never AI-generated. |
| `recipe_allergens` | recipe_id, allergen, reviewed_by, reviewed_at | Unreviewed ⇒ shown to users with allergies with a warning. |
| `recipe_steps` | recipe_id, step_number, instruction, image_url, estimated_duration | |
| `tags`, `recipe_tags` | | Health and lifestyle tags. |
| `saved_recipes` | user_id, recipe_id | Owner-only. |
| ✅ `meal_plan_entries` | user_id, plan_date, meal_type, recipe_slug, servings | Owner-only; one row per recipe per slot; only servings editable. Household sharing later. |
| ✅ `grocery_items` | user_id, week_start (Monday), item_key (ingredient id or `custom-…`), custom_label, checked | Stores ticks and custom items only; the list is computed from the plan (D21). Owner-only. |
| `recipe_feedback` | user_id, recipe_id, rating, cooked_at, feedback | Feeds the "recipes cooked" North Star. |
| ✅ `subscriptions` | user_id, plan, status, store, product_id, expires_at, will_renew, last_event_id/at | Read-own; written only by `apply_revenuecat_event()` (service role). `is_premium()` = active/grace/cancelled/billing-issue and not expired. |
| ✅ `subscription_events` | id (RevenueCat event id), user_id, event_type, payload | Server-only audit log; makes webhooks idempotent. |
| ✅ `premium_waitlist` | user_id, plan, source | Own row only. |

Free-plan limits are RLS insert policies: `saved_recipes` (≤ 10 unless premium) and `meal_plan_entries` (plan_date ≤ today + 2 in India time unless premium).
| `daily_recommendations` | user_id (nullable for global picks), date, recipe_id, slot, algorithm_version | Keeps picks stable for the day. |
| `user_activity` | user_id, event_type, recipe_id, metadata | Or delegate to PostHog. |
| ✅ `user_roles` | user_id, role (admin/editor) | Read-own only; written by operators. `has_role()` for server-side checks. |

## app_settings (free testing period)

Single-row table (`id = true`). `everyone_premium` makes `is_premium()` true for every user, lifting
the free-plan limits during the testing period. Readable by `anon` and `authenticated` (the apps use
it to unlock features); no write grants, so it can only be changed from the dashboard / SQL Editor.

## Profile preferences added in onboarding v2

`profiles.cooking_skill` (`beginner|intermediate|advanced`, nullable), `profiles.kitchen_equipment`
(text[] of `gas_stove, induction, microwave, oven, air_fryer, pressure_cooker, mixer_grinder,
rice_cooker`, default `{}`), `profiles.spice_level` (`mild|medium|spicy|very_spicy`, nullable).
`profiles.food_focus` (`lose_weight|gain_weight|healthy|tasty`, nullable; migration `20261205000000_food_focus.sql`): the main focus asked at sign-up, used only to rank picks.
`profiles.diets` and `profiles.food_focuses` (text arrays, migration `20261206000000_multi_select_diet_focus.sql`): the multi-select answers. The CHECK constraints keep the values to the vocabulary and stop lose and gain weight being chosen together. `diet` still holds the widest chosen diet, and `food_focus` the first focus, for older app versions.

Migration `20261207000000_remove_jain_diet.sql` removes `jain` from the `diet` and `diets` CHECK lists (D34) and switches existing Jain answers to `vegetarian`. **Apply it to the live Supabase project** (SQL editor or `supabase db push`); until then the app reads any stored `jain` as vegetarian.

Migration `20261208000000_grocery_amounts.sql` adds an optional `amount` column to `grocery_items` (the user's own "2 kg" for an item; 1–40 characters, trimmed) and lets the owner insert and update it. Row-level security is unchanged (owner-only), and item names stay read-only. **Apply it to the live Supabase project** (SQL editor or `supabase db push`); until then, changing an amount shows "Could not save that amount" and everything else works.

Migration `20261209000000_recipe_collections.sql` adds `recipe_collections` (id, name, owner) and `recipe_collection_items` (collection, recipe). A collection groups **saved** recipes: each item references `saved_recipes`, so unsaving a recipe takes it out of every collection, and collections can never hold more than the user's plan lets them save. Names are 1–40 characters, trimmed, and unique per person regardless of case; at most 50 collections each. Both tables are owner-only (row-level security), only the name can be changed, and deleting a collection keeps its recipes saved. Tests: `supabase/tests/recipe_collections.test.sql`. **Apply it to the live Supabase project**; until then the Saved page shows "Could not load your collections" and everything else works.

Migration `20261210000000_household_members.sql` adds `household_members`: family profiles (name or nickname, diets, allergies, custom allergies, dislikes, an `included` switch). Owner-only (row-level security), at most 12 per account, names unique per account regardless of case. Allergy data needs `allergy_data_consent_at`, given by the account holder on the member's behalf (the same CHECK rule as `profiles`). Diet and allergen lists match `USER_DIETS` and `ALLERGENS` (sync-tested). The app loads members with the profile and applies every included member's diet and allergies as hard filters (`checkSuitability`). Tests: `supabase/tests/household_members.test.sql`. **Apply it to the live Supabase project**; until then the Family section saves nothing ("Could not save") and everything else works, because a missing table reads as no family.

Migration `20261211000000_food_diary.sql` adds `food_diary_entries`: what someone logged as eaten — a date, a meal (breakfast, lunch, dinner, snack) and either a recipe slug with servings (0.25–10) or a short typed note (1–80 characters), never both. Owner-only (row-level security), at most 40 entries a day (`food_diary_day_count`), dates from 2020 to tomorrow in India. Only servings can be changed after logging. Nutrition totals are calculated in the app from the recipes' derived nutrition (`core/diary.ts`); typed notes are never counted. Tests: `supabase/tests/food_diary.test.sql`. **Apply it to the live Supabase project**; until then the diary says it isn't switched on yet and everything else works.
