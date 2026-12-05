/**
 * Matching free-text terms (custom allergies, disliked ingredients) against ingredients.
 * Whole words only, so "egg" does not match "eggplant"; simple plurals are ignored
 * ("mushrooms" = "mushroom"). Ingredient Hindi names and aliases (e.g. brinjal → eggplant)
 * are matched too.
 */

export interface MatchableIngredient {
  name: string;
  hindi?: string;
  aliases?: readonly string[];
}

export const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map(singular);

/** "onions" → onion, "tomatoes" → tomato, "chillies" → chilli (both forms must meet on one word). */
function singular(w: string): string {
  if (w.length <= 3 || !/[a-z]s$/.test(w) || w.endsWith('ss')) return w;
  if (/[^aeiou]oes$/.test(w)) return w.slice(0, -2);
  if (w.endsWith('llies')) return w.slice(0, -2);
  return w.slice(0, -1);
}

/** True if `term` appears in `text` as whole word(s). */
export function textMatchesTerm(text: string, term: string): boolean {
  const t = words(term);
  const x = words(text);
  if (t.length === 0) return false;
  for (let i = 0; i + t.length <= x.length; i++) if (t.every((w, j) => x[i + j] === w)) return true;
  return false;
}

export const ingredientMatches = (ing: MatchableIngredient, term: string) =>
  [ing.name, ing.hindi ?? '', ...(ing.aliases ?? [])].some((s) => textMatchesTerm(s, term));

/** The terms that match at least one of the ingredients. */
export const matchingTerms = (ingredients: readonly MatchableIngredient[], terms: readonly string[]) =>
  terms.filter((t) => ingredients.some((i) => ingredientMatches(i, t)));
