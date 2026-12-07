import { useCallback, useEffect, useState } from 'react';
import { createCollection, deleteCollection, listCollections, renameCollection, setInCollection, type RecipeCollection } from '@tasty365/api';
import { supabase } from './supabase';

type Outcome = { ok: true } | { ok: false; error: string };
const unavailable: Outcome = { ok: false, error: 'Not available right now.' };

/** The signed-in user's recipe collections, with create, rename, delete and add/remove. */
export function useCollections(signedIn: boolean) {
  const [collections, setCollections] = useState<RecipeCollection[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!signedIn || !supabase) return;
    let live = true;
    listCollections(supabase)
      .then((c) => live && setCollections(c))
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [signedIn]);

  const create = useCallback(
    async (name: string): Promise<Outcome & { id?: number }> => {
      if (!supabase) return unavailable;
      const r = await createCollection(supabase, name, collections.map((c) => c.name));
      if (!r.ok) return r;
      setCollections((c) => [...c, r.value]);
      return { ok: true, id: r.value.id };
    },
    [collections],
  );

  const rename = useCallback(
    async (id: number, name: string): Promise<Outcome> => {
      if (!supabase) return unavailable;
      const r = await renameCollection(supabase, id, name, collections.filter((c) => c.id !== id).map((c) => c.name));
      if (!r.ok) return r;
      setCollections((c) => c.map((x) => (x.id === id ? { ...x, name: r.value } : x)));
      return { ok: true };
    },
    [collections],
  );

  const remove = useCallback(async (id: number): Promise<Outcome> => {
    if (!supabase) return unavailable;
    const r = await deleteCollection(supabase, id);
    if (r.ok) setCollections((c) => c.filter((x) => x.id !== id));
    return r.ok ? { ok: true } : r;
  }, []);

  const toggle = useCallback(async (id: number, slug: string, on: boolean): Promise<Outcome> => {
    if (!supabase) return unavailable;
    const flip = (add: boolean) =>
      setCollections((c) => c.map((x) => (x.id !== id ? x : { ...x, slugs: add ? [slug, ...x.slugs.filter((s) => s !== slug)] : x.slugs.filter((s) => s !== slug) })));
    flip(on);
    const r = await setInCollection(supabase, id, slug, on);
    if (!r.ok) flip(!on);
    return r.ok ? { ok: true } : r;
  }, []);

  return { collections, error, create, rename, remove, toggle };
}
