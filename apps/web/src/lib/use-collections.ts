"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { createCollection, deleteCollection, listCollections, renameCollection, setInCollection, type RecipeCollection } from "@tasty365/api";
import { getSupabase } from "./supabase";
import { useAccount } from "./use-account";

/** The signed-in user's recipe collections, loaded once per user and shared by the page. */
interface Snap {
  userId: string | null;
  collections: RecipeCollection[];
  loaded: boolean;
  error: string | null;
}
const EMPTY: Snap = { userId: null, collections: [], loaded: false, error: null };
let snap: Snap = EMPTY;
const listeners = new Set<() => void>();
const set = (next: Partial<Snap>) => {
  snap = { ...snap, ...next };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const update = (fn: (c: RecipeCollection[]) => RecipeCollection[]) => set({ collections: fn(snap.collections) });

function load(userId: string) {
  const supabase = getSupabase();
  if (!supabase || snap.userId === userId) return;
  set({ ...EMPTY, userId });
  listCollections(supabase)
    .then((collections) => snap.userId === userId && set({ collections, loaded: true }))
    .catch((e: Error) => snap.userId === userId && set({ error: e.message, loaded: true }));
}

type Outcome = { ok: true } | { ok: false; error: string };

export function useCollections() {
  const { state } = useAccount();
  const userId = state.status === "signed_in" ? state.session.user.id : null;
  const s = useSyncExternalStore(subscribe, () => snap, () => EMPTY);

  useEffect(() => {
    if (userId) load(userId);
    else if (state.status === "signed_out" && snap.userId) set({ ...EMPTY });
  }, [userId, state.status]);

  const create = useCallback(async (name: string): Promise<Outcome & { id?: number }> => {
    const supabase = getSupabase();
    if (!supabase) return { ok: false, error: "Not available right now." };
    const r = await createCollection(supabase, name, snap.collections.map((c) => c.name));
    if (!r.ok) return r;
    update((c) => [...c, r.value]);
    return { ok: true, id: r.value.id };
  }, []);

  const rename = useCallback(async (id: number, name: string): Promise<Outcome> => {
    const supabase = getSupabase();
    if (!supabase) return { ok: false, error: "Not available right now." };
    const r = await renameCollection(supabase, id, name, snap.collections.filter((c) => c.id !== id).map((c) => c.name));
    if (!r.ok) return r;
    update((c) => c.map((x) => (x.id === id ? { ...x, name: r.value } : x)));
    return { ok: true };
  }, []);

  const remove = useCallback(async (id: number): Promise<Outcome> => {
    const supabase = getSupabase();
    if (!supabase) return { ok: false, error: "Not available right now." };
    const r = await deleteCollection(supabase, id);
    if (!r.ok) return r;
    update((c) => c.filter((x) => x.id !== id));
    return { ok: true };
  }, []);

  /** Optimistic: the tick changes at once and is put back if saving fails. */
  const toggle = useCallback(async (id: number, slug: string, on: boolean): Promise<Outcome> => {
    const supabase = getSupabase();
    if (!supabase) return { ok: false, error: "Not available right now." };
    const flip = (add: boolean) =>
      update((c) => c.map((x) => (x.id !== id ? x : { ...x, slugs: add ? [slug, ...x.slugs.filter((s) => s !== slug)] : x.slugs.filter((s) => s !== slug) })));
    flip(on);
    const r = await setInCollection(supabase, id, slug, on);
    if (!r.ok) flip(!on);
    return r.ok ? { ok: true } : r;
  }, []);

  const mine = userId !== null && s.userId === userId;
  return {
    collections: mine ? s.collections : EMPTY.collections,
    loaded: mine && s.loaded,
    error: mine ? s.error : null,
    create,
    rename,
    remove,
    toggle,
  };
}
