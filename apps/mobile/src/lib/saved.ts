import { useCallback, useEffect, useState } from 'react';
import { listSavedSlugs, setRecipeSaved } from '@tasty365/api';
import { profileFromRow, toUserConstraints, type UserConstraints } from '@tasty365/core';
import { useAccount, type AccountState } from './account';
import { supabase } from './supabase';

export function constraintsFor(state: AccountState): UserConstraints | null {
  if (state.status !== 'signed_in' || !state.profile?.onboarding_completed_at) return null;
  return toUserConstraints(profileFromRow(state.profile));
}

/** Saved recipe slugs for the signed-in user, with an optimistic toggle. */
export function useSaved() {
  const { state } = useAccount();
  const signedIn = state.status === 'signed_in';
  const [saved, setSaved] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!signedIn || !supabase) return;
    let live = true;
    listSavedSlugs(supabase)
      .then((slugs) => live && setSaved(slugs))
      .catch(() => live && setError('Could not load saved recipes.'))
      .finally(() => live && setLoaded(true));
    return () => {
      live = false;
    };
  }, [signedIn]);

  const toggle = useCallback(
    async (slug: string) => {
      if (!supabase) return undefined;
      const next = !saved.includes(slug);
      setSaved((s) => (next ? [slug, ...s] : s.filter((x) => x !== slug)));
      const r = await setRecipeSaved(supabase, slug, next);
      if (!r.ok) {
        if (!r.limit) setError(r.error);
        setSaved((s) => (next ? s.filter((x) => x !== slug) : [slug, ...s]));
      }
      return r;
    },
    [saved],
  );

  return { state, signedIn, saved, loaded, error, toggle };
}
