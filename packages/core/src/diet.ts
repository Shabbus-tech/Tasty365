import { matchingTerms, type MatchableIngredient } from './match';
import type { Allergen, RecipeDiet, UserDiet } from './vocabulary';

/**
 * Which recipe diets each user diet choice shows. Jain additionally needs `jainFriendly`.
 * Eggetarian and pescatarian are vegetarian plus eggs / fish. Non-vegetarian means meat, fish and
 * egg dishes only: users who also want vegetarian food tick Vegetarian as well (several diets
 * can be chosen; the recipes shown are the union).
 */
const ALLOWED: Record<UserDiet, readonly RecipeDiet[]> = {
  vegan: ['vegan'],
  jain: ['vegan', 'vegetarian'],
  vegetarian: ['vegan', 'vegetarian'],
  eggetarian: ['vegan', 'vegetarian', 'egg'],
  pescatarian: ['vegan', 'vegetarian', 'egg', 'pescatarian'],
  non_vegetarian: ['egg', 'pescatarian', 'non_vegetarian'],
  no_preference: ['vegan', 'vegetarian', 'egg', 'pescatarian', 'non_vegetarian'],
};

/** The minimum recipe facts needed to decide whether a user can safely be shown it. */
export interface RecipeSafetyFacts {
  diet: RecipeDiet;
  jainFriendly: boolean;
  allergens: readonly Allergen[];
  /** True only once a human has reviewed the allergen list. */
  allergensReviewed: boolean;
  ingredientIds: readonly string[];
  /** Ingredient names (and aliases) for matching custom allergies. */
  ingredients?: readonly MatchableIngredient[];
}

export interface UserConstraints {
  /** Main diet (for labels and ordering). Used for filtering when `diets` is absent. */
  diet: UserDiet;
  /** Every diet the user chose; recipes matching any of them are shown. */
  diets?: readonly UserDiet[];
  /** Also require Jain-friendly recipes (set when Jain is chosen alongside vegetarian/vegan only). */
  jain?: boolean;
  allergies: readonly Allergen[];
  /**
   * True when the user listed allergies outside our allergen vocabulary (e.g. mustard).
   * Matching by ingredient name can miss things, so the recipe page tells the user to
   * check the ingredients themselves.
   */
  hasCustomAllergies?: boolean;
  /** Custom allergies as typed (e.g. "coconut"); recipes with a matching ingredient are never shown. */
  customAllergies?: readonly string[];
  dislikedIngredientIds: readonly string[];
}

export type ExclusionReason = 'diet' | 'jain' | 'allergen' | 'custom_allergen' | 'disliked_ingredient';

export type Suitability = { ok: true } | { ok: false; reason: ExclusionReason };

/**
 * Hard filter applied before any ranking or recommendation. Safety rules:
 * - a recipe outside the user's diet is never shown;
 * - a recipe containing any of the user's allergens (derived from its ingredients) is never
 *   shown, including custom allergies that match an ingredient name or alias.
 * Recipes whose allergens haven't been checked by the team are shown to users with allergies
 * with a clear warning on the recipe and above lists (spec D9, revised Dec 2026).
 */
export function checkSuitability(recipe: RecipeSafetyFacts, user: UserConstraints): Suitability {
  if (!(user.diets?.length ? user.diets : [user.diet]).some((d) => ALLOWED[d].includes(recipe.diet))) {
    return { ok: false, reason: 'diet' };
  }
  if ((user.jain ?? user.diet === 'jain') && !recipe.jainFriendly) return { ok: false, reason: 'jain' };
  if (user.customAllergies?.length && matchingTerms(recipe.ingredients ?? [], user.customAllergies).length > 0) {
    return { ok: false, reason: 'custom_allergen' };
  }
  // Allergens are derived from the ingredients for every recipe. Recipes not yet checked by the team
  // are shown with a clear warning (spec D9, revised Dec 2026) rather than hidden.
  if (recipe.allergens.some((a) => user.allergies.includes(a))) return { ok: false, reason: 'allergen' };
  if (recipe.ingredientIds.some((id) => user.dislikedIngredientIds.includes(id))) {
    return { ok: false, reason: 'disliked_ingredient' };
  }
  return { ok: true };
}

/** User diets from strictest to widest (order for display; non-vegetarian and no preference last). */
const DIET_ORDER: readonly UserDiet[] = ['vegan', 'jain', 'vegetarian', 'eggetarian', 'pescatarian', 'non_vegetarian', 'no_preference'];

/**
 * Cleans a multi-select diet answer: unique, strictest first; "No preference" stands alone;
 * empty means no preference.
 */
export function normaliseDiets(diets: readonly UserDiet[]): UserDiet[] {
  const set = new Set(diets);
  if (set.size === 0 || set.has('no_preference')) return ['no_preference'];
  return DIET_ORDER.filter((d) => set.has(d));
}

/**
 * The main diet when several are chosen: the widest one (e.g. non-vegetarian for
 * non-vegetarian + vegetarian). Used for labels, the Today's Plate order and the single
 * `diet` column older app versions read.
 */
export function primaryDiet(diets: readonly UserDiet[]): UserDiet {
  const n = normaliseDiets(diets);
  return n[n.length - 1]!;
}

/**
 * Jain rules still apply when Jain is chosen with only vegan/vegetarian alongside it
 * (someone ticking Jain + Vegetarian still avoids onion and garlic). Combined with egg,
 * fish or meat diets the choice is treated as the wider diet.
 */
export function jainRequired(diets: readonly UserDiet[]): boolean {
  const n = normaliseDiets(diets);
  return n.includes('jain') && n.every((d) => d === 'vegan' || d === 'jain' || d === 'vegetarian');
}

/** Recipe diets the user's choices allow (used to favour a mix, never to filter). */
export const allowedRecipeDiets = (d: UserDiet): readonly RecipeDiet[] => ALLOWED[d];

export const isSuitable = (recipe: RecipeSafetyFacts, user: UserConstraints) =>
  checkSuitability(recipe, user).ok;

/** Veg/non-veg badge shown on cards, following the familiar Indian green/red mark. */
export function vegMark(diet: RecipeDiet): 'veg' | 'non_veg' {
  return diet === 'vegan' || diet === 'vegetarian' ? 'veg' : 'non_veg';
}
