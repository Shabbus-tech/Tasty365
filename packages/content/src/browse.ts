import { SMART_COLLECTIONS, type DishType, type HealthTag, type MealType, type NonVegProtein, type Recipe, type SmartCollection } from '@tasty365/core';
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
  { id: 'row-breakfast', title: 'Good morning', subtitle: 'Idli, parathas, oats and eggs', filter: { meal: 'breakfast' }, match: (r) => r.dishType === 'breakfast' },
  { id: 'row-smoothies', title: 'Smoothies', subtitle: 'Blended fruit, no added sugar', filter: { type: 'smoothie' }, match: (r) => r.dishType === 'smoothie' },
  { id: 'row-soups', title: 'Bowls of comfort', subtitle: 'Soups for every diet', filter: { type: 'soup' }, match: (r) => r.dishType === 'soup' },
];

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
