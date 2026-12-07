import { cookWith, isPantryStaple } from './cook-with';
import type { UserConstraints } from './diet';
import { SMART_COLLECTIONS, discoverRecipes, matchesFilters, matchesQuery, type RecipeFilters, type SmartCollection } from './discover';
import { CUISINE_LABELS, DISH_TYPE_LABELS, MEAL_TYPE_LABELS, NON_VEG_PROTEIN_LABELS } from './labels';
import { textMatchesTerm, words, type MatchableIngredient } from './match';
import { HEALTH_TAG_RULES } from './nutrition';
import type { Recipe } from './recipe';
import { CUISINES, type Cuisine, type DishType, type HealthTag, type MealType, type NonVegProtein } from './vocabulary';

/**
 * "Ask" — a question box over the recipe database.
 *
 * Answers come from a provider. The one that ships reads the question with fixed rules and
 * answers only with existing recipes, through the same safety filter as every list
 * (AI_RULES §5, §12). An AI provider can be added later behind the same interface; it must
 * run server-side (§11) and its suggestions must still pass checkSuitability (§7).
 */

export const ASSISTANT_QUESTION_MAX = 200;
export const ASSISTANT_RESULTS = 6;

export type AssistantTopic = 'recipes' | 'health' | 'swap';

export interface AssistantIntent {
  topic: AssistantTopic;
  filters: RecipeFilters;
  /** Ingredient ids the person mentioned ("with paneer and spinach"). */
  ingredients: string[];
  /** Words we didn't recognise, tried as a recipe search. */
  leftover: string;
  /** Plain-language list of what we understood, shown as chips. */
  understood: string[];
}

export interface AssistantRecipe {
  recipe: Recipe;
  /** Facts from the recipe's derived data, never invented. */
  facts: string;
  /** For ingredient questions: what else you'd need. */
  missing?: string[];
}

export interface AssistantAnswer {
  question: string;
  intent: AssistantIntent;
  message: string;
  recipes: AssistantRecipe[];
  /** Matching recipes hidden by the person's (and family's) diet and allergies. */
  hiddenForUser: number;
  /** Which provider answered. */
  source: string;
}

export interface AssistantContext {
  user: UserConstraints | null;
}

export interface AssistantProvider {
  readonly id: string;
  /** Shown under answers so people know where they come from. */
  readonly attribution: string;
  answer(question: string, ctx: AssistantContext): Promise<AssistantAnswer>;
}

/** Example questions shown before anything is asked. Each must give results (tested). */
export const ASSISTANT_EXAMPLES = [
  'Quick vegetarian dinner under 30 minutes',
  'High-protein breakfast',
  'What can I make with paneer and spinach?',
  'Light lunch for the tiffin',
  'Kerala fish curry',
] as const;

// ---------- Reading the question ----------

const MEALS: [RegExp, MealType][] = [
  [/\b(breakfast|nashta|nasta|morning)\b/, 'breakfast'],
  [/\b(lunch)\b/, 'lunch'],
  [/\b(dinner|supper|tonight)\b/, 'dinner'],
  [/\b(snacks?|evening tea|tea time|teatime)\b/, 'snack'],
];
const PROTEINS: [RegExp, NonVegProtein][] = [
  [/\b(eggs?|anda|omelett?e?s?)\b/, 'egg'],
  [/\b(chicken|murgh)\b/, 'chicken'],
  [/\b(mutton|lamb|goat|gosht)\b/, 'mutton'],
  [/\b(fish|machli|machhi|meen)\b/, 'fish'],
  [/\b(prawns?|shrimps?|jhinga)\b/, 'prawn'],
  [/\b(beef)\b/, 'beef'],
];
const HEALTH: [RegExp, HealthTag][] = [
  [/\b(high[ -]?protein|protein[ -]?(rich|packed)|more protein|lots of protein)\b/, 'high_protein'],
  [/\b(high[ -]?fib(re|er)|fib(re|er)[ -]?rich|more fib(re|er))\b/, 'high_fibre'],
  [/\b(low[ -]?(sodium|salt)|less salt|lower sodium)\b/, 'lower_sodium'],
  [/\b(low[ -]?(sat(urated)?)[ -]?fat)\b/, 'lower_saturated_fat'],
  [/\b(balanced)\b/, 'balanced'],
];
const COLLECTIONS: [RegExp, SmartCollection][] = [
  [/\b(no[ -]?(added[ -])?sugar|sugar[ -]?free|without sugar|unsweetened|no jaggery)\b/, 'no_added_sugar'],
  [/\b(less|low|lower|little|reduced)[ -]?sugar\b/, 'lower_sugar'],
  [/\b(light|lighter|low[ -]?cal(orie)?s?)\b/, 'lighter'],
  [/\b(hearty|filling|heavy)\b/, 'hearty'],
  [/\b(one[ -]?pot|one[ -]?pan)\b/, 'one_pot'],
  [/\b(budget|cheap|affordable|inexpensive)\b/, 'budget'],
  [/\b(beginners?|first[ -]time|never cooked)\b/, 'beginner'],
  [/\b(meal[ -]?prep|make ahead|batch cook(ing)?)\b/, 'meal_prep'],
  [/\b(tiffin|lunch ?box|dabba|packed lunch)\b/, 'tiffin'],
];
const DISHES: [RegExp, DishType][] = [
  [/\b(soups?)\b/, 'soup'],
  [/\b(salads?)\b/, 'salad'],
  [/\b(smoothies?)\b/, 'smoothie'],
  // "sweet" alone means dessert, but not in "sweet potato" or "sweet corn".
  [/\b(desserts?|sweet dish(es)?|sweets?(?![ -](potato|potatoes|corn))|mithai|meetha)\b/, 'dessert'],
  [/\b(curry|curries|gravy)\b/, 'curry'],
];
const CUISINE_WORDS: [RegExp, Cuisine][] = [
  ...CUISINES.filter((c) => c !== 'other').map((c): [RegExp, Cuisine] => [new RegExp(`\\b${CUISINE_LABELS[c].toLowerCase().replace(/\s+/g, '[ -]?')}\\b`), c]),
  [/\b(tamil|chettinad)\b/, 'tamil'],
  [/\b(odia|oriya)\b/, 'odia'],
  [/\b(kannada|udupi|mangalorean)\b/, 'karnataka'],
  [/\b(marathi)\b/, 'maharashtrian'],
  [/\b(fusion)\b/, 'indian_fusion'],
];

/** Medical and weight questions get a safe reply instead of advice (AI_RULES §9, §10). */
const HEALTH_QUESTION =
  /\b(diabet\w*|sugar patient|blood pressure|hypertension|bp|cholesterol|pcos|pcod|thyroid|kidney|liver|heart (disease|patient)|cure\w*|heal\w*|treat\w*|medicine|medical|disease|cancer|pregnan\w*|weight|lose|losing|slim\w*|fat loss|burn fat|gain|bulk\w*|calories should|how many calories|calorie target)\b/;
const SWAP_QUESTION = /\b(instead of|substitut\w*|replace\w*|swap\w*|alternative to|replacement for|don'?t have|do not have|out of)\b/;

const STOP = new Set(
  'a an and any are can could do dish dishes easy eat food for from give good have healthy help i idea ideas in indian is it make me meal meals mins minute minutes my need of on or please quick quickly recipe recipes show some something suggest that the to today under using want we what whats which with within without you your fast less than hour half hours ready time cook cooking cooked made get got let lets like would should family kids kid'.split(' '),
);

const cut = (text: string, re: RegExp) => text.replace(new RegExp(re.source, 'g'), ' ');

/** Reads a question into recipe filters. Pure and deterministic. */
export function parseQuestion(question: string, ingredients: ReadonlyMap<string, MatchableIngredient>): AssistantIntent {
  const text = question.toLowerCase().replace(/[’']/g, "'").slice(0, ASSISTANT_QUESTION_MAX);
  let rest = ` ${text.replace(/[^\p{L}\p{M}\p{N}'\s-]/gu, ' ')} `;
  const filters: RecipeFilters = {};
  const understood: string[] = [];
  const take = (re: RegExp) => {
    if (!re.test(rest)) return false;
    rest = cut(rest, re);
    return true;
  };

  const topic: AssistantTopic = HEALTH_QUESTION.test(text) ? 'health' : SWAP_QUESTION.test(text) ? 'swap' : 'recipes';
  if (topic === 'health') rest = cut(rest, HEALTH_QUESTION);
  if (topic === 'swap') rest = cut(rest, SWAP_QUESTION);

  for (const [re, m] of MEALS) if (!filters.mealType && take(re)) filters.mealType = m;

  // Time: "under 20 min", "in 15 minutes", "half an hour", "quick".
  const mins = rest.match(/\b(?:under|in|within|less than|max(?:imum)?|upto|up to)?\s*(\d{1,3})\s*(?:-?\s*)(?:min|mins|minutes?)\b/);
  const hours = rest.match(/\b(half an hour|an hour|one hour|1 hour)\b/);
  if (mins) {
    filters.maxMinutes = Math.max(5, Number(mins[1]));
    rest = rest.replace(mins[0], ' ');
  } else if (hours) {
    filters.maxMinutes = hours[1] === 'half an hour' ? 30 : 60;
    rest = rest.replace(hours[0], ' ');
  } else if (take(/\b(quick|quickly|fast|in a hurry|hurry|rushed|busy)\b/)) filters.maxMinutes = 30;
  if (filters.maxMinutes) understood.push(`Ready in ${filters.maxMinutes} min or less`);

  if (take(/\bvegan\b|\bplant[ -]?based\b/)) filters.veg = 'vegan';
  else if (take(/\bnon[ -]?veg(etarian)?\b/)) filters.veg = 'non_veg';
  else if (take(/\b(veg|vegetarian|veggie|shakahari)\b/)) filters.veg = 'veg';

  for (const [re, p] of PROTEINS) if (!filters.protein && filters.veg !== 'veg' && filters.veg !== 'vegan' && take(re)) filters.protein = p;
  for (const [re, h] of HEALTH) if (!filters.healthTag && take(re)) filters.healthTag = h;
  // Only one collection applies; other collection words are dropped rather than searched for.
  for (const [re, c] of COLLECTIONS) if (take(re)) filters.collection ??= c;
  for (const [re, c] of CUISINE_WORDS) if (!filters.cuisine && take(re)) filters.cuisine = c;
  for (const [re, d] of DISHES) if (!filters.dishType && take(re)) filters.dishType = d;

  if (filters.mealType) understood.unshift(MEAL_TYPE_LABELS[filters.mealType]);
  if (filters.veg) understood.push(filters.veg === 'vegan' ? 'Vegan' : filters.veg === 'veg' ? 'Vegetarian' : 'Non-vegetarian');
  if (filters.protein) understood.push(NON_VEG_PROTEIN_LABELS[filters.protein]);
  if (filters.healthTag) understood.push(HEALTH_TAG_RULES[filters.healthTag].label);
  if (filters.collection) understood.push(SMART_COLLECTIONS[filters.collection].label);
  if (filters.cuisine) understood.push(CUISINE_LABELS[filters.cuisine]);
  if (filters.dishType) understood.push(DISH_TYPE_LABELS[filters.dishType]);

  // Ingredients by name, Hindi name or alias, longest names first ("toor dal" before "dal").
  let found: string[] = [];
  const terms = [...ingredients.entries()]
    .flatMap(([id, i]) => [i.name, i.hindi ?? '', ...(i.aliases ?? [])].filter((t) => t.length > 2).map((t) => ({ id, t })))
    .sort((a, b) => b.t.length - a.t.length);
  for (const { id, t } of terms) {
    if (found.includes(id) || !textMatchesTerm(rest, t)) continue;
    rest = removeWords(rest, t, `qqx${found.length}qqx`);
    found.push(id);
  }
  // In the order they were asked ("paneer and spinach"), using the placeholders left behind.
  const spot = (id: string) => rest.indexOf(`qqx${found.indexOf(id)}qqx`);
  found = [...found].sort((a, b) => spot(a) - spot(b));
  rest = rest.replace(/qqx\d+qqx/g, ' ');
  for (const id of found) understood.push(`With ${ingredients.get(id)!.name.toLowerCase()}`);

  const leftover = words(rest)
    .filter((w) => !STOP.has(w) && !/^\d+$/.test(w) && w.length > 1)
    .join(' ');
  if (leftover && !found.length) understood.push(`“${leftover}”`);
  return { topic, filters, ingredients: found, leftover, understood };
}

/** Replaces the term with a placeholder that keeps its position but can't match again. */
function removeWords(text: string, term: string, mark: string): string {
  const t = words(term);
  const x = words(text);
  for (let i = 0; i + t.length <= x.length; i++)
    if (t.every((w, j) => x[i + j] === w)) return ` ${[...x.slice(0, i), mark, ...x.slice(i + t.length)].join(' ')} `;
  return text;
}

// ---------- Answering from the recipe database ----------

const facts = (r: Recipe) => {
  const n = r.nutrition.perServing;
  return `${r.totalMinutes} min · ${Math.round(n.kcal)} kcal · ${Math.round(n.protein)} g protein a serving`;
};

const HEALTH_REPLY =
  'I can’t give medical, diet or weight advice — for that, please talk to a doctor or a registered dietitian. I can find recipes by what’s in them, using calculated nutrition.';
const SWAP_REPLY = 'Ingredient swaps aren’t available yet: we only suggest swaps we’ve checked, and we haven’t checked any yet.';

/**
 * Order answers from derived data only. Side dishes go last unless asked for. For main meals
 * and protein questions, more protein first (a fuller plate); otherwise quickest first when a
 * time limit was given.
 */
function rank(list: Recipe[], f: RecipeFilters): Recipe[] {
  const side = (r: Recipe) => (r.dishType === 'side' && f.dishType !== 'side' ? 1 : 0);
  // Sugar questions: least sugar first; recipes with incomplete sugar data go after those with full data.
  const sugar = (r: Recipe) => ((r.nutrition.incomplete ?? []).includes('sugar') ? 1000 : 0) + r.nutrition.perServing.sugar;
  const bySugar = f.collection === 'lower_sugar' || f.collection === 'no_added_sugar';
  const byProtein = f.healthTag === 'high_protein' || f.mealType === 'lunch' || f.mealType === 'dinner';
  const by = bySugar ? sugar : byProtein ? (r: Recipe) => -r.nutrition.perServing.protein : f.maxMinutes ? (r: Recipe) => r.totalMinutes : () => 0;
  return [...list].sort((a, b) => side(a) - side(b) || by(a) - by(b) || a.title.localeCompare(b.title));
}

/** Answers a question from the given recipes only. Synchronous core of the database provider. */
export function answerFromRecipes(
  question: string,
  recipes: readonly Recipe[],
  ingredients: ReadonlyMap<string, MatchableIngredient>,
  user: UserConstraints | null,
): AssistantAnswer {
  const intent = parseQuestion(question, ingredients);
  const { filters } = intent;
  const base = { question, intent, source: 'recipe_database' };
  const hasFilters = Object.keys(filters).length > 0;
  const preface = intent.topic === 'health' ? `${HEALTH_REPLY} ` : intent.topic === 'swap' ? `${SWAP_REPLY} ` : '';

  if (!hasFilters && !intent.ingredients.length && !intent.leftover)
    return {
      ...base,
      message: preface || 'Tell me what you’d like to cook — a meal, an ingredient, a time limit or a cuisine.',
      recipes: [],
      hiddenForUser: 0,
    };
  // Health and swap questions only get recipes when they also asked for something we can search.
  if (intent.topic !== 'recipes' && !hasFilters && !intent.ingredients.length)
    return { ...base, message: preface.trim(), recipes: [], hiddenForUser: 0 };

  if (intent.ingredients.length) {
    const all = cookWith(recipes, intent.ingredients, null, { maxMinutes: filters.maxMinutes, mealType: filters.mealType }).filter((m) =>
      matchesFilters(m.recipe, filters),
    );
    const safe = user ? cookWith(recipes, intent.ingredients, user, { maxMinutes: filters.maxMinutes, mealType: filters.mealType }).filter((m) => matchesFilters(m.recipe, filters)) : all;
    const top = safe.slice(0, ASSISTANT_RESULTS).map((m) => ({ recipe: m.recipe, facts: facts(m.recipe), missing: m.missing }));
    const names = intent.ingredients.map((id) => ingredients.get(id)!.name.toLowerCase());
    return {
      ...base,
      message: preface + (top.length ? `Recipes that use ${listJoin(names)}, best match first.` : `I couldn’t find a recipe that uses ${listJoin(names)}${hasFilters ? ' with those choices' : ''}.`),
      recipes: top,
      hiddenForUser: all.length - safe.length,
    };
  }

  let used: RecipeFilters = filters;
  let found = discoverRecipes(recipes, { ...filters, query: intent.leftover || undefined }, user);
  let message = '';
  if (intent.leftover && !found.recipes.length && !found.hiddenForUser) {
    // The unknown words found nothing: answer from the parts we did understand.
    found = hasFilters ? discoverRecipes(recipes, filters, user) : { recipes: [], hiddenForUser: 0 };
    message = `I couldn’t find recipes for “${intent.leftover}”. `;
    used = filters;
  } else if (intent.leftover) used = { ...filters, query: intent.leftover };
  const top = rank(found.recipes, used).slice(0, ASSISTANT_RESULTS);
  message += top.length
    ? found.recipes.length > top.length
      ? `Here are ${top.length} of ${found.recipes.length} matching recipes.`
      : `${found.recipes.length === 1 ? 'One recipe matches' : `${found.recipes.length} recipes match`}.`
    : hasFilters
      ? 'No recipes match all of that yet — try removing a choice.'
      : '';
  return { ...base, message: (preface + message).trim(), recipes: top.map((r) => ({ recipe: r, facts: facts(r) })), hiddenForUser: found.hiddenForUser };
}

const listJoin = (xs: string[]) => (xs.length < 2 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

/** The default provider: rules plus the recipe database. No AI, no network, no cost. */
export function recipeDatabaseProvider(recipes: readonly Recipe[], ingredients: ReadonlyMap<string, MatchableIngredient>): AssistantProvider {
  return {
    id: 'recipe_database',
    attribution: 'Answers come from our recipe database, with nutrition calculated from ingredients. No AI is used.',
    answer: async (question, ctx) => answerFromRecipes(question, recipes, ingredients, ctx.user),
  };
}

/** Ingredients worth matching in questions: not pantry staples like salt or oil. */
export function askableIngredients<T extends MatchableIngredient & { aisle: Parameters<typeof isPantryStaple>[0]['aisle'] }>(
  all: ReadonlyMap<string, T>,
): Map<string, T> {
  return new Map([...all].filter(([id, i]) => !isPantryStaple({ aisle: i.aisle, ingredient: id })));
}

const QUESTION_START = /^\s*(what|whats|what's|which|how|can|could|should|show|suggest|give|find|i want|i have|i need|need|any|is there|are there)\b/i;

/**
 * Where a search box should send this text: a question goes to Ask, a few plain words
 * ("paneer", "chicken curry") to the keyword search in Discover.
 */
export function searchDestination(text: string, ingredients: ReadonlyMap<string, MatchableIngredient>): 'ask' | 'discover' {
  const t = text.trim();
  if (!t) return 'discover';
  const i = parseQuestion(t, ingredients);
  if (i.topic !== 'recipes' || QUESTION_START.test(t) || t.endsWith('?')) return 'ask';
  const understoodSomething = Object.keys(i.filters).length > 0 || i.ingredients.length > 0;
  return words(t).length >= 3 && understoodSomething ? 'ask' : 'discover';
}

/**
 * Shown under every health reply: the same neutral list whatever condition was named, so it
 * never implies a recipe suits a condition (AI_RULES §9). Each describes the food by a
 * published nutrition rule and opens Discover with that filter.
 */
export const NUTRITION_BROWSE_LINKS = [
  { label: HEALTH_TAG_RULES.high_fibre.label, params: { tag: 'high_fibre' } },
  { label: HEALTH_TAG_RULES.high_protein.label, params: { tag: 'high_protein' } },
  { label: HEALTH_TAG_RULES.lower_sodium.label, params: { tag: 'lower_sodium' } },
  { label: HEALTH_TAG_RULES.lower_saturated_fat.label, params: { tag: 'lower_saturated_fat' } },
  { label: HEALTH_TAG_RULES.balanced.label, params: { tag: 'balanced' } },
  { label: SMART_COLLECTIONS.lower_sugar.label, params: { col: 'lower_sugar' } },
  { label: SMART_COLLECTIONS.no_added_sugar.label, params: { col: 'no_added_sugar' } },
  { label: SMART_COLLECTIONS.lighter.label, params: { col: 'lighter' } },
] as const satisfies readonly { label: string; params: Record<string, string> }[];
