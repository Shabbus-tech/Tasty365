import type { Aisle, Allergen, Animal, IngredientInfo, NonVegProtein } from '@tasty365/core';
import raw from '../data/ingredients.json';
import { USDA_DATASET, USDA_FOODS } from './usda.generated';

interface CatalogueEntry {
  id: string;
  name: string;
  aliases?: string[];
  hindi?: string;
  fdcId: number | null;
  animal: Animal;
  protein?: NonVegProtein;
  aisle: Aisle;
  allergens: Allergen[];
  jainExcluded: boolean;
  approximate?: boolean;
  /** USDA portion label (e.g. 'medium (2-1/2" dia)') or grams. */
  piece?: string | number;
  pieceName?: string;
  overrides?: Partial<Record<'tsp' | 'tbsp' | 'cup', number>>;
  note?: string;
}

const firstPortion = (portions: Record<string, number>, re: RegExp) =>
  Object.entries(portions).find(([label]) => re.test(label))?.[1];

function toInfo(e: CatalogueEntry): IngredientInfo {
  const usda = e.fdcId ? USDA_FOODS[String(e.fdcId)] : undefined;
  if (e.fdcId && !usda) throw new Error(`ingredient ${e.id}: FDC ${e.fdcId} missing from usda.generated.ts — re-run scripts/build-ingredient-data.py`);
  const portions = usda?.portions ?? {};
  let piece: number | undefined;
  if (typeof e.piece === 'number') piece = e.piece;
  else if (typeof e.piece === 'string') {
    piece = portions[e.piece];
    if (piece === undefined) throw new Error(`ingredient ${e.id}: USDA portion "${e.piece}" not found`);
  }
  const gramsPer: IngredientInfo['gramsPer'] = {
    tsp: e.overrides?.tsp ?? firstPortion(portions, /^tsp\b/),
    tbsp: e.overrides?.tbsp ?? firstPortion(portions, /^tbsp\b/),
    cup: e.overrides?.cup ?? portions['cup'] ?? firstPortion(portions, /^cup\b/),
    piece,
  };
  for (const k of Object.keys(gramsPer) as (keyof typeof gramsPer)[]) if (gramsPer[k] === undefined) delete gramsPer[k];
  return {
    id: e.id,
    name: e.name,
    hindi: e.hindi,
    aliases: e.aliases,
    per100g: usda ? usda.per100g : null,
    micros: usda ? usda.micros : null,
    source: usda ? { dataset: USDA_DATASET, fdcId: e.fdcId!, description: usda.description } : null,
    gramsPer,
    pieceName: e.pieceName,
    animal: e.animal,
    protein: e.protein,
    aisle: e.aisle,
    allergens: e.allergens,
    jainExcluded: e.jainExcluded,
    approximate: e.approximate,
    note: e.note,
  };
}

export const INGREDIENTS: ReadonlyMap<string, IngredientInfo> = new Map(
  (raw.ingredients as CatalogueEntry[]).map((e) => [e.id, toInfo(e)]),
);

export const NUTRITION_SOURCE_NOTE = raw.source;
