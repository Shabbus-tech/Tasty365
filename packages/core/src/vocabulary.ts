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
  'mustard',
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

/** Indian regional cuisines, shown first in onboarding. */
export const INDIAN_CUISINES = [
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
  'goan',
  'kashmiri',
  'assamese',
  'odia',
] as const;

export const INTERNATIONAL_CUISINES = [
  'italian',
  'mediterranean',
  'middle_eastern',
  'mexican',
  'asian',
  'chinese',
  'japanese',
  'thai',
  'korean',
  'american',
  'continental',
  'french',
  'greek',
  'indian_fusion',
] as const;

export const CUISINES = [...INDIAN_CUISINES, ...INTERNATIONAL_CUISINES, 'other'] as const;
export type Cuisine = (typeof CUISINES)[number];

export const COOKING_TIME_PREFERENCES = ['under_15', 'under_30', 'under_60', 'any'] as const;
export type CookingTimePreference = (typeof COOKING_TIME_PREFERENCES)[number];

/** Cost bands instead of exact rupees: prices vary too much by city and season. */
export const BUDGET_BANDS = ['low', 'medium', 'high'] as const;
export type BudgetBand = (typeof BUDGET_BANDS)[number];

/** Food focus areas. General cooking guidance only — never medical targets (docs/AI_RULES.md). */
export const GOALS = [
  'balanced_eating',
  'higher_protein',
  'more_vegetables',
  'portion_awareness',
  'more_fibre',
  'less_added_sugar',
  'weight_management',
  'meal_planning',
  'general_wellness',
] as const;
export type Goal = (typeof GOALS)[number];

/**
 * The user's main food focus, asked first at sign-up. It is the user's own aim; recipes
 * are matched by published nutrition rules and never promise an outcome (AI_RULES §9).
 */
export const FOOD_FOCUSES = ['lose_weight', 'gain_weight', 'healthy', 'tasty'] as const;
export type FoodFocus = (typeof FOOD_FOCUSES)[number];

/** Kind of dish, for browsing (e.g. a "Salads" collection). */
export const DISH_TYPES = ['salad', 'soup', 'main', 'breakfast', 'snack', 'side', 'rice', 'dal', 'curry', 'smoothie'] as const;
export type DishType = (typeof DISH_TYPES)[number];

/** Non-veg sub-filters; derived from ingredients (see ingredients.json "protein"). */
export const NON_VEG_PROTEINS = ['egg', 'chicken', 'mutton', 'beef', 'fish', 'prawn'] as const;
export type NonVegProtein = (typeof NON_VEG_PROTEINS)[number];

export const COOKING_SKILLS = ['beginner', 'intermediate', 'advanced'] as const;
export type CookingSkill = (typeof COOKING_SKILLS)[number];

export const KITCHEN_EQUIPMENT = [
  'gas_stove',
  'induction',
  'microwave',
  'oven',
  'air_fryer',
  'pressure_cooker',
  'mixer_grinder',
  'rice_cooker',
] as const;
export type KitchenEquipment = (typeof KITCHEN_EQUIPMENT)[number];

export const SPICE_LEVELS = ['mild', 'medium', 'spicy', 'very_spicy'] as const;
export type SpiceLevel = (typeof SPICE_LEVELS)[number];

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** Hand-set lifestyle tags. "Quick" and "budget-friendly" are derived, not set. */
export const LIFESTYLE_TAGS = ['one_pot', 'meal_prep', 'beginner_friendly', 'family', 'tiffin'] as const;
export type LifestyleTag = (typeof LIFESTYLE_TAGS)[number];
