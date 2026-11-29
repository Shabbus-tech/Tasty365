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
