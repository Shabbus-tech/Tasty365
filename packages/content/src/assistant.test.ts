import { describe, expect, it } from 'vitest';
import { ASSISTANT_EXAMPLES, answerFromRecipes, askableIngredients, checkSuitability, type UserConstraints } from '@tasty365/core';
import { INGREDIENTS, RECIPES, askAssistant } from './index';

const ING = askableIngredients(INGREDIENTS);
const ask = (q: string, user: UserConstraints | null = null) => answerFromRecipes(q, RECIPES, ING, user);

describe('Ask assistant on the real recipes', () => {
  it('every example question gives recipes', () => {
    for (const q of ASSISTANT_EXAMPLES) expect(ask(q).recipes.length, q).toBeGreaterThan(0);
  });

  it('pantry staples are not treated as the ingredient you asked about', () => {
    expect(ING.has('salt')).toBe(false);
    expect(ask('what can I make with paneer and spinach').intent.ingredients).toEqual(['paneer', 'spinach']);
  });

  it('results always pass the safety check, for every example and a strict profile', () => {
    const strict: UserConstraints = {
    diet: 'vegan',
    diets: ['vegan'],
      allergies: ['peanuts', 'gluten'],
      customAllergies: [],
      dislikedIngredientIds: [],
      others: [{ name: 'Dadi', constraints: { diet: 'vegetarian', diets: ['vegetarian'], allergies: ['sesame'], customAllergies: [], dislikedIngredientIds: [] } }],
    } as UserConstraints;
    for (const q of [...ASSISTANT_EXAMPLES, 'chicken dinner', 'peanut snack', 'what can I make with besan']) {
      for (const { recipe } of ask(q, strict).recipes) expect(checkSuitability(recipe, strict).ok, `${q}: ${recipe.slug}`).toBe(true);
    }
  });

  it('the shipped provider answers from the database', async () => {
    const a = await askAssistant.answer('Kerala fish curry', { user: null });
    expect(a.source).toBe('recipe_database');
    expect(a.recipes.every((x) => x.recipe.proteins.includes('fish'))).toBe(true);
  });
});
