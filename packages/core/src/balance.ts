import { MAIN_DAILY_VALUES, MICRO_INFO, type MicroKey, type NutrientKey, type NutritionResult } from './nutrition';

/**
 * Balance score (1–10): a simple, published nutrient-density score for a recipe —
 * how much of the nutrients we want more of it provides, against those to limit,
 * per 500 kcal (so small and large portions compare fairly). General guidance for
 * comparing recipes, not a health rating for any person (docs/AI_RULES.md §9).
 */
export const BALANCE_SCORE_VERSION = 'balance-v1';
const PER_KCAL = 500;

export const BALANCE_POSITIVE = ['protein', 'fibre', 'potassiumMg', 'magnesiumMg', 'ironMg', 'calciumMg', 'vitaminCMg', 'vitaminAUg', 'folateUg'] as const;
export const BALANCE_NEGATIVE = ['satFat', 'sodiumMg', 'addedSugar'] as const;
type BalanceKey = (typeof BALANCE_POSITIVE)[number] | (typeof BALANCE_NEGATIVE)[number];

export interface BalanceItem {
  key: BalanceKey;
  label: string;
  amount: number;
  unit: string;
  /** % of the Daily Value per serving. */
  percentDV: number;
}
export interface BalanceScore {
  score: number;
  band: 'well' | 'moderate' | 'less';
  label: string;
  positives: BalanceItem[];
  negatives: BalanceItem[];
}

const LABELS: Record<string, string> = { protein: 'Protein', fibre: 'Fibre', satFat: 'Saturated fat', sodiumMg: 'Sodium', addedSugar: 'Added sugar' };
const UNITS: Record<string, string> = { protein: 'g', fibre: 'g', satFat: 'g', sodiumMg: 'mg', addedSugar: 'g' };

/** FDA Daily Value for added sugars. Total sugar isn't penalised: natural sugars in milk, curd and fruit are fine. */
const ADDED_SUGAR_DV = 50;

function item(key: BalanceKey, n: NutritionResult, addedSugarG: number): BalanceItem {
  if (key === 'addedSugar')
    return { key, label: LABELS[key]!, amount: addedSugarG, unit: 'g', percentDV: Math.round((addedSugarG / ADDED_SUGAR_DV) * 100) };
  const isMain = key in MAIN_DAILY_VALUES;
  const amount = isMain ? n.perServing[key as NutrientKey] : n.micros[key as MicroKey];
  const dv = isMain ? MAIN_DAILY_VALUES[key as NutrientKey] : MICRO_INFO[key as MicroKey].dv!;
  return {
    key,
    label: LABELS[key] ?? MICRO_INFO[key as MicroKey].label,
    amount,
    unit: UNITS[key] ?? MICRO_INFO[key as MicroKey].unit,
    percentDV: Math.round((amount / dv) * 100),
  };
}

/** `addedSugarG` per serving comes from the recipe (Recipe.addedSugarG). */
export function balanceScore(n: NutritionResult, addedSugarG = 0): BalanceScore {
  const factor = PER_KCAL / Math.max(n.perServing.kcal, 100);
  const share = (i: BalanceItem) => Math.min(1, (i.percentDV / 100) * factor);
  const positives = BALANCE_POSITIVE.map((k) => item(k, n, addedSugarG));
  const negatives = BALANCE_NEGATIVE.map((k) => item(k, n, addedSugarG));
  const pos = positives.reduce((s, i) => s + share(i), 0) / positives.length;
  const neg = negatives.reduce((s, i) => s + share(i), 0) / negatives.length;
  const raw = Math.max(1, Math.min(10, 1 + 9 * (0.5 + (pos - neg)) ));
  const score = Math.round(raw * 10) / 10;
  const band = score >= 7 ? 'well' : score >= 4.5 ? 'moderate' : 'less';
  return {
    score,
    band,
    label: band === 'well' ? 'Well balanced' : band === 'moderate' ? 'Moderately balanced' : 'Less balanced',
    positives: positives.sort((a, b) => b.percentDV - a.percentDV),
    negatives: negatives.sort((a, b) => b.percentDV - a.percentDV),
  };
}
