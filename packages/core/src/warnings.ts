import { checkSuitability } from './diet';
import { ALLERGEN_LABELS, USER_DIET_LABELS } from './labels';
import { toUserConstraints, type Profile } from './profile';
import type { Recipe } from './recipe';

export interface PersonalWarnings {
  /** Safety problems: diet, allergies, unreviewed allergens, custom allergies. */
  warnings: string[];
  /** Softer notes, e.g. disliked ingredients. */
  notes: string[];
}

/** Messages shown on a recipe for a signed-in, onboarded user. Shared by web and mobile. */
export function personalWarnings(recipe: Recipe, profile: Profile): PersonalWarnings {
  const user = toUserConstraints(profile);
  const lower = (s: string) => s.toLowerCase();
  const names = recipe.ingredients.map((i) => `${lower(i.name)} ${lower(i.hindi ?? '')}`);
  const mentions = (word: string) => names.some((n) => n.includes(lower(word)));

  const warnings: string[] = [];
  const result = checkSuitability(recipe, user);
  if (!result.ok) {
    if (result.reason === 'diet') warnings.push(`This recipe doesn’t match your diet (${USER_DIET_LABELS[profile.diet].label}).`);
    if (result.reason === 'jain') warnings.push('Not Jain-friendly: contains onion, garlic, root vegetables or sprouts.');
    if (result.reason === 'allergen') {
      const hits = recipe.allergens.filter((a) => user.allergies.includes(a)).map((a) => ALLERGEN_LABELS[a]);
      warnings.push(`Contains ${hits.join(', ')} — you told us you’re allergic.`);
    }
    if (result.reason === 'allergens_unreviewed')
      warnings.push('The allergen information for this recipe hasn’t been checked by our team yet, so we can’t confirm it’s safe for your allergies.');
  }
  for (const a of profile.customAllergies) {
    warnings.push(
      mentions(a)
        ? `Contains ${a}, which you listed as an allergy.`
        : `You listed ${a} as an allergy. We can’t check it automatically — please read the ingredients.`,
    );
  }
  const disliked = profile.dislikedIngredients.filter(mentions);
  return { warnings, notes: disliked.length ? [`Includes ${disliked.join(', ')}, which you said you don’t like.`] : [] };
}
