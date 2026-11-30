import { checkSuitability, type UserConstraints } from './diet';
import type { Aisle } from './nutrition';
import type { Recipe } from './recipe';
import type { MealType } from './vocabulary';

export interface CookWithOptions {
  /** Ready in this many minutes or less (prep + cook). */
  maxMinutes?: number;
  mealType?: MealType;
}

export const COOK_WITH_TIMES = [20, 30, 45] as const;

/** Things nearly every kitchen has, so they never count as "missing". */
const PANTRY_AISLES: readonly Aisle[] = ['spices_pantry', 'oils_nuts', 'none'];
const ALWAYS_COUNT = new Set(['peanuts', 'cashews', 'walnuts', 'coconut_milk']); // oils_nuts items you'd actually buy

export const isPantryStaple = (l: Pick<Recipe['ingredients'][number], 'aisle' | 'ingredient'>) =>
  PANTRY_AISLES.includes(l.aisle) && !ALWAYS_COUNT.has(l.ingredient);

export interface CookWithMatch {
  recipe: Recipe;
  /** Main ingredients you have / need (pantry staples and optional garnishes excluded). */
  have: string[];
  missing: string[];
  coverage: number;
}

/**
 * "What can I cook?" — recipes ranked by how many of their main ingredients you have.
 * Safety filter first (diet, allergies); at least one of your ingredients must be used.
 */
export function cookWith(
  recipes: readonly Recipe[],
  haveIds: readonly string[],
  user: UserConstraints | null,
  opts: CookWithOptions = {},
): CookWithMatch[] {
  const have = new Set(haveIds);
  if (!have.size) return [];
  return recipes
    .filter((r) => !user || checkSuitability(r, user).ok)
    .filter((r) => (!opts.maxMinutes || r.totalMinutes <= opts.maxMinutes) && (!opts.mealType || r.mealTypes.includes(opts.mealType)))
    .map((recipe) => {
      const main = [...new Map(recipe.ingredients.filter((l) => !l.optional && !isPantryStaple(l)).map((l) => [l.ingredient, l.name])).entries()];
      const yes = main.filter(([id]) => have.has(id)).map(([, name]) => name);
      const no = main.filter(([id]) => !have.has(id)).map(([, name]) => name);
      return { recipe, have: yes, missing: no, coverage: main.length ? yes.length / main.length : 0 };
    })
    .filter((m) => m.have.length > 0)
    .sort((a, b) => b.coverage - a.coverage || a.missing.length - b.missing.length || a.recipe.title.localeCompare(b.recipe.title));
}
