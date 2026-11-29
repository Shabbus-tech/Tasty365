import { describe, expect, it } from 'vitest';
import { DEFAULT_PROFILE, type Profile } from './profile';
import type { Recipe } from './recipe';
import { personalWarnings } from './warnings';

const recipe = {
  slug: 'upma', diet: 'vegan', jainFriendly: false, allergens: ['gluten'], allergensReviewed: true,
  ingredients: [{ ingredient: 'mustard_seeds', name: 'Mustard seeds (rai)', hindi: 'राई' }, { ingredient: 'karela', name: 'Karela (bitter gourd)' }],
  ingredientIds: ['mustard_seeds', 'karela'],
} as unknown as Recipe;
const p = (o: Partial<Profile>): Profile => ({ ...DEFAULT_PROFILE, ...o });

describe('personalWarnings', () => {
  it('is silent when nothing applies', () => {
    expect(personalWarnings(recipe, p({}))).toEqual({ warnings: [], notes: [] });
  });
  it('warns about listed allergens', () => {
    expect(personalWarnings(recipe, p({ allergies: ['gluten'], allergyDataConsent: true })).warnings).toEqual(['Contains Gluten (wheat, maida, rava…) — you told us you’re allergic.']);
  });
  it('matches custom allergies against ingredient names, or reminds the user to check', () => {
    expect(personalWarnings(recipe, p({ customAllergies: ['mustard'], allergyDataConsent: true })).warnings).toEqual(['Contains mustard, which you listed as an allergy.']);
    expect(personalWarnings(recipe, p({ customAllergies: ['celery'], allergyDataConsent: true })).warnings[0]).toMatch(/can’t check it automatically/);
  });
  it('warns on unreviewed allergens and diet mismatch', () => {
    expect(personalWarnings({ ...recipe, allergensReviewed: false }, p({ customAllergies: ['celery'], allergyDataConsent: true })).warnings[0]).toMatch(/hasn’t been checked/);
    expect(personalWarnings({ ...recipe, diet: 'non_vegetarian' } as Recipe, p({ diet: 'vegetarian' })).warnings[0]).toMatch(/Vegetarian/);
    expect(personalWarnings(recipe, p({ diet: 'jain' })).warnings[0]).toMatch(/Jain/);
  });
  it('notes disliked ingredients', () => {
    expect(personalWarnings(recipe, p({ dislikedIngredients: ['karela'] })).notes).toEqual(['Includes karela, which you said you don’t like.']);
  });
});
