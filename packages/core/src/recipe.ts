import { z } from 'zod';
import {
  calculateNutrition,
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
  ingredients: (IngredientLine & { name: string; hindi?: string; pieceName?: string })[];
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
}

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
  return {
    ...r,
    ingredients: r.ingredients.map((l, i) => ({ ...l, name: infos[i]!.name, hindi: infos[i]!.hindi, pieceName: infos[i]!.pieceName })),
    totalMinutes: r.prepMinutes + r.cookMinutes,
    diet,
    jainFriendly: (diet === 'vegan' || diet === 'vegetarian') && !infos.some((i) => i.jainExcluded),
    allergens,
    allergensReviewed: r.review.allergensReviewed,
    healthTags: deriveHealthTags(nutrition.perServing, nutrition.incomplete),
    nutrition,
    ingredientIds: [...new Set(r.ingredients.map((l) => l.ingredient))],
    proteins: NON_VEG_PROTEINS.filter((p) => infos.some((i) => i.protein === p)),
  };
}

export const DIET_LABELS: Record<RecipeDiet, string> = {
  vegan: 'Vegan',
  vegetarian: 'Vegetarian',
  egg: 'Contains egg',
  pescatarian: 'Fish / seafood',
  non_vegetarian: 'Non-vegetarian',
};
