import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Recipe } from './recipe';
import { COLLECTION_NAME_MAX, MAX_COLLECTIONS, collectionName, filterSaved, parseRecent, pushRecent } from './saved';

const r = (slug: string, title: string, totalMinutes: number, protein: number, kcal: number): Recipe =>
  ({
    slug,
    title,
    description: '',
    cuisine: 'north_indian',
    mealTypes: ['lunch'],
    totalMinutes,
    ingredients: [],
    nutrition: { perServing: { protein, kcal } },
  }) as unknown as Recipe;

// Saved order, newest first.
const saved = [r('poha', 'Poha', 20, 6, 250), r('rajma', 'Rajma', 60, 15, 400), r('aloo-paratha', 'Aloo Paratha', 40, 8, 380)];
const slugs = (list: Recipe[]) => list.map((x) => x.slug);

describe('filterSaved', () => {
  it('keeps saved order by default and sorts on request', () => {
    expect(slugs(filterSaved(saved))).toEqual(['poha', 'rajma', 'aloo-paratha']);
    expect(slugs(filterSaved(saved, { sort: 'az' }))).toEqual(['aloo-paratha', 'poha', 'rajma']);
    expect(slugs(filterSaved(saved, { sort: 'quickest' }))).toEqual(['poha', 'aloo-paratha', 'rajma']);
    expect(slugs(filterSaved(saved, { sort: 'protein' }))).toEqual(['rajma', 'aloo-paratha', 'poha']);
    expect(slugs(filterSaved(saved, { sort: 'calories' }))).toEqual(['poha', 'aloo-paratha', 'rajma']);
  });
  it('searches and narrows to a collection', () => {
    expect(slugs(filterSaved(saved, { query: 'RAJ' }))).toEqual(['rajma']);
    expect(slugs(filterSaved(saved, { only: new Set(['rajma', 'poha']), sort: 'az' }))).toEqual(['poha', 'rajma']);
    expect(filterSaved(saved, { query: 'biryani' })).toEqual([]);
  });
});

describe('collectionName', () => {
  it('tidies and validates', () => {
    expect(collectionName('  Tiffin   ideas ')).toEqual({ ok: true, name: 'Tiffin ideas' });
    expect(collectionName('   ').ok).toBe(false);
    expect(collectionName('x'.repeat(COLLECTION_NAME_MAX + 1)).ok).toBe(false);
    expect(collectionName('tiffin IDEAS', ['Tiffin ideas'])).toEqual({ ok: false, error: 'You already have a collection called “tiffin IDEAS”.' });
  });
  it('matches the database rules', () => {
    const dir = join(__dirname, '../../../supabase/migrations');
    const sql = readdirSync(dir).filter((f) => f.includes('recipe_collections')).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
    expect(sql).toContain(`char_length(name) between 1 and ${COLLECTION_NAME_MAX}`);
    expect(sql).toContain(`recipe_collection_count((select auth.uid())) < ${MAX_COLLECTIONS}`);
  });
});

describe('recently viewed', () => {
  it('moves a recipe to the front without duplicates, capped', () => {
    expect(pushRecent(['a', 'b', 'c'], 'b')).toEqual(['b', 'a', 'c']);
    expect(pushRecent(['a', 'b', 'c'], 'd', 3)).toEqual(['d', 'a', 'b']);
  });
  it('reads stored lists defensively', () => {
    expect(parseRecent('["rajma","rajma","Bad Slug",3,"poha"]')).toEqual(['rajma', 'poha']);
    expect(parseRecent('{oops')).toEqual([]);
    expect(parseRecent('{"a":1}')).toEqual([]);
    expect(parseRecent(null)).toEqual([]);
  });
});
