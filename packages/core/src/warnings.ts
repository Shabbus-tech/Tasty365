import { checkSuitability } from './diet';
import { EQUIPMENT_NEED_LABELS, missingEquipment } from './kitchen';
import { ALLERGEN_LABELS, USER_DIET_LABELS } from './labels';
import { matchingTerms } from './match';
import { toUserConstraints, type Profile } from './profile';
import type { Recipe } from './recipe';

export interface PersonalWarnings {
  /** Safety problems: diet, allergies, allergens not yet checked by the team, custom allergies. */
  warnings: string[];
  /** Softer notes: disliked ingredients, equipment, skill and spice tips, allergy reminder. */
  notes: string[];
}

/** Shown wherever we filter by allergies: we never claim a recipe is guaranteed safe. */
export const ALLERGY_DISCLAIMER =
  'We’ll try to exclude recipes containing your selected allergens. Always check ingredient labels and preparation methods, as recipes and ingredients may vary.';

const list = (xs: readonly string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

/** Messages shown on a recipe for a signed-in, onboarded user. Shared by web and mobile. */
/** Shown on a recipe to users with allergies when its allergens haven't been checked by a person yet. */
export const UNREVIEWED_ALLERGENS_WARNING =
  'Allergens for this recipe were worked out automatically from its ingredients and haven’t been checked by our team yet. Please read every ingredient and packaged label before cooking.';

/** Shown above recipe lists to users with allergies. */
export const ALLERGY_FILTER_NOTE =
  'Recipes containing your allergens are hidden, using allergens worked out from the ingredients. Most haven’t been checked by our team yet — always read the ingredients and labels.';

export function personalWarnings(recipe: Recipe, profile: Profile): PersonalWarnings {
  const user = toUserConstraints(profile);
  const warnings: string[] = [];
  const notes: string[] = [];

  const result = checkSuitability(recipe, user);
  if (!result.ok) {
    if (result.reason === 'diet') warnings.push(`This recipe doesn’t match your diet (${USER_DIET_LABELS[profile.diet].label}).`);
    if (result.reason === 'jain') warnings.push('Not Jain-friendly: contains onion, garlic, root vegetables or sprouts.');
    if (result.reason === 'allergen') {
      const hits = recipe.allergens.filter((a) => user.allergies.includes(a)).map((a) => ALLERGEN_LABELS[a]);
      warnings.push(`Contains ${list(hits)} — you told us you’re allergic.`);
    }
  }
  // Independent of which rule excluded the recipe first, so a custom-allergy match doesn't hide it.
  if ((user.allergies.length > 0 || user.hasCustomAllergies) && !recipe.allergensReviewed)
    warnings.push(UNREVIEWED_ALLERGENS_WARNING);
  const customHits = matchingTerms(recipe.ingredients, profile.customAllergies);
  for (const a of customHits) warnings.push(`Contains ${a}, which you listed as an allergy.`);
  const unmatched = profile.customAllergies.filter((a) => !customHits.includes(a));
  if (unmatched.length)
    warnings.push(`You listed ${list(unmatched)} as ${unmatched.length === 1 ? 'an allergy' : 'allergies'}. We couldn’t find ${unmatched.length === 1 ? 'it' : 'them'} in this recipe, but please read the ingredients yourself.`);
  if (profile.allergies.length || profile.customAllergies.length) notes.push(ALLERGY_DISCLAIMER);

  const disliked = matchingTerms(recipe.ingredients, profile.dislikedIngredients);
  if (disliked.length) notes.push(`Includes ${list(disliked)}, which you said you don’t enjoy — skip or swap ${disliked.length === 1 ? 'it' : 'them'} if you like.`);

  const missing = missingEquipment(recipe, profile.kitchenEquipment);
  if (missing.length) {
    const items = missing.map((n) => EQUIPMENT_NEED_LABELS[n].toLowerCase()).map((x) => `${/^[aeiou]/.test(x) ? 'an' : 'a'} ${x}`);
    notes.push(`This recipe needs ${list(items)}, which ${missing.length === 1 ? 'isn’t' : 'aren’t'} in your kitchen list. Check the steps for alternatives.`);
  }

  if (profile.cookingSkill === 'beginner' && recipe.difficulty !== 'easy')
    notes.push('Beginner tip: read all the steps once, then chop and measure everything before you switch on the stove. Go at your own pace.');

  if (recipe.chilliIngredients.length) {
    const chillies = list(recipe.chilliIngredients.map((c) => c.toLowerCase()));
    if (profile.spiceLevel === 'mild') notes.push(`For a milder dish, use about half the ${chillies}.`);
    if (profile.spiceLevel === 'very_spicy') notes.push(`Like it hot? Add more ${chillies} to taste.`);
  }

  return { warnings, notes };
}
