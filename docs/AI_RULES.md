# AI, nutrition and health safety rules

These rules apply to all code, content and AI features. They are not optional.

## Nutrition
1. **AI never produces nutrition values.** Nutrition is calculated by the nutrition engine from ingredient grams × food composition data (IFCT 2017 first, USDA fallback).
2. Store `data_source` and `calculation_version` with every nutrition record; recalculate when either changes.
3. Unmapped or uncertain ingredients ⇒ mark the result as an **estimate** and show that label to users.
4. Always show serving size alongside values.

## Allergies and diet
5. Every recipe list, search result, recommendation, meal plan and AI suggestion passes through `checkSuitability` (`packages/core`).
6. Recipes containing a user's allergens (derived from ingredients, plus custom allergies matched to ingredient names) are never shown. Recipes whose allergens haven't been checked by a person are shown to users with allergies **only with a clear warning** on the recipe and above lists (changed Dec 2026 — previously hidden, which left allergy users with no recipes).
7. AI-generated or modified recipes are re-checked against the user's constraints before display.

## Health claims
8. Health tags must come from measurable rules (e.g. "high protein" = protein ≥ a defined threshold per serving), defined in code with tests.
9. No diagnosis, treatment or outcome claims ("cures", "heals", "for diabetes", "weight loss"). The product gives general cooking guidance, not medical advice. Keep within FSSAI and ASCI guidance on health claims. A user may name their own aim at sign-up ("Lose weight", "Gain weight"); the app then matches recipes by published nutrition rules and describes the food ("Lighter meal: 320 kcal, 15 g protein"), never promising a result. Recipe titles, tags, collections and reasons never use weight wording (tested). No calorie targets.
10. Do not collect sensitive health data unless a feature genuinely needs it, and then only with explicit consent (DPDP Act 2023).

## AI integration
11. AI calls run **server-side only**; keys never ship in web or mobile bundles.
12. Prefer recommending existing verified recipes over generating new ones.
13. Structured output validated against a schema; reject and retry or fall back on invalid output.
14. Rate limits, per-user usage limits, and logging (without storing unnecessary personal data).

## Honesty
15. Never present placeholder, sample or unverified functionality as complete or validated.
