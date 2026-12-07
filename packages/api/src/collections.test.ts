import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createCollection, deleteCollection, listCollections, renameCollection, setInCollection } from './collections';

const fake = (...results: unknown[]) => {
  let n = 0;
  const make = () => {
    const result = results[Math.min(n++, results.length - 1)];
    const q: Record<string, unknown> = {};
    for (const m of ['select', 'order', 'eq', 'update', 'delete', 'insert', 'single']) q[m] = vi.fn(() => q);
    (q as { then: unknown }).then = (res: (v: unknown) => unknown) => Promise.resolve(result).then(res);
    return q;
  };
  const queries: Record<string, ReturnType<typeof vi.fn>>[] = [];
  const c = { from: vi.fn(() => { const q = make(); queries.push(q as never); return q; }) } as unknown as SupabaseClient;
  return { c, queries };
};

describe('collections api', () => {
  it('groups items under their collections', async () => {
    const { c } = fake(
      { data: [{ id: 1, name: 'Tiffin' }, { id: 2, name: 'Dinners' }], error: null },
      { data: [{ collection_id: 2, recipe_slug: 'rajma' }, { collection_id: 1, recipe_slug: 'poha' }, { collection_id: 2, recipe_slug: 'dal' }], error: null },
    );
    expect(await listCollections(c)).toEqual([
      { id: 1, name: 'Tiffin', slugs: ['poha'] },
      { id: 2, name: 'Dinners', slugs: ['rajma', 'dal'] },
    ]);
  });
  it('validates names before writing and explains duplicates', async () => {
    const { c } = fake({ data: { id: 3, name: 'Tiffin ideas' }, error: null });
    expect(await createCollection(c, '  ')).toMatchObject({ ok: false });
    expect(await createCollection(c, 'tiffin', ['Tiffin'])).toMatchObject({ ok: false });
    expect(c.from).not.toHaveBeenCalled();
    expect(await createCollection(c, ' Tiffin  ideas ')).toEqual({ ok: true, value: { id: 3, name: 'Tiffin ideas', slugs: [] } });
    const dup = fake({ data: null, error: { code: '23505', message: 'dup' } });
    expect(await createCollection(dup.c, 'Tiffin')).toEqual({ ok: false, error: 'You already have a collection called “Tiffin”.' });
    expect(await renameCollection(dup.c, 1, 'Tiffin')).toEqual({ ok: false, error: 'You already have a collection called “Tiffin”.' });
  });
  it('refuses more than the cap', async () => {
    const { c } = fake({ data: null, error: { code: '42501', message: 'rls' } });
    expect(await createCollection(c, 'One more')).toEqual({ ok: false, error: 'You can have up to 50 collections.' });
  });
  it('adds and removes recipes; adding twice is fine', async () => {
    const ok = fake({ error: null });
    expect(await setInCollection(ok.c, 1, 'rajma', true)).toEqual({ ok: true, value: undefined });
    expect(ok.queries[0]!.insert).toHaveBeenCalledWith({ collection_id: 1, recipe_slug: 'rajma' });
    expect(await setInCollection(fake({ error: { code: '23505' } }).c, 1, 'rajma', true)).toMatchObject({ ok: true });
    expect(await setInCollection(fake({ error: { code: '23503' } }).c, 1, 'rajma', true)).toEqual({ ok: false, error: 'Save the recipe first, then add it to a collection.' });
    expect(await setInCollection(ok.c, 1, 'Bad Slug', true)).toMatchObject({ ok: false });
    const del = fake({ error: null });
    expect(await setInCollection(del.c, 1, 'rajma', false)).toMatchObject({ ok: true });
    expect(del.queries[0]!.eq).toHaveBeenCalledWith('recipe_slug', 'rajma');
    expect(await deleteCollection(del.c, 1)).toMatchObject({ ok: true });
  });
});
