import { describe, expect, it } from 'vitest';
import {
  calculateNutrition,
  deriveHealthTags,
  formatQuantity,
  toGrams,
  type IngredientInfo,
  type Nutrients,
} from './nutrition';
import { compileRecipe, deriveDiet, type RecipeSource } from './recipe';

const per = (o: Partial<Record<keyof Nutrients, number | null>>) => ({
  kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0, sugar: 0, sodiumMg: 0, satFat: 0, ...o,
});
const ing = (id: string, o: Partial<IngredientInfo> = {}): IngredientInfo => ({
  id, name: id, per100g: per({}), source: { dataset: 'TEST', fdcId: 1, description: id }, gramsPer: {}, animal: 'none', aisle: 'vegetables', allergens: [], jainExcluded: false, ...o,
});

const catalogue = new Map<string, IngredientInfo>([
  // Hand-checkable reference values
  ['dal', ing('dal', { per100g: per({ kcal: 350, protein: 24, carbs: 60, fat: 1, fibre: 10, sugar: null, sodiumMg: 10, satFat: 0.2 }), gramsPer: { cup: 200 } })],
  ['oil', ing('oil', { per100g: per({ kcal: 900, fat: 100, satFat: 10 }), gramsPer: { tbsp: 13.6, cup: 218 } })],
  ['salt', ing('salt', { per100g: per({ sodiumMg: 38758 }), gramsPer: { tsp: 6 } })],
  ['onion', ing('onion', { per100g: per({ kcal: 40, carbs: 9, fibre: 1.7, sugar: 4.2, sodiumMg: 4 }), gramsPer: { piece: 110 }, jainExcluded: true })],
  ['water', ing('water', { per100g: null, source: null })],
  ['ghee', ing('ghee', { animal: 'dairy', allergens: ['dairy'], per100g: per({ kcal: 876, fat: 99.5, satFat: 62 }), gramsPer: { tsp: 4.7 } })],
  ['egg', ing('egg', { animal: 'egg', allergens: ['eggs'], per100g: per({ kcal: 143, protein: 12.6, fat: 9.5, fibre: null, satFat: 3.1, sodiumMg: 142 }), gramsPer: { piece: 44 } })],
  ['prawn', ing('prawn', { animal: 'shellfish', allergens: ['shellfish'], per100g: per({ kcal: 85, protein: 20, fibre: null, sugar: null }) })],
  ['chicken', ing('chicken', { animal: 'meat' })],
]);

describe('toGrams', () => {
  it('uses ingredient-specific portion weights', () => {
    expect(toGrams({ ingredient: 'onion', quantity: 2, unit: 'piece' }, catalogue.get('onion')!)).toBe(220);
    expect(toGrams({ ingredient: 'salt', quantity: 0.5, unit: 'tsp' }, catalogue.get('salt')!)).toBe(3);
    expect(toGrams({ ingredient: 'oil', quantity: 1, unit: 'tsp' }, catalogue.get('oil')!)).toBeCloseTo(4.533, 2);
  });
  it('converts a katori as 150 ml of the cup weight', () => {
    expect(toGrams({ ingredient: 'dal', quantity: 1, unit: 'katori' }, catalogue.get('dal')!)).toBe(125);
  });
  it('uses density for ml', () => {
    expect(toGrams({ ingredient: 'oil', quantity: 240, unit: 'ml' }, catalogue.get('oil')!)).toBeCloseTo(218);
    expect(toGrams({ ingredient: 'water', quantity: 500, unit: 'ml' }, catalogue.get('water')!)).toBe(500);
  });
  it('refuses units it cannot convert rather than guessing', () => {
    expect(() => toGrams({ ingredient: 'dal', quantity: 1, unit: 'piece' }, catalogue.get('dal')!)).toThrow(/no gram weight/);
  });
});

describe('calculateNutrition', () => {
  it('matches a hand calculation', () => {
    // 200 g dal + 1 tbsp oil (13.6 g) + 1 tsp salt (6 g) + 500 ml water, 4 servings
    const r = calculateNutrition(
      [
        { ingredient: 'dal', quantity: 200, unit: 'g' },
        { ingredient: 'oil', quantity: 1, unit: 'tbsp' },
        { ingredient: 'salt', quantity: 1, unit: 'tsp' },
        { ingredient: 'water', quantity: 500, unit: 'ml' },
      ],
      catalogue,
      4,
    );
    expect(r.perServing.kcal).toBe(Math.round((700 + 122.4) / 4)); // 206
    expect(r.perServing.protein).toBe(12);
    expect(r.perServing.fat).toBe(Math.round(((2 + 13.6) / 4) * 10) / 10); // 3.9
    expect(r.perServing.sodiumMg).toBe(Math.round((20 + 2325.48) / 4)); // 586
    expect(r.perServing.fibre).toBe(5);
  });
  it('flags nutrients with missing data on significant ingredients', () => {
    const r = calculateNutrition([{ ingredient: 'dal', quantity: 100, unit: 'g' }, { ingredient: 'onion', quantity: 1, unit: 'piece' }], catalogue, 2);
    expect(r.incomplete).toEqual(['sugar']);
  });
  it('treats fibre/sugar in animal foods as zero by nature', () => {
    const r = calculateNutrition([{ ingredient: 'prawn', quantity: 300, unit: 'g' }, { ingredient: 'egg', quantity: 2, unit: 'piece' }], catalogue, 2);
    expect(r.incomplete).toEqual([]);
  });
  it('excludes optional ingredients', () => {
    const a = calculateNutrition([{ ingredient: 'dal', quantity: 100, unit: 'g' }], catalogue, 1);
    const b = calculateNutrition([{ ingredient: 'dal', quantity: 100, unit: 'g' }, { ingredient: 'ghee', quantity: 2, unit: 'tsp', optional: true }], catalogue, 1);
    expect(b.perServing).toEqual(a.perServing);
  });
  it('rejects unknown ingredients', () => {
    expect(() => calculateNutrition([{ ingredient: 'unobtainium', quantity: 1, unit: 'g' }], catalogue, 1)).toThrow(/unknown ingredient/);
  });
});

describe('deriveHealthTags', () => {
  const base = { kcal: 300, protein: 20, carbs: 30, fat: 8, fibre: 7, sugar: 3, sodiumMg: 350, satFat: 2 };
  it('applies the published thresholds', () => {
    expect(deriveHealthTags(base)).toEqual(['high_protein', 'high_fibre', 'lower_sodium', 'lower_saturated_fat', 'lighter_portion', 'balanced']);
    expect(deriveHealthTags({ ...base, protein: 14 })).not.toContain('high_protein');
    expect(deriveHealthTags({ ...base, sodiumMg: 401 })).not.toContain('lower_sodium');
  });
  it('never awards a tag based on partial data', () => {
    expect(deriveHealthTags(base, ['fibre'])).not.toContain('high_fibre');
    expect(deriveHealthTags(base, ['fibre'])).not.toContain('balanced');
  });
});

describe('deriveDiet', () => {
  it('takes the least restrictive requirement', () => {
    const g = (id: string) => catalogue.get(id)!;
    expect(deriveDiet([g('dal'), g('onion')])).toBe('vegan');
    expect(deriveDiet([g('dal'), g('ghee')])).toBe('vegetarian');
    expect(deriveDiet([g('ghee'), g('egg')])).toBe('egg');
    expect(deriveDiet([g('egg'), g('prawn')])).toBe('pescatarian');
    expect(deriveDiet([g('prawn'), g('chicken')])).toBe('non_vegetarian');
  });
});

describe('compileRecipe', () => {
  const src: RecipeSource = {
    slug: 'test-dal',
    title: 'Test dal',
    description: 'A simple dal used to test the recipe compiler.',
    cuisine: 'north_indian',
    mealTypes: ['lunch'],
    servings: 2,
    prepMinutes: 5,
    cookMinutes: 20,
    difficulty: 'easy',
    costBand: 'low',
    ingredients: [
      { ingredient: 'dal', quantity: 100, unit: 'g' },
      { ingredient: 'ghee', quantity: 1, unit: 'tsp', optional: true },
    ],
    steps: [{ text: 'Boil the dal.' }, { text: 'Add ghee and serve.' }],
    review: { kitchenTested: false, allergensReviewed: false },
  };
  it('derives diet and allergens from all ingredients, including optional ones', () => {
    const r = compileRecipe(src, catalogue);
    expect(r.diet).toBe('vegetarian');
    expect(r.allergens).toEqual(['dairy']);
    expect(r.jainFriendly).toBe(true);
    expect(r.totalMinutes).toBe(25);
  });
  it('marks recipes with Jain-excluded ingredients as not Jain-friendly', () => {
    const r = compileRecipe({ ...src, ingredients: [...src.ingredients, { ingredient: 'onion', quantity: 1, unit: 'piece' }] }, catalogue);
    expect(r.jainFriendly).toBe(false);
  });
  it('rejects invalid recipes', () => {
    expect(() => compileRecipe({ ...src, slug: 'Bad Slug' }, catalogue)).toThrow();
    expect(() => compileRecipe({ ...src, ingredients: [{ ingredient: 'nope', quantity: 1, unit: 'g' }, src.ingredients[0]!] }, catalogue)).toThrow(/unknown ingredient/);
  });
});

describe('formatQuantity', () => {
  it.each([[0.5, '½'], [1, '1'], [1.25, '1¼'], [2.333, '2⅓'], [0.75, '¾'], [1.98, '2'], [3.6, '3.6'], [0.66, '⅔']])('%s → %s', (q, s) => {
    expect(formatQuantity(q)).toBe(s);
  });
});

import { formatAmount } from './nutrition';
describe('formatAmount', () => {
  it('formats and scales ingredient amounts', () => {
    expect(formatAmount({ quantity: 200, unit: 'g' }, 4, 4)).toBe('200 g');
    expect(formatAmount({ quantity: 150, unit: 'g' }, 4, 2)).toBe('75 g');
    expect(formatAmount({ quantity: 0.75, unit: 'tsp' }, 4, 2)).toBe('⅓ tsp');
    expect(formatAmount({ quantity: 1, unit: 'cup' }, 2, 4)).toBe('2 cups');
    expect(formatAmount({ quantity: 4, unit: 'piece', pieceName: 'clove' }, 4, 4)).toBe('4 cloves');
    expect(formatAmount({ quantity: 1, unit: 'piece', pieceName: 'clove' }, 4, 4)).toBe('1 clove');
    expect(formatAmount({ quantity: 2, unit: 'piece', pieceName: 'medium' }, 4, 4)).toBe('2 medium');
    expect(formatAmount({ quantity: 3, unit: 'piece', pieceName: '' }, 4, 4)).toBe('3');
    expect(formatAmount({ quantity: 1, unit: 'piece', pieceName: '1-inch piece' }, 2, 4)).toBe('2 1-inch pieces');
  });
});
