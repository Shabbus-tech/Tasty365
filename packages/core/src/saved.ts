import { matchesQuery, sortRecipes, type RecipeSort } from './discover';
import type { Recipe } from './recipe';

/** Sort orders for the saved list. "Recently saved" keeps the order the user saved them in. */
export const SAVED_SORTS = {
  recent: 'Recently saved',
  az: 'A–Z',
  quickest: 'Quickest',
  protein: 'Highest protein',
  calories: 'Lowest calories',
} as const;
export type SavedSort = keyof typeof SAVED_SORTS;
export const SAVED_SORT_KEYS = Object.keys(SAVED_SORTS) as SavedSort[];
export const isSavedSort = (v: unknown): v is SavedSort => typeof v === 'string' && v in SAVED_SORTS;

/**
 * Search and sort saved recipes. `recipes` must be in saved order, newest first.
 * When `only` is given (a collection), recipes outside it are left out.
 */
export function filterSaved(recipes: readonly Recipe[], opts: { query?: string; sort?: SavedSort; only?: ReadonlySet<string> } = {}): Recipe[] {
  const { query = '', sort = 'recent', only } = opts;
  const kept = recipes.filter((r) => (!only || only.has(r.slug)) && matchesQuery(r, query));
  return sort === 'recent' ? kept : sortRecipes(kept, sort as Exclude<RecipeSort, 'newest'>);
}

/** Collections per person; the database enforces the same cap (recipe_collections migration). */
export const MAX_COLLECTIONS = 50;
export const COLLECTION_NAME_MAX = 40;

/** Tidies a collection name (trims, single spaces) or explains why it can't be used. */
export function collectionName(raw: string, existing: readonly string[] = []): { ok: true; name: string } | { ok: false; error: string } {
  const name = raw.replace(/\s+/g, ' ').trim();
  if (!name) return { ok: false, error: 'Give the collection a name.' };
  if (name.length > COLLECTION_NAME_MAX) return { ok: false, error: `Keep the name to ${COLLECTION_NAME_MAX} characters or fewer.` };
  if (existing.some((e) => e.toLowerCase() === name.toLowerCase())) return { ok: false, error: `You already have a collection called “${name}”.` };
  return { ok: true, name };
}

/** Recently viewed recipes kept on the device. */
export const RECENTLY_VIEWED_MAX = 12;

/** Moves `slug` to the front, without duplicates, keeping at most `max` entries. */
export function pushRecent(list: readonly string[], slug: string, max = RECENTLY_VIEWED_MAX): string[] {
  return [slug, ...list.filter((s) => s !== slug)].slice(0, max);
}

/** Reads a stored recently-viewed list defensively: anything malformed becomes an empty list. */
export function parseRecent(raw: string | null, max = RECENTLY_VIEWED_MAX): string[] {
  try {
    const v: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(v)) return [];
    return [...new Set(v.filter((s): s is string => typeof s === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)))].slice(0, max);
  } catch {
    return [];
  }
}
