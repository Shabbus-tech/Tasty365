import { friendlyDataError } from './errors';
import type { SupabaseClient } from '@supabase/supabase-js';
import { MAX_COLLECTIONS, collectionName } from '@tasty365/core';

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export interface RecipeCollection {
  id: number;
  name: string;
  /** Recipe slugs in this collection, newest first. */
  slugs: string[];
}

export type CollectionResult<T = undefined> = { ok: true; value: T } | { ok: false; error: string };

/** The signed-in user's collections (oldest first, so the order stays put) with their recipes. */
export async function listCollections(client: SupabaseClient): Promise<RecipeCollection[]> {
  const [cols, items] = await Promise.all([
    client.from('recipe_collections').select('id, name').order('created_at', { ascending: true }).order('id', { ascending: true }),
    client.from('recipe_collection_items').select('collection_id, recipe_slug').order('created_at', { ascending: false }),
  ]);
  const error = cols.error ?? items.error;
  if (error) throw new Error(friendlyDataError(error, 'Could not load your collections.'));
  const byId = new Map<number, RecipeCollection>();
  for (const c of (cols.data ?? []) as { id: number; name: string }[]) byId.set(c.id, { id: c.id, name: c.name, slugs: [] });
  for (const i of (items.data ?? []) as { collection_id: number; recipe_slug: string }[]) byId.get(i.collection_id)?.slugs.push(i.recipe_slug);
  return [...byId.values()];
}

const duplicate = (name: string) => `You already have a collection called “${name}”.`;

export async function createCollection(client: SupabaseClient, raw: string, existing: readonly string[] = []): Promise<CollectionResult<RecipeCollection>> {
  const n = collectionName(raw, existing);
  if (!n.ok) return n;
  if (existing.length >= MAX_COLLECTIONS) return { ok: false, error: `You can have up to ${MAX_COLLECTIONS} collections.` };
  const { data, error } = await client.from('recipe_collections').insert({ name: n.name }).select('id, name').single();
  if (error?.code === '23505') return { ok: false, error: duplicate(n.name) };
  if (error?.code === '42501') return { ok: false, error: `You can have up to ${MAX_COLLECTIONS} collections.` };
  if (error || !data) return { ok: false, error: friendlyDataError(error ?? undefined, 'Could not create the collection. Please try again.') };
  const row = data as { id: number; name: string };
  return { ok: true, value: { id: row.id, name: row.name, slugs: [] } };
}

export async function renameCollection(client: SupabaseClient, id: number, raw: string, others: readonly string[] = []): Promise<CollectionResult<string>> {
  const n = collectionName(raw, others);
  if (!n.ok) return n;
  const { error } = await client.from('recipe_collections').update({ name: n.name }).eq('id', id);
  if (error?.code === '23505') return { ok: false, error: duplicate(n.name) };
  return error ? { ok: false, error: friendlyDataError(error, 'Could not rename the collection.') } : { ok: true, value: n.name };
}

/** Deletes a collection. The recipes stay saved. */
export async function deleteCollection(client: SupabaseClient, id: number): Promise<CollectionResult> {
  const { error } = await client.from('recipe_collections').delete().eq('id', id);
  return error ? { ok: false, error: friendlyDataError(error, 'Could not delete the collection.') } : { ok: true, value: undefined };
}

/** Adds a saved recipe to a collection, or takes it out. */
export async function setInCollection(client: SupabaseClient, id: number, slug: string, on: boolean): Promise<CollectionResult> {
  if (!SLUG.test(slug)) return { ok: false, error: 'Unknown recipe.' };
  const { error } = on
    ? await client.from('recipe_collection_items').insert({ collection_id: id, recipe_slug: slug })
    : await client.from('recipe_collection_items').delete().eq('collection_id', id).eq('recipe_slug', slug);
  if (!error || (on && error.code === '23505')) return { ok: true, value: undefined };
  if (on && error.code === '23503') return { ok: false, error: 'Save the recipe first, then add it to a collection.' };
  return { ok: false, error: friendlyDataError(error, 'Could not update the collection. Please try again.') };
}
