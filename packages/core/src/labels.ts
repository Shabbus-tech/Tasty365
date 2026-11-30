import type {
  Allergen,
  DishType,
  BudgetBand,
  CookingTimePreference,
  Cuisine,
  Goal,
  MealType,
  UserDiet,
  NonVegProtein,
} from './vocabulary';

/** User-facing labels for controlled vocabularies (English; i18n later). */

export const USER_DIET_LABELS: Record<UserDiet, { label: string; hint: string }> = {
  vegetarian: { label: 'Vegetarian', hint: 'No meat, fish or eggs' },
  eggetarian: { label: 'Eggetarian', hint: 'Vegetarian, plus eggs' },
  jain: { label: 'Jain', hint: 'Vegetarian, no onion, garlic or root vegetables' },
  vegan: { label: 'Vegan', hint: 'No animal products, including dairy' },
  pescatarian: { label: 'Pescatarian', hint: 'Vegetarian, plus fish and seafood' },
  non_vegetarian: { label: 'Non-vegetarian', hint: 'Meat, fish, eggs and vegetarian' },
  no_preference: { label: 'No preference', hint: 'Show me everything' },
};

export const ALLERGEN_LABELS: Record<Allergen, string> = {
  dairy: 'Dairy',
  peanuts: 'Peanuts',
  tree_nuts: 'Tree nuts (cashew, almond…)',
  eggs: 'Eggs',
  fish: 'Fish',
  shellfish: 'Shellfish (prawns, crab…)',
  soy: 'Soy',
  gluten: 'Gluten (wheat, maida, rava…)',
  sesame: 'Sesame (til)',
};

export const CUISINE_LABELS: Record<Cuisine, string> = {
  andhra: 'Andhra',
  telangana: 'Telangana',
  tamil: 'Tamil',
  kerala: 'Kerala',
  karnataka: 'Karnataka',
  north_indian: 'North Indian',
  punjabi: 'Punjabi',
  bengali: 'Bengali',
  maharashtrian: 'Maharashtrian',
  gujarati: 'Gujarati',
  indian_fusion: 'Indian fusion',
  italian: 'Italian',
  mediterranean: 'Mediterranean',
  middle_eastern: 'Middle Eastern',
  mexican: 'Mexican',
  asian: 'Asian',
  american: 'American',
  continental: 'Continental',
  other: 'Other cuisines',
};

export const GOAL_LABELS: Record<Goal, string> = {
  balanced_eating: 'Balanced eating',
  higher_protein: 'More protein',
  meal_planning: 'Help planning meals',
  portion_awareness: 'Portion awareness',
  more_vegetables: 'More vegetables',
  general_wellness: 'General wellness',
};

export const COOKING_TIME_LABELS: Record<CookingTimePreference, string> = {
  under_15: 'Under 15 minutes',
  under_30: 'Under 30 minutes',
  under_60: 'Under an hour',
  any: 'Time is not an issue',
};

export const BUDGET_LABELS: Record<BudgetBand, { label: string; hint: string }> = {
  low: { label: '₹ Budget', hint: 'Everyday, economical ingredients' },
  medium: { label: '₹₹ Moderate', hint: 'A mix of everyday and premium' },
  high: { label: '₹₹₹ Flexible', hint: 'Happy to use premium ingredients' },
};

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snacks',
};

export const NON_VEG_PROTEIN_LABELS: Record<NonVegProtein, string> = {
  egg: 'Egg',
  chicken: 'Chicken',
  mutton: 'Mutton',
  fish: 'Fish',
  prawn: 'Prawn',
};

export const DISH_TYPE_LABELS: Record<DishType, string> = {
  salad: 'Salads',
  soup: 'Soups',
  main: 'Mains',
  breakfast: 'Breakfast dishes',
  snack: 'Snacks',
  side: 'Sides',
  rice: 'Rice',
  dal: 'Dals',
  curry: 'Curries',
};
