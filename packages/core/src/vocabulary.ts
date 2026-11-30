/** Controlled vocabularies from the blueprint (§5, §8) plus agreed India-specific additions. */

/** What a recipe contains, from most to least restrictive. */
export const RECIPE_DIETS = ['vegan', 'vegetarian', 'egg', 'pescatarian', 'non_vegetarian'] as const;
export type RecipeDiet = (typeof RECIPE_DIETS)[number];

/** What a user eats. Jain is vegetarian plus no onion, garlic or root vegetables. */
export const USER_DIETS = [
  'vegan',
  'jain',
  'vegetarian',
  'eggetarian',
  'pescatarian',
  'non_vegetarian',
  'no_preference',
] as const;
export type UserDiet = (typeof USER_DIETS)[number];

export const ALLERGENS = [
  'dairy',
  'peanuts',
  'tree_nuts',
  'eggs',
  'fish',
  'shellfish',
  'soy',
  'gluten',
  'sesame',
] as const;
export type Allergen = (typeof ALLERGENS)[number];

export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export type MealType = (typeof MEAL_TYPES)[number];

/**
 * Health tags must be backed by a measurable rule (see docs/AI_RULES.md) — never
 * outcome or treatment claims. Thresholds live with the nutrition engine (Phase 3).
 */
export const HEALTH_TAGS = [
  'balanced',
  'high_protein',
  'high_fibre',
  'lower_sodium',
  'lower_saturated_fat',
  'lighter_portion',
] as const;
export type HealthTag = (typeof HEALTH_TAGS)[number];

export const CUISINES = [
  'andhra',
  'telangana',
  'tamil',
  'kerala',
  'karnataka',
  'north_indian',
  'bengali',
  'maharashtrian',
  'gujarati',
  'punjabi',
  'indian_fusion',
  'italian',
  'mediterranean',
  'middle_eastern',
  'mexican',
  'asian',
  'american',
  'continental',
  'other',
] as const;
export type Cuisine = (typeof CUISINES)[number];

export const COOKING_TIME_PREFERENCES = ['under_15', 'under_30', 'under_60', 'any'] as const;
export type CookingTimePreference = (typeof COOKING_TIME_PREFERENCES)[number];

/** Cost bands instead of exact rupees: prices vary too much by city and season. */
export const BUDGET_BANDS = ['low', 'medium', 'high'] as const;
export type BudgetBand = (typeof BUDGET_BANDS)[number];

export const GOALS = [
  'balanced_eating',
  'higher_protein',
  'meal_planning',
  'portion_awareness',
  'more_vegetables',
  'general_wellness',
] as const;
export type Goal = (typeof GOALS)[number];

/** Kind of dish, for browsing (e.g. a "Salads" collection). */
export const DISH_TYPES = ['salad', 'soup', 'main', 'breakfast', 'snack', 'side', 'rice', 'dal', 'curry'] as const;
export type DishType = (typeof DISH_TYPES)[number];

/** Non-veg sub-filters; derived from ingredients (see ingredients.json "protein"). */
export const NON_VEG_PROTEINS = ['egg', 'chicken', 'mutton', 'fish', 'prawn'] as const;
export type NonVegProtein = (typeof NON_VEG_PROTEINS)[number];

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** Hand-set lifestyle tags. "Quick" and "budget-friendly" are derived, not set. */
export const LIFESTYLE_TAGS = ['one_pot', 'meal_prep', 'beginner_friendly', 'family', 'tiffin'] as const;
export type LifestyleTag = (typeof LIFESTYLE_TAGS)[number];
