# Adding recipes and ingredients

Recipes and ingredients are code, reviewed in pull requests. Everything that can be
calculated — nutrition, diet type, allergens, Jain suitability, health tags — is derived
automatically. Never type these by hand.

## Add a recipe

1. Create `packages/content/src/recipes/<slug>.ts` (copy an existing one).
2. Use ingredient ids from `packages/content/data/ingredients.json` and units
   `g, ml, tsp, tbsp, cup, katori (150 ml), piece, pinch`. Quantities are **raw** weights.
3. Mark garnishes `optional: true` (excluded from nutrition, still counted for allergens).
4. Add it to the list in `packages/content/src/index.ts`.
5. Run `pnpm check`. Tests fail if an ingredient or unit can't be converted, or if the
   nutrition looks implausible.
6. Leave `review: DRAFT` until it has been cooked and its allergens checked by a person.
   Then set `kitchenTested` / `allergensReviewed` to `true` and `reviewedBy`.

## Add an ingredient

1. Find the food in USDA FoodData Central (SR Legacy) and note its FDC id.
2. Add an entry to `packages/content/data/ingredients.json`: `animal`
   (`none|dairy|egg|fish|shellfish|meat`), `allergens`, `jainExcluded`, and `piece` (a
   USDA portion label or grams) if it is counted in pieces. Add `overrides` with a `note`
   when kitchen measures differ from USDA's.
3. Regenerate the data:
   ```bash
   curl -LO https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip
   unzip FoodData_Central_sr_legacy_food_csv_2018-04.zip -d /tmp/usda
   python3 -I scripts/build-ingredient-data.py /tmp/usda/FoodData_Central_sr_legacy_food_csv_2018-04
   ```
4. Ingredients with no USDA match (paneer, poha) need another licensed source before use.

## Add or replace a recipe photo

Never use photos found through Google Images or other websites: they are copyrighted.
Use your own photos, or freely licensed ones from Wikimedia Commons.

1. Accepted licences: **CC0, public domain, CC BY, CC BY-SA** (any version). Never NC
   (non-commercial) or ND (no derivatives). Avoid photos where people can be recognised.
2. Crop to 4:3, resize to 800×600, save as JPEG without metadata to
   `apps/web/public/recipe-photos/<slug>.jpg`.
3. Add the credit to `packages/content/data/photos.json`: `author` (as named on the file page,
   no email addresses), `license`, `licenseUrl`, and `sourceUrl` (the Commons file page).
   Your own photos: use your name or the brand as author and `CC0` or your chosen licence.
4. Run `pnpm check` — tests verify every photo has a file, an accepted licence and a credit.

## Writing method steps (so anyone can follow them)

Each step should:
- do **one job**, in short sentences (one action per sentence — the app shows each sentence on its own line);
- **name every ingredient** it uses, as it appears in the ingredient list ("the brown rice", "the ground cumin"), so the step can show its exact amounts. A content test fails if a recipe's steps never mention one of its ingredients (`src/step-gaps.ts` lists older recipes still being rewritten; it may only shrink);
- say the **heat** (low / medium / medium-high / high) and the **pan** when it matters;
- give a **time and a cue** for when it's done ("6–7 minutes, until golden outside and no longer pink inside");
- stay under 60 words.

Cooking words like *simmer*, *tadka* or *rest* are explained automatically under the method (`COOKING_TERMS` in `packages/core/src/cooking-terms.ts`); add a term there if a new one appears.
