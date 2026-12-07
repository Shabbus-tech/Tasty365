import { isPantryStaple } from './cook-with';
import { isVegDiet } from './discover';
import type { Recipe } from './recipe';

/** Main ingredients of a recipe: not optional, not a pantry staple (salt, spices, oil). */
const mainIngredients = (r: Recipe) => r.ingredients.filter((l) => !l.optional && !isPantryStaple(l));

/**
 * Recipes like this one, for "You might also like". Never crosses the veg / non-veg line, so a
 * vegetarian page only ever suggests vegetarian dishes. Scored on dish type, cuisine, meal and
 * shared main ingredients; ties go to the title so the result is stable.
 */
export function similarRecipes(recipe: Recipe, all: readonly Recipe[], count = 4): Recipe[] {
  const veg = isVegDiet(recipe.diet);
  const mine = new Set(mainIngredients(recipe).map((l) => l.ingredient));
  // The heaviest main ingredient (rajma in rajma, paneer in palak paneer) matters most.
  // Pulses, grains, dairy and meat outrank vegetables (onion and tomato are in everything).
  const star = (r: Recipe) =>
    [...mainIngredients(r)].sort((a, b) => Number(a.aisle === 'vegetables') - Number(b.aisle === 'vegetables') || (b.grams ?? 0) - (a.grams ?? 0))[0]?.ingredient;
  const myStar = star(recipe);
  const score = (r: Recipe) => {
    let s = 0;
    if (r.dishType && r.dishType === recipe.dishType) s += 3;
    if (r.cuisine === recipe.cuisine) s += 2;
    if (r.mealTypes.some((m) => recipe.mealTypes.includes(m))) s += 1;
    if (myStar && mainIngredients(r).some((l) => l.ingredient === myStar)) s += 5;
    if (r.proteins.some((p) => recipe.proteins.includes(p))) s += 2;
    s += Math.min(3, mainIngredients(r).filter((l) => mine.has(l.ingredient)).length) * 1.5;
    return s;
  };
  return all
    .filter((r) => r.slug !== recipe.slug && isVegDiet(r.diet) === veg)
    .map((r) => ({ r, s: score(r) }))
    .filter((x) => x.s >= 3)
    .sort((a, b) => b.s - a.s || a.r.title.localeCompare(b.r.title))
    .slice(0, count)
    .map((x) => x.r);
}
