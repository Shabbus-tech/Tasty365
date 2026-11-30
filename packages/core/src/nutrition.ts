import type { Allergen, HealthTag, NonVegProtein } from './vocabulary';

/**
 * Nutrition engine (blueprint §12, docs/AI_RULES.md). Nutrition is always calculated
 * from ingredient weights × food composition data — never estimated by AI.
 */

export const NUTRITION_CALCULATION_VERSION = 'v1';

export const NUTRIENT_KEYS = ['kcal', 'protein', 'carbs', 'fat', 'fibre', 'sugar', 'sodiumMg', 'satFat'] as const;
export type NutrientKey = (typeof NUTRIENT_KEYS)[number];
export type Nutrients = Record<NutrientKey, number>;

export const NUTRIENT_LABELS: Record<NutrientKey, { label: string; unit: 'kcal' | 'g' | 'mg' }> = {
  kcal: { label: 'Calories', unit: 'kcal' },
  protein: { label: 'Protein', unit: 'g' },
  carbs: { label: 'Carbohydrates', unit: 'g' },
  fat: { label: 'Fat', unit: 'g' },
  fibre: { label: 'Fibre', unit: 'g' },
  sugar: { label: 'Sugar', unit: 'g' },
  sodiumMg: { label: 'Sodium', unit: 'mg' },
  satFat: { label: 'Saturated fat', unit: 'g' },
};

export const UNITS = ['g', 'ml', 'tsp', 'tbsp', 'cup', 'katori', 'piece', 'pinch'] as const;
export type Unit = (typeof UNITS)[number];

/** Standard kitchen volumes. A katori is taken as 150 ml (0.625 of a 240 ml cup). */
const KATORI_PER_CUP = 150 / 240;
const PINCH_GRAMS = 0.3;

export type Animal = 'none' | 'dairy' | 'honey' | 'egg' | 'fish' | 'shellfish' | 'meat';

/** Shop section, used to group the grocery list. 'none' = never bought (water). */
export const AISLES = ['vegetables', 'grains_pulses', 'dairy_eggs', 'meat_fish', 'oils_nuts', 'spices_pantry', 'none'] as const;
export type Aisle = (typeof AISLES)[number];

export interface IngredientInfo {
  id: string;
  name: string;
  hindi?: string;
  /** Other names people use (e.g. brinjal, baingan for eggplant), for matching allergies and dislikes. */
  aliases?: string[];
  /** Composition per 100 g; null for ingredients with no nutritional contribution (water). */
  per100g: Record<NutrientKey, number | null> | null;
  source: { dataset: string; fdcId: number; description: string } | null;
  gramsPer: Partial<Record<'tsp' | 'tbsp' | 'cup' | 'piece', number>>;
  pieceName?: string;
  animal: Animal;
  /** Which non-veg sub-filter this ingredient puts a recipe in (eggs, meat, fish, shellfish). */
  protein?: NonVegProtein;
  aisle: Aisle;
  allergens: Allergen[];
  jainExcluded: boolean;
  /** Composition taken from the closest available food (e.g. paneer ← queso fresco). */
  approximate?: boolean;
  note?: string;
}

export interface IngredientLine {
  ingredient: string;
  quantity: number;
  unit: Unit;
  note?: string;
  /** Optional garnish etc. — excluded from nutrition. */
  optional?: boolean;
}

export class NutritionError extends Error {}

/** Converts a recipe line to grams using ingredient-specific portion weights. */
export function toGrams(line: IngredientLine, info: IngredientInfo): number {
  const q = line.quantity;
  if (!(q > 0)) throw new NutritionError(`${info.id}: quantity must be positive`);
  const per = info.gramsPer;
  const need = (k: keyof IngredientInfo['gramsPer']) => {
    const g = per[k];
    if (g === undefined) throw new NutritionError(`${info.id}: no gram weight for unit "${line.unit}"`);
    return g;
  };
  switch (line.unit) {
    case 'g':
      return q;
    case 'ml':
      // density from the cup weight when known (e.g. oil ≈ 0.91 g/ml), else water-like
      return q * (per.cup !== undefined ? per.cup / 240 : 1);
    case 'tsp':
      return q * (per.tsp ?? (per.tbsp !== undefined ? per.tbsp / 3 : need('tsp')));
    case 'tbsp':
      return q * (per.tbsp ?? (per.tsp !== undefined ? per.tsp * 3 : need('tbsp')));
    case 'cup':
      return q * need('cup');
    case 'katori':
      return q * need('cup') * KATORI_PER_CUP;
    case 'piece':
      return q * need('piece');
    case 'pinch':
      return q * PINCH_GRAMS;
  }
}

/** Missing values that are zero by nature (animal foods contain no fibre or sugar to speak of). */
const ZERO_BY_NATURE: Partial<Record<Animal, NutrientKey[]>> = {
  meat: ['fibre', 'sugar'],
  fish: ['fibre', 'sugar'],
  shellfish: ['fibre', 'sugar'],
  egg: ['fibre'],
};

/** An ingredient with a missing value counts as "significant" above this share of recipe weight. */
const SIGNIFICANT_SHARE = 0.02;

export interface NutritionResult {
  perServing: Nutrients;
  /** Nutrients where a significant ingredient had no data — shown as partial. */
  incomplete: NutrientKey[];
  servings: number;
  totalGrams: number;
  calculationVersion: string;
  sources: string[];
  /** Significant ingredients whose values come from a similar food, so totals are approximate. */
  approximations: string[];
}

export function calculateNutrition(
  lines: readonly IngredientLine[],
  catalogue: ReadonlyMap<string, IngredientInfo>,
  servings: number,
): NutritionResult {
  if (!(servings > 0)) throw new NutritionError('servings must be positive');
  const total = Object.fromEntries(NUTRIENT_KEYS.map((k) => [k, 0])) as Nutrients;
  const weights: { grams: number; info: IngredientInfo }[] = [];
  for (const line of lines) {
    const info = catalogue.get(line.ingredient);
    if (!info) throw new NutritionError(`unknown ingredient "${line.ingredient}"`);
    if (line.optional) continue;
    weights.push({ grams: toGrams(line, info), info });
  }
  const totalGrams = weights.reduce((s, w) => s + w.grams, 0);
  const solidGrams = weights.filter((w) => w.info.per100g).reduce((s, w) => s + w.grams, 0) || 1;
  const incomplete = new Set<NutrientKey>();
  const sources = new Set<string>();
  const approximations = new Set<string>();
  for (const { grams, info } of weights) {
    if (!info.per100g) continue;
    if (info.source) sources.add(info.source.dataset);
    if (info.approximate && grams / solidGrams > SIGNIFICANT_SHARE) approximations.add(info.name);
    for (const k of NUTRIENT_KEYS) {
      const v = info.per100g[k];
      if (v === null) {
        const natural = ZERO_BY_NATURE[info.animal]?.includes(k);
        if (!natural && grams / solidGrams > SIGNIFICANT_SHARE) incomplete.add(k);
        continue;
      }
      total[k] += (v * grams) / 100;
    }
  }
  const perServing = Object.fromEntries(NUTRIENT_KEYS.map((k) => [k, round(total[k] / servings, k)])) as Nutrients;
  return {
    perServing,
    incomplete: NUTRIENT_KEYS.filter((k) => incomplete.has(k)),
    servings,
    totalGrams: Math.round(totalGrams),
    calculationVersion: NUTRITION_CALCULATION_VERSION,
    sources: [...sources],
    approximations: [...approximations],
  };
}

function round(v: number, k: NutrientKey): number {
  if (k === 'kcal' || k === 'sodiumMg') return Math.round(v);
  return Math.round(v * 10) / 10;
}

/**
 * Health tags from measurable per-serving rules (docs/AI_RULES.md §8). These are
 * Tasty365 house definitions, shown with their thresholds — not regulatory claims.
 */
export const HEALTH_TAG_RULES: Record<HealthTag, { label: string; rule: string; test: (n: Nutrients) => boolean }> = {
  high_protein: {
    label: 'High protein',
    rule: 'At least 15 g protein and 20% of calories from protein per serving',
    test: (n) => n.protein >= 15 && (n.protein * 4) / Math.max(n.kcal, 1) >= 0.2,
  },
  high_fibre: { label: 'High fibre', rule: 'At least 6 g fibre per serving', test: (n) => n.fibre >= 6 },
  lower_sodium: { label: 'Lower sodium', rule: 'At most 400 mg sodium per serving', test: (n) => n.sodiumMg <= 400 },
  lower_saturated_fat: { label: 'Lower saturated fat', rule: 'At most 3 g saturated fat per serving', test: (n) => n.satFat <= 3 },
  lighter_portion: { label: 'Lighter portion', rule: 'At most 400 kcal per serving', test: (n) => n.kcal <= 400 },
  balanced: {
    label: 'Balanced',
    rule: '10–35% of calories from protein, at most 35% from fat, at least 4 g fibre per serving',
    test: (n) => {
      const kcal = Math.max(n.kcal, 1);
      const p = (n.protein * 4) / kcal;
      return p >= 0.1 && p <= 0.35 && (n.fat * 9) / kcal <= 0.35 && n.fibre >= 4;
    },
  },
};

/** Tags whose rule holds. A tag is never awarded on a nutrient with partial data. */
export function deriveHealthTags(n: Nutrients, incomplete: readonly NutrientKey[] = []): HealthTag[] {
  const uses: Record<HealthTag, NutrientKey[]> = {
    high_protein: ['protein', 'kcal'],
    high_fibre: ['fibre'],
    lower_sodium: ['sodiumMg'],
    lower_saturated_fat: ['satFat'],
    lighter_portion: ['kcal'],
    balanced: ['protein', 'fat', 'fibre', 'kcal'],
  };
  return (Object.keys(HEALTH_TAG_RULES) as HealthTag[]).filter(
    (t) => !uses[t].some((k) => incomplete.includes(k)) && HEALTH_TAG_RULES[t].test(n),
  );
}

/** Scales a per-recipe amount for a different number of servings. */
export function scaleQuantity(quantity: number, fromServings: number, toServings: number): number {
  return (quantity * toServings) / fromServings;
}

/** Friendly kitchen formatting: 0.5 → "½", 1.25 → "1¼", 2.333 → "2⅓". */
export function formatQuantity(q: number, tolerance = 0.04): string {
  const whole = Math.floor(q + 1e-9);
  const frac = q - whole;
  const fractions: [number, string][] = [[0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];
  let best = fractions[0]!;
  for (const f of fractions) if (Math.abs(frac - f[0]) < Math.abs(frac - best[0])) best = f;
  if (Math.abs(frac - best[0]) > tolerance) return String(Math.round(q * 10) / 10);
  const w = best[0] === 1 ? whole + 1 : whole;
  if (w === 0 && best[1]) return best[1];
  return `${w || ''}${best[1]}` || '0';
}

const UNIT_LABEL: Record<Exclude<Unit, 'piece'>, [string, string]> = {
  g: ['g', 'g'],
  ml: ['ml', 'ml'],
  tsp: ['tsp', 'tsp'],
  tbsp: ['tbsp', 'tbsp'],
  cup: ['cup', 'cups'],
  katori: ['katori', 'katoris'],
  pinch: ['pinch', 'pinches'],
};

/**
 * Amount text for an ingredient line, scaled to the chosen servings:
 * "200 g", "1½ tsp", "4 cloves", "2 medium", "1" (a green chilli).
 */
export function formatAmount(line: Pick<IngredientLine, 'quantity' | 'unit'> & { pieceName?: string }, fromServings: number, toServings: number): string {
  const q = scaleQuantity(line.quantity, fromServings, toServings);
  const metric = line.unit === 'g' || line.unit === 'ml';
  // Spoons and cups round to the nearest everyday fraction (¼ ⅓ ½ ⅔ ¾).
  const text = metric ? String(q >= 20 ? Math.round(q / 5) * 5 : Math.round(q)) : formatQuantity(q, 0.1);
  const plural = q > 1.01;
  if (line.unit === 'piece') {
    const name = line.pieceName ?? '';
    if (!name) return text;
    const pluralName = plural && /^(clove|piece|leaf)$|piece$/.test(name) ? `${name}s` : name;
    return `${text} ${pluralName}`;
  }
  const [one, many] = UNIT_LABEL[line.unit];
  return `${text} ${plural ? many : one}`;
}
