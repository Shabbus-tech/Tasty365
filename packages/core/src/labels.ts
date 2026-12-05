import type {
  Allergen,
  DishType,
  BudgetBand,
  CookingTimePreference,
  Cuisine,
  Goal,
  FoodFocus,
  MealType,
  UserDiet,
  NonVegProtein,
  CookingSkill,
  KitchenEquipment,
  SpiceLevel,
} from './vocabulary';

/** User-facing labels for controlled vocabularies (English; i18n later). */

export const USER_DIET_LABELS: Record<UserDiet, { label: string; hint: string }> = {
  vegan: { label: 'Vegan', hint: 'No animal-derived ingredients, including dairy and eggs.' },
  jain: { label: 'Jain', hint: 'Vegetarian meals without onion, garlic or root vegetables.' },
  vegetarian: { label: 'Vegetarian', hint: 'No meat, fish or eggs.' },
  eggetarian: { label: 'Eggetarian', hint: 'Vegetarian meals that include eggs.' },
  pescatarian: { label: 'Pescatarian', hint: 'Vegetarian meals plus fish and seafood.' },
  non_vegetarian: { label: 'Non-vegetarian', hint: 'Chicken, mutton, fish and egg dishes. Also tick Vegetarian to see veg dishes too.' },
  no_preference: { label: 'No preference', hint: 'Show me recipes across all food categories.' },
};

/** "Non-vegetarian + Vegetarian" style summary of a multi-select diet answer. */
export const dietsLabel = (diets: readonly UserDiet[]): string =>
  diets.map((d) => USER_DIET_LABELS[d].label).join(' + ') || USER_DIET_LABELS.no_preference.label;

export const ALLERGEN_LABELS: Record<Allergen, string> = {
  dairy: 'Dairy / Milk',
  peanuts: 'Peanuts',
  tree_nuts: 'Tree nuts (cashew, almond…)',
  eggs: 'Eggs',
  fish: 'Fish',
  shellfish: 'Shellfish (prawns, crab…)',
  soy: 'Soy',
  gluten: 'Gluten / Wheat (maida, rava…)',
  sesame: 'Sesame (til)',
  mustard: 'Mustard (rai, sarson)',
};

export const CUISINE_LABELS: Record<Cuisine, string> = {
  andhra: 'Andhra',
  telangana: 'Telangana',
  tamil: 'Tamil Nadu',
  kerala: 'Kerala',
  karnataka: 'Karnataka',
  north_indian: 'North Indian',
  punjabi: 'Punjabi',
  bengali: 'Bengali',
  maharashtrian: 'Maharashtrian',
  gujarati: 'Gujarati',
  goan: 'Goan',
  kashmiri: 'Kashmiri',
  assamese: 'Assamese',
  odia: 'Odisha',
  indian_fusion: 'Indian fusion',
  italian: 'Italian',
  mediterranean: 'Mediterranean',
  middle_eastern: 'Middle Eastern',
  mexican: 'Mexican',
  asian: 'Asian',
  chinese: 'Chinese',
  japanese: 'Japanese',
  thai: 'Thai',
  korean: 'Korean',
  american: 'American',
  continental: 'Continental',
  french: 'French',
  greek: 'Greek',
  other: 'Other cuisines',
};

export const GOAL_LABELS: Record<Goal, string> = {
  balanced_eating: 'Balanced eating',
  higher_protein: 'Eat more protein',
  more_vegetables: 'Eat more vegetables',
  portion_awareness: 'Manage portions',
  more_fibre: 'Eat more fibre',
  less_added_sugar: 'Reduce added sugar',
  weight_management: 'Weight management',
  meal_planning: 'Plan my meals',
  general_wellness: 'General wellness',
};

export const FOOD_FOCUS_LABELS: Record<FoodFocus, string> = {
  lose_weight: 'Lose weight',
  gain_weight: 'Gain weight',
  healthy: 'Eat healthy',
  tasty: 'Tasty food',
};

/** What each focus changes in the user's picks (describes the food, never an outcome). */
export const FOOD_FOCUS_HINTS: Record<FoodFocus, string> = {
  lose_weight: 'We’ll suggest lighter meals: up to 400 kcal a serving, with protein and fibre to keep you full.',
  gain_weight: 'We’ll suggest hearty meals: 450 kcal or more a serving, with plenty of protein.',
  healthy: 'We’ll suggest balanced, nutrient-rich everyday meals.',
  tasty: 'We’ll suggest comfort favourites: curries, biryanis, parathas and street-style snacks.',
};

/** Shown under the focus choices: general guidance only (AI_RULES §9). */
export const FOOD_FOCUS_NOTE =
  'General cooking guidance, not medical advice. If you are pregnant, under 18 or have a health condition, check with a doctor or dietitian before changing how much you eat.';

/** One-line descriptions for the goals step (general guidance, no medical claims). */
export const GOAL_HINTS: Record<Goal, string> = {
  balanced_eating: 'Enjoy a balanced variety of everyday meals.',
  higher_protein: 'Discover protein-rich recipes.',
  more_vegetables: 'Add more vegetables to everyday meals.',
  portion_awareness: 'Explore recipes with portion guidance.',
  more_fibre: 'Explore fibre-rich ingredients and meals.',
  less_added_sugar: 'Discover recipes with less added sugar.',
  weight_management: 'Explore recipes aligned with your food preferences and personal goals.',
  meal_planning: 'Make everyday meal planning easier.',
  general_wellness: 'Make healthier everyday food choices.',
};

export const COOKING_TIME_LABELS: Record<CookingTimePreference, string> = {
  under_15: '15 minutes or less',
  under_30: '30 minutes or less',
  under_60: 'Up to 60 minutes',
  any: 'No time limit',
};

export const BUDGET_LABELS: Record<BudgetBand, { label: string; hint: string }> = {
  low: { label: '₹ Budget-friendly', hint: 'Simple, affordable everyday ingredients.' },
  medium: { label: '₹₹ Moderate', hint: 'A mix of everyday and premium ingredients.' },
  high: { label: '₹₹₹ Flexible', hint: 'Open to a wider variety of ingredients.' },
};

export const COOKING_SKILL_LABELS: Record<CookingSkill, { label: string; hint: string }> = {
  beginner: { label: 'Beginner', hint: 'Simple recipes with step-by-step instructions.' },
  intermediate: { label: 'Intermediate', hint: 'Comfortable with everyday cooking.' },
  advanced: { label: 'Advanced', hint: 'Enjoy experimenting with cooking techniques.' },
};

export const EQUIPMENT_LABELS: Record<KitchenEquipment, string> = {
  gas_stove: 'Gas stove',
  induction: 'Induction cooktop',
  microwave: 'Microwave',
  oven: 'Oven',
  air_fryer: 'Air fryer',
  pressure_cooker: 'Pressure cooker',
  mixer_grinder: 'Mixer / Blender',
  rice_cooker: 'Rice cooker',
};

export const SPICE_LABELS: Record<SpiceLevel, string> = {
  mild: 'Mild',
  medium: 'Medium',
  spicy: 'Spicy',
  very_spicy: 'Very spicy',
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
  beef: 'Beef',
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
  smoothie: 'Smoothies',
};
