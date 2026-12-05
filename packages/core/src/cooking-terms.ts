/**
 * Plain-language meanings of cooking words used in method steps, so anyone can follow a recipe.
 * Each recipe shows only the words its steps actually use.
 */
export interface CookingTerm {
  term: string;
  meaning: string;
  pattern: RegExp;
}

export const COOKING_TERMS: readonly CookingTerm[] = [
  { term: 'Simmer', meaning: 'Cook on low heat so the liquid bubbles gently — small, slow bubbles, not a rolling boil.', pattern: /\bsimmer/i },
  { term: 'Boil', meaning: 'Heat on high until the liquid bubbles strongly all over.', pattern: /\bboil(?!ed)/i },
  { term: 'Tadka / tempering', meaning: 'Heat oil or ghee, add whole spices (mustard, cumin, curry leaves) and fry for a few seconds until they crackle, to release their flavour.', pattern: /\btadka|\btemper|\bcrackle|\bsplutter/i },
  { term: 'Sauté', meaning: 'Cook in a little oil on medium heat, stirring often, until soft.', pattern: /\bsaut[eé]/i },
  { term: 'Sear', meaning: 'Cook on high heat without moving the food, until the outside turns golden-brown.', pattern: /\bsear/i },
  { term: 'Grill', meaning: 'Cook on a grill pan, tawa or under a hot grill until marked and cooked through.', pattern: /\bgrill(?!ed)/i },
  { term: 'Roast / dry-roast', meaning: 'Dry-roast: heat in a dry pan (no oil) on low-medium, stirring, until fragrant and lightly golden. Oven-roast: bake until browned.', pattern: /\broast/i },
  { term: 'Rest', meaning: 'Leave it off the heat for a few minutes before cutting or serving, so juices settle and it finishes cooking.', pattern: /\brest(?:s|ing)?\b(?! of)/i },
  { term: 'Marinate', meaning: 'Coat the food in the spice mixture and leave it to soak up the flavour (in the fridge for meat or fish).', pattern: /\bmarinat/i },
  { term: 'Knead', meaning: 'Press, fold and push the dough with your palm for a few minutes until smooth and soft.', pattern: /\bknead/i },
  { term: 'Whisk', meaning: 'Beat quickly with a whisk or fork until smooth and well mixed.', pattern: /\bwhisk/i },
  { term: 'Fold', meaning: 'Mix gently by lifting from the bottom and turning over, so the mixture stays light.', pattern: /\bfold(?!ed)/i },
  { term: 'Pressure-cook / whistles', meaning: 'Cook in a closed pressure cooker. One "whistle" is the cooker letting off steam once; let the pressure drop by itself before opening.', pattern: /\bpressure[- ]?cook|\bwhistle/i },
  { term: 'Steam', meaning: 'Cook over boiling water with a lid on, without the food touching the water (idli stand, steamer or a plate on a stand).', pattern: /\bsteam/i },
  { term: 'Blanch', meaning: 'Dip in boiling water for a minute or two, then cool in cold water to stop the cooking.', pattern: /\bblanch/i },
  { term: 'Mash', meaning: 'Press with a masher, spoon or fork until mostly smooth.', pattern: /\bmash/i },
  { term: 'Blend / purée', meaning: 'Whizz in a mixer or blender until smooth.', pattern: /\bblend|\bpur[eé]e/i },
  { term: 'Drain', meaning: 'Pour off the liquid using a sieve or colander, or by holding the lid slightly open.', pattern: /\bdrain(?!ed)/i },
  { term: 'Toast', meaning: 'Heat in a dry pan or toaster until golden and fragrant.', pattern: /\btoast/i },
  { term: 'Caramelise', meaning: 'Cook slowly until the sugars in the food turn deep golden-brown.', pattern: /\bcarameli[sz]/i },
  { term: 'Al dente', meaning: 'Pasta cooked until tender but still slightly firm when bitten.', pattern: /\bal dente/i },
  { term: 'Garnish', meaning: 'Scatter on top just before serving (herbs, nuts, a squeeze of lemon).', pattern: /\bgarnish/i },
  { term: 'Bloom', meaning: 'Briefly fry ground spices in hot oil, or soak seeds in liquid, to bring out flavour or let them swell.', pattern: /\bbloom/i },
];

/** The cooking words a recipe's steps use, in the order above. */
export function cookingTermsIn(steps: readonly { text: string }[]): CookingTerm[] {
  const text = steps.map((s) => s.text).join(' ');
  return COOKING_TERMS.filter((t) => t.pattern.test(text));
}

/**
 * Splits a step into single actions, one per line: "Rub the chicken… Grill until cooked." →
 * ["Rub the chicken…", "Grill until cooked."]. Splits only at a full stop followed by a capital,
 * so "approx. 2" or "1.5 cm" stay whole.
 */
export function stepActions(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+(?=[A-Z“"(])/)
    .map((s) => s.trim())
    .filter(Boolean);
}
