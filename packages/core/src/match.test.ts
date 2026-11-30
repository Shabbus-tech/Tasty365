import { describe, expect, it } from 'vitest';
import { ingredientMatches, matchingTerms, textMatchesTerm } from './match';

describe('ingredient matching', () => {
  it('matches whole words and plurals, not substrings', () => {
    expect(textMatchesTerm('Mushrooms (button)', 'mushroom')).toBe(true);
    expect(textMatchesTerm('Mushroom', 'Mushrooms')).toBe(true);
    expect(textMatchesTerm('Baingan (eggplant)', 'egg')).toBe(false);
    expect(textMatchesTerm('Coconut milk', 'coconut')).toBe(true);
    expect(textMatchesTerm('Green chilli', 'bitter gourd')).toBe(false);
    expect(textMatchesTerm('Bitter gourd', 'bitter gourd')).toBe(true);
  });
  it('uses Hindi names and aliases', () => {
    const brinjal = { name: 'Baingan (eggplant)', hindi: 'बैंगन', aliases: ['brinjal', 'aubergine'] };
    expect(ingredientMatches(brinjal, 'Brinjal')).toBe(true);
    expect(ingredientMatches(brinjal, 'बैंगन')).toBe(true);
    expect(matchingTerms([brinjal, { name: 'Onion' }], ['brinjal', 'karela', 'onion'])).toEqual(['brinjal', 'onion']);
  });
});
