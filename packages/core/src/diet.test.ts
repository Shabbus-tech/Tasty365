import { describe, expect, it } from 'vitest';
import { checkSuitability, vegMark, type RecipeSafetyFacts, type UserConstraints } from './diet';

const recipe = (over: Partial<RecipeSafetyFacts> = {}): RecipeSafetyFacts => ({
  diet: 'vegetarian',
  jainFriendly: false,
  allergens: [],
  allergensReviewed: true,
  ingredientIds: ['rice', 'toor_dal'],
  ...over,
});
const user = (over: Partial<UserConstraints> = {}): UserConstraints => ({
  diet: 'no_preference',
  allergies: [],
  dislikedIngredientIds: [],
  ...over,
});

describe('diet rules', () => {
  it('never shows non-veg or egg dishes to vegetarians', () => {
    expect(checkSuitability(recipe({ diet: 'non_vegetarian' }), user({ diet: 'vegetarian' }))).toEqual({ ok: false, reason: 'diet' });
    expect(checkSuitability(recipe({ diet: 'egg' }), user({ diet: 'vegetarian' }))).toEqual({ ok: false, reason: 'diet' });
  });
  it('shows egg dishes to eggetarians but not fish', () => {
    expect(checkSuitability(recipe({ diet: 'egg' }), user({ diet: 'eggetarian' })).ok).toBe(true);
    expect(checkSuitability(recipe({ diet: 'pescatarian' }), user({ diet: 'eggetarian' })).ok).toBe(false);
  });
  it('shows vegans only vegan recipes', () => {
    expect(checkSuitability(recipe({ diet: 'vegan' }), user({ diet: 'vegan' })).ok).toBe(true);
    expect(checkSuitability(recipe({ diet: 'vegetarian' }), user({ diet: 'vegan' })).ok).toBe(false);
  });
  it('requires the Jain flag for Jain users', () => {
    expect(checkSuitability(recipe(), user({ diet: 'jain' }))).toEqual({ ok: false, reason: 'jain' });
    expect(checkSuitability(recipe({ jainFriendly: true }), user({ diet: 'jain' })).ok).toBe(true);
  });
  it('shows everything to no-preference users', () => {
    for (const diet of ['vegan', 'vegetarian', 'egg', 'pescatarian', 'non_vegetarian'] as const) {
      expect(checkSuitability(recipe({ diet }), user({ diet: 'no_preference' })).ok).toBe(true);
    }
  });
  it('shows non-vegetarians meat, fish and egg dishes, and veg too only if they chose it', () => {
    expect(checkSuitability(recipe({ diet: 'non_vegetarian' }), user({ diet: 'non_vegetarian' })).ok).toBe(true);
    expect(checkSuitability(recipe({ diet: 'egg' }), user({ diet: 'non_vegetarian' })).ok).toBe(true);
    expect(checkSuitability(recipe({ diet: 'vegetarian' }), user({ diet: 'non_vegetarian' })).ok).toBe(false);
    const both = user({ diet: 'non_vegetarian', diets: ['vegetarian', 'non_vegetarian'] });
    expect(checkSuitability(recipe({ diet: 'vegetarian' }), both).ok).toBe(true);
    expect(checkSuitability(recipe({ diet: 'non_vegetarian' }), both).ok).toBe(true);
  });
  it('keeps Jain rules for Jain + vegetarian but not for Jain + non-vegetarian', () => {
    expect(checkSuitability(recipe(), user({ diet: 'vegetarian', diets: ['jain', 'vegetarian'], jain: true })).ok).toBe(false);
    expect(checkSuitability(recipe(), user({ diet: 'non_vegetarian', diets: ['jain', 'non_vegetarian'], jain: false })).ok).toBe(true);
  });
});

describe('allergy rules', () => {
  it('excludes recipes containing any of the user allergens', () => {
    const r = recipe({ allergens: ['dairy', 'tree_nuts'] });
    expect(checkSuitability(r, user({ allergies: ['tree_nuts'] }))).toEqual({ ok: false, reason: 'allergen' });
    expect(checkSuitability(r, user({ allergies: ['peanuts'] })).ok).toBe(true);
  });
  it('shows unreviewed recipes to users with allergies unless they contain a derived allergen', () => {
    const r = recipe({ allergensReviewed: false });
    expect(checkSuitability(r, user({ allergies: ['peanuts'] }))).toEqual({ ok: true });
    expect(checkSuitability(recipe({ allergensReviewed: false, allergens: ['peanuts'] }), user({ allergies: ['peanuts'] }))).toEqual({ ok: false, reason: 'allergen' });
    expect(checkSuitability(r, user()).ok).toBe(true);
  });
  it('shows unreviewed recipes to users with only custom allergies when no ingredient matches', () => {
    const r = recipe({ allergensReviewed: false });
    expect(checkSuitability(r, user({ hasCustomAllergies: true }))).toEqual({ ok: true });
    expect(checkSuitability(recipe(), user({ hasCustomAllergies: true })).ok).toBe(true);
  });
});

describe('disliked ingredients', () => {
  it('excludes recipes with a disliked ingredient', () => {
    expect(checkSuitability(recipe(), user({ dislikedIngredientIds: ['toor_dal'] }))).toEqual({ ok: false, reason: 'disliked_ingredient' });
  });
});

describe('vegMark', () => {
  it('marks vegan and vegetarian as veg, everything else non-veg', () => {
    expect(vegMark('vegan')).toBe('veg');
    expect(vegMark('vegetarian')).toBe('veg');
    expect(vegMark('egg')).toBe('non_veg');
    expect(vegMark('non_vegetarian')).toBe('non_veg');
  });
});
