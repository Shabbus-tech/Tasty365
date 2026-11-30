import { matchingTerms, type MatchableIngredient } from './match';
import type { Allergen, RecipeDiet, UserDiet } from './vocabulary';

/** Which recipe diets each user diet may be shown. Jain additionally needs `jainFriendly`. */
const ALLOWED: Record<UserDiet, readonly RecipeDiet[]> = {
  vegan: ['vegan'],
  jain: ['vegan', 'vegetarian'],
  vegetarian: ['vegan', 'vegetarian'],
  eggetarian: ['vegan', 'vegetarian', 'egg'],
  pescatarian: ['vegan', 'vegetarian', 'egg', 'pescatarian'],
  non_vegetarian: ['vegan', 'vegetarian', 'egg', 'pescatarian', 'non_vegetarian'],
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
  diet: UserDiet;
  allergies: readonly Allergen[];
  /**
   * True when the user listed allergies outside our allergen vocabulary (e.g. mustard).
   * These cannot be matched automatically, so unreviewed recipes stay hidden and the
   * recipe page must tell the user to check ingredients themselves.
   */
  hasCustomAllergies?: boolean;
  /** Custom allergies as typed (e.g. "coconut"); recipes with a matching ingredient are never shown. */
  customAllergies?: readonly string[];
  dislikedIngredientIds: readonly string[];
}

export type ExclusionReason = 'diet' | 'jain' | 'allergen' | 'custom_allergen' | 'allergens_unreviewed' | 'disliked_ingredient';

export type Suitability = { ok: true } | { ok: false; reason: ExclusionReason };

/**
 * Hard filter applied before any ranking or recommendation. Safety rules:
 * - a recipe outside the user's diet is never shown;
 * - a recipe containing any of the user's allergens is never shown, including custom
 *   allergies that match an ingredient name or alias;
 * - a user with any allergy (listed or custom) never sees a recipe whose allergens are
 *   unreviewed (fail closed).
 */
export function checkSuitability(recipe: RecipeSafetyFacts, user: UserConstraints): Suitability {
  if (!ALLOWED[user.diet].includes(recipe.diet)) return { ok: false, reason: 'diet' };
  if (user.diet === 'jain' && !recipe.jainFriendly) return { ok: false, reason: 'jain' };
  if (user.customAllergies?.length && matchingTerms(recipe.ingredients ?? [], user.customAllergies).length > 0) {
    return { ok: false, reason: 'custom_allergen' };
  }
  if (user.allergies.length > 0 || user.hasCustomAllergies) {
    if (!recipe.allergensReviewed) return { ok: false, reason: 'allergens_unreviewed' };
    if (recipe.allergens.some((a) => user.allergies.includes(a))) return { ok: false, reason: 'allergen' };
  }
  if (recipe.ingredientIds.some((id) => user.dislikedIngredientIds.includes(id))) {
    return { ok: false, reason: 'disliked_ingredient' };
  }
  return { ok: true };
}

export const isSuitable = (recipe: RecipeSafetyFacts, user: UserConstraints) =>
  checkSuitability(recipe, user).ok;

/** Veg/non-veg badge shown on cards, following the familiar Indian green/red mark. */
export function vegMark(diet: RecipeDiet): 'veg' | 'non_veg' {
  return diet === 'vegan' || diet === 'vegetarian' ? 'veg' : 'non_veg';
}
