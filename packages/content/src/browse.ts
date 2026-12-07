import { SMART_COLLECTIONS, dayPart, type DayPart, type DishType, type HealthTag, type MealType, type NonVegProtein, type Recipe, type SmartCollection } from '@tasty365/core';
import { photoFor } from './photos';

/**
 * Browse shortcuts shared by the web home page and the mobile home screen, so both
 * apps show the same rows and categories. Each one names a Discover filter.
 */
export type BrowseFilter = {
  meal?: MealType;
  type?: DishType;
  time?: number;
  tag?: HealthTag;
  diet?: 'vegan' | 'non_veg';
  meat?: NonVegProtein;
  /** Smart collection, e.g. `lighter` or `hearty`. */
  col?: SmartCollection;
};

/** Discover query string for a browse filter, e.g. `meal=dinner&time=30`. */
export function browseQuery(filter: BrowseFilter): string {
  return Object.entries(filter)
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join('&');
}

export type HomeRow = { id: string; title: string; subtitle: string; filter: BrowseFilter; match: (r: Recipe) => boolean };

export const HOME_ROWS: readonly HomeRow[] = [
  { id: 'row-quick', title: 'Quick weeknight dinners', subtitle: 'On the table in 30 minutes or less', filter: { meal: 'dinner', time: 30 }, match: (r) => r.mealTypes.includes('dinner') && r.totalMinutes <= 30 },
  { id: 'row-protein', title: 'High in protein', subtitle: 'Dal, paneer, eggs, chicken and more', filter: { tag: 'high_protein' }, match: (r) => r.healthTags.includes('high_protein') },
  { id: 'row-lighter', title: 'Lighter meals', subtitle: 'Filling, with protein and fibre, up to 400 kcal', filter: { col: 'lighter' }, match: SMART_COLLECTIONS.lighter.match },
  { id: 'row-hearty', title: 'Hearty meals', subtitle: 'More energy and protein in every serving', filter: { col: 'hearty' }, match: SMART_COLLECTIONS.hearty.match },
  { id: 'row-breakfast', title: 'Breakfast ideas', subtitle: 'Idli, parathas, oats and eggs', filter: { meal: 'breakfast' }, match: (r) => r.dishType === 'breakfast' },
  { id: 'row-smoothies', title: 'Smoothies', subtitle: 'Blended fruit, no added sugar', filter: { type: 'smoothie' }, match: (r) => r.dishType === 'smoothie' },
  { id: 'row-soups', title: 'Bowls of comfort', subtitle: 'Soups for every diet', filter: { type: 'soup' }, match: (r) => r.dishType === 'soup' },
  { id: 'row-lunch', title: 'For lunch', subtitle: 'Dal, rice, curries and bowls', filter: { meal: 'lunch' }, match: (r) => r.mealTypes.includes('lunch') && r.dishType !== 'side' && r.dishType !== 'smoothie' },
  { id: 'row-snacks', title: 'Evening snacks', subtitle: 'Chaat, makhana, sundal and more', filter: { meal: 'snack' }, match: (r) => r.mealTypes.includes('snack') && r.dishType !== 'dessert' },
  { id: 'row-desserts', title: 'Desserts', subtitle: 'Kheer, halwa, ladoo and shrikhand', filter: { type: 'dessert' }, match: (r) => r.dishType === 'dessert' },
];

type RowId = (typeof HOME_ROWS)[number]['id'];

/** Home row order for each part of the India day: what you'd cook next comes first. */
const ROW_ORDER: Record<DayPart, readonly string[]> = {
  morning: ['row-breakfast', 'row-smoothies', 'row-lunch', 'row-quick', 'row-protein', 'row-lighter', 'row-hearty', 'row-soups', 'row-snacks', 'row-desserts'],
  midday: ['row-lunch', 'row-protein', 'row-lighter', 'row-quick', 'row-hearty', 'row-soups', 'row-snacks', 'row-smoothies', 'row-breakfast', 'row-desserts'],
  evening: ['row-snacks', 'row-quick', 'row-soups', 'row-protein', 'row-lighter', 'row-hearty', 'row-lunch', 'row-smoothies', 'row-breakfast', 'row-desserts'],
  night: ['row-quick', 'row-soups', 'row-lighter', 'row-protein', 'row-hearty', 'row-snacks', 'row-lunch', 'row-breakfast', 'row-smoothies', 'row-desserts'],
};

const MORNING_TITLES: Partial<Record<RowId, Pick<HomeRow, 'title' | 'subtitle'>>> = {
  'row-breakfast': { title: 'Good morning: breakfast', subtitle: 'Idli, poha, parathas, oats and eggs' },
  'row-smoothies': { title: 'Morning smoothies', subtitle: 'Blended fruit, no added sugar' },
};

/**
 * Home rows for an hour of the India day (0–23). Mornings lead with breakfast and smoothies,
 * then lunch and dinner ideas; later in the day lunch, snacks or dinner come first.
 */
export function homeRowsFor(hour: number): HomeRow[] {
  const part = dayPart(hour);
  const byId = new Map(HOME_ROWS.map((r) => [r.id, r]));
  return ROW_ORDER[part].map((id) => {
    const row = byId.get(id)!;
    const retitle = part === 'morning' ? MORNING_TITLES[id] : undefined;
    return retitle ? { ...row, ...retitle } : row;
  });
}

/** Round photo shortcuts into Discover; `slug` is the recipe whose photo illustrates the category. */
export const BROWSE_CATEGORIES: readonly { label: string; slug: string; filter: BrowseFilter }[] = [
  { label: 'Salads', slug: 'greek-salad', filter: { type: 'salad' } },
  { label: 'Soups', slug: 'tomato-basil-soup', filter: { type: 'soup' } },
  { label: 'Breakfast', slug: 'masala-omelette', filter: { meal: 'breakfast' } },
  { label: 'Dal', slug: 'palak-dal', filter: { type: 'dal' } },
  { label: 'Curries', slug: 'chana-masala', filter: { type: 'curry' } },
  { label: 'Rice', slug: 'jeera-rice', filter: { type: 'rice' } },
  { label: 'Smoothies', slug: 'mango-lassi-smoothie', filter: { type: 'smoothie' } },
  { label: 'Snacks', slug: 'peanut-chaat', filter: { meal: 'snack' } },
  { label: 'Chicken', slug: 'tandoori-chicken', filter: { diet: 'non_veg', meat: 'chicken' } },
  { label: 'Fish', slug: 'kerala-fish-curry', filter: { diet: 'non_veg', meat: 'fish' } },
  { label: 'Vegan', slug: 'mexican-bean-salad', filter: { diet: 'vegan' } },
  { label: 'Lighter', slug: 'protein-power-salad', filter: { col: 'lighter' } },
  { label: 'Hearty', slug: 'chicken-shawarma-bowl', filter: { col: 'hearty' } },
];

/** Picks up to `limit` recipes, photographed ones first, in a stable order. */
export function pickRecipes(all: readonly Recipe[], match: (r: Recipe) => boolean, limit = 10): Recipe[] {
  return all
    .filter(match)
    .sort((a, b) => Number(!!photoFor(b.slug)) - Number(!!photoFor(a.slug)))
    .slice(0, limit);
}
