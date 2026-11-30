import { z } from 'zod';
import {
  calculateNutrition,
  toGrams,
  type Aisle,
  deriveHealthTags,
  UNITS,
  type IngredientInfo,
  type IngredientLine,
  type NutritionResult,
} from './nutrition';
import {
  BUDGET_BANDS,
  CUISINES,
  DIFFICULTIES,
  DISH_TYPES,
  LIFESTYLE_TAGS,
  MEAL_TYPES,
  NON_VEG_PROTEINS,
  type Allergen,
  type HealthTag,
  type NonVegProtein,
  type RecipeDiet,
} from './vocabulary';

/** Authoring format for a recipe (packages/content/src/recipes/*.ts). */
export const recipeSourceSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  /** Placeholder art until food photography exists. */
  emoji: z.string().max(8).default('🍽️'),
  title: z.string().min(3).max(80),
  hindiTitle: z.string().optional(),
  description: z.string().min(20).max(300),
  cuisine: z.enum(CUISINES),
  dishType: z.enum(DISH_TYPES).optional(),
  mealTypes: z.array(z.enum(MEAL_TYPES)).min(1),
  servings: z.number().int().min(1).max(12),
  prepMinutes: z.number().int().min(0).max(24 * 60),
  cookMinutes: z.number().int().min(0).max(24 * 60),
  /** Extra hands-off time such as soaking, shown separately. */
  soakHours: z.number().min(0).max(24).optional(),
  difficulty: z.enum(DIFFICULTIES),
  costBand: z.enum(BUDGET_BANDS),
  lifestyle: z.array(z.enum(LIFESTYLE_TAGS)).default([]),
  ingredients: z
    .array(
      z.object({
        ingredient: z.string(),
        quantity: z.number().positive(),
        unit: z.enum(UNITS),
        note: z.string().optional(),
        optional: z.boolean().optional(),
      }),
    )
    .min(2),
  steps: z.array(z.object({ text: z.string().min(5), minutes: z.number().int().positive().optional() })).min(2),
  tips: z.array(z.string()).default([]),
  substitutions: z.array(z.object({ ingredient: z.string(), with: z.string(), note: z.string().optional() })).default([]),
  /** Human review state. Drafts are shown with a "not yet kitchen-tested" label. */
  review: z.object({
    kitchenTested: z.boolean(),
    allergensReviewed: z.boolean(),
    reviewedBy: z.string().optional(),
  }),
});

export type RecipeSource = z.input<typeof recipeSourceSchema>;

export interface Recipe extends Omit<z.output<typeof recipeSourceSchema>, 'ingredients'> {
  ingredients: (IngredientLine & { name: string; hindi?: string; pieceName?: string; aliases?: string[]; aisle: Aisle; grams: number | null })[];
  totalMinutes: number;
  diet: RecipeDiet;
  jainFriendly: boolean;
  allergens: Allergen[];
  allergensReviewed: boolean;
  healthTags: HealthTag[];
  nutrition: NutritionResult;
  ingredientIds: string[];
  /** Egg / chicken / mutton / fish / prawn, derived from ingredients (non-veg sub-filters). */
  proteins: NonVegProtein[];
  /** Equipment the steps mention; `essential` excludes steps that offer an alternative ("…or cook in a pan"). */
  equipment: { uses: EquipmentNeed[]; essential: EquipmentNeed[] };
  /** Distinct vegetables (not herbs, aromatics or fruit) among the main ingredients. */
  vegetableCount: number;
  /** Contains sugar, jaggery or honey (not counting optional garnishes). */
  hasAddedSugar: boolean;
  /** Grams of added sugar per serving (sugar, jaggery and honey by their sugar content). */
  addedSugarG: number;
  /** Chilli ingredients, for spice-level tips. */
  chilliIngredients: string[];
}

/** Gram weight of a line, or null when it has no conversion (e.g. some optional garnishes). */
function safeGrams(l: IngredientLine, info: IngredientInfo): number | null {
  try {
    return Math.round(toGrams(l, info) * 10) / 10;
  } catch {
    return null;
  }
}

/** Kitchen equipment a recipe's steps can call for. The stove is satisfied by gas or induction. */
export const EQUIPMENT_NEEDS = ['stove', 'oven', 'air_fryer', 'pressure_cooker', 'mixer_grinder', 'microwave'] as const;
export type EquipmentNeed = (typeof EQUIPMENT_NEEDS)[number];

const METHOD_PATTERNS: Record<EquipmentNeed, RegExp> = {
  oven: /\boven\b|\bbake[sd]?\b|\bbaking dish\b|\b\d{3}\s?°C/i,
  air_fryer: /\bair[- ]?fr(?:y|ied|yer)/i,
  pressure_cooker: /\bpressure[- ]?cook|\bwhistles?\b/i,
  mixer_grinder: /\bblend(?:er|ed)?\b|\bgrind\b|\bmixer\b/i,
  microwave: /\bmicrowave/i,
  stove: /\b(?:pan|wok|tawa|kadai|pot|saucepan|hob|flame)\b|\b(?:heat|warm) (?:the |a )?(?:oil|ghee|butter|pan|wok|tawa|mustard oil|coconut oil)\b|\b(?:simmer|boil|fry|fried|saut[eé]|sear|stir-fry|scramble|temper)\w*/i,
};

/** Derives equipment from step text. A step naming two methods with "or" offers alternatives. */
export function deriveEquipment(steps: readonly { text: string }[]): Recipe['equipment'] {
  const uses = new Set<EquipmentNeed>();
  const essential = new Set<EquipmentNeed>();
  for (const { text } of steps) {
    const found = EQUIPMENT_NEEDS.filter((n) => METHOD_PATTERNS[n].test(text));
    found.forEach((n) => uses.add(n));
    const hasAlternative = found.length >= 2 && /\bor\b/i.test(text);
    if (!hasAlternative) found.forEach((n) => essential.add(n));
  }
  return { uses: EQUIPMENT_NEEDS.filter((n) => uses.has(n)), essential: EQUIPMENT_NEEDS.filter((n) => essential.has(n)) };
}

const NOT_VEGETABLES = new Set([
  'garlic', 'ginger', 'green_chili', 'coriander_leaves', 'mint_leaves', 'parsley', 'basil', 'lemon_juice', 'lime_juice',
  'apple', 'banana', 'papaya', 'pomegranate', 'orange', 'grapes', 'pineapple', 'avocado',
]);
const ADDED_SUGARS = new Set(['sugar', 'jaggery', 'honey']);
/** Share of each added-sugar ingredient that is sugar (USDA: jaggery ~85%, honey ~82%). */
const SUGAR_SHARE: Record<string, number> = { sugar: 1, jaggery: 0.85, honey: 0.82 };
const CHILLIES = ['green_chili', 'red_chili_powder', 'red_chili_flakes'];

const DIET_ORDER: RecipeDiet[] = ['vegan', 'vegetarian', 'egg', 'pescatarian', 'non_vegetarian'];
const ANIMAL_TO_DIET = { none: 'vegan', dairy: 'vegetarian', honey: 'vegetarian', egg: 'egg', fish: 'pescatarian', shellfish: 'pescatarian', meat: 'non_vegetarian' } as const;

/** Diet is the least restrictive category any ingredient requires (optional garnishes included). */
export function deriveDiet(infos: readonly IngredientInfo[]): RecipeDiet {
  return infos.reduce<RecipeDiet>((d, i) => {
    const need = ANIMAL_TO_DIET[i.animal];
    return DIET_ORDER.indexOf(need) > DIET_ORDER.indexOf(d) ? need : d;
  }, 'vegan');
}

/** Validates a source recipe against the catalogue and derives everything computable. */
export function compileRecipe(source: RecipeSource, catalogue: ReadonlyMap<string, IngredientInfo>): Recipe {
  const r = recipeSourceSchema.parse(source);
  const infos = r.ingredients.map((l) => {
    const info = catalogue.get(l.ingredient);
    if (!info) throw new Error(`${r.slug}: unknown ingredient "${l.ingredient}"`);
    return info;
  });
  const nutrition = calculateNutrition(r.ingredients, catalogue, r.servings);
  const diet = deriveDiet(infos);
  const allergens = [...new Set(infos.flatMap((i) => i.allergens))].sort();
  const main = infos.filter((_, i) => !r.ingredients[i]!.optional);
  return {
    ...r,
    ingredients: r.ingredients.map((l, i) => ({ ...l, name: infos[i]!.name, hindi: infos[i]!.hindi, pieceName: infos[i]!.pieceName, aliases: infos[i]!.aliases, aisle: infos[i]!.aisle, grams: safeGrams(l, infos[i]!) })),
    totalMinutes: r.prepMinutes + r.cookMinutes,
    diet,
    jainFriendly: (diet === 'vegan' || diet === 'vegetarian') && !infos.some((i) => i.jainExcluded),
    allergens,
    allergensReviewed: r.review.allergensReviewed,
    healthTags: deriveHealthTags(nutrition.perServing, nutrition.incomplete),
    nutrition,
    ingredientIds: [...new Set(r.ingredients.map((l) => l.ingredient))],
    proteins: NON_VEG_PROTEINS.filter((p) => infos.some((i) => i.protein === p)),
    equipment: deriveEquipment(r.steps),
    vegetableCount: new Set(main.filter((i) => i.aisle === 'vegetables' && !NOT_VEGETABLES.has(i.id)).map((i) => i.id)).size,
    hasAddedSugar: main.some((i) => ADDED_SUGARS.has(i.id)),
    addedSugarG:
      Math.round(
        (r.ingredients.reduce((s, l, i) => (l.optional || !ADDED_SUGARS.has(l.ingredient) ? s : s + toGrams(l, infos[i]!) * SUGAR_SHARE[l.ingredient]!), 0) / r.servings) * 10,
      ) / 10,
    chilliIngredients: CHILLIES.filter((c) => main.some((i) => i.id === c)).map((c) => catalogue.get(c)?.name ?? c),
  };
}

export const DIET_LABELS: Record<RecipeDiet, string> = {
  vegan: 'Vegan',
  vegetarian: 'Vegetarian',
  egg: 'Contains egg',
  pescatarian: 'Fish / seafood',
  non_vegetarian: 'Non-vegetarian',
};
