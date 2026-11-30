"use client";

import { useCallback, useEffect, useState } from "react";
import { listSavedSlugs, setRecipeSaved } from "@tasty365/api";
import { profileFromRow, toUserConstraints, type UserConstraints } from "@tasty365/core";
import { getSupabase } from "./supabase";
import { useAccount, type AccountState } from "./use-account";

/** Safety constraints for the signed-in user who has completed onboarding, else null. */
export function constraintsFor(state: AccountState): UserConstraints | null {
  if (state.status !== "signed_in" || !state.profile?.onboarding_completed_at) return null;
  return toUserConstraints(profileFromRow(state.profile));
}

/** Saved recipe slugs for the signed-in user, with an optimistic toggle. */
export function useSaved() {
  const { state } = useAccount();
  const signedIn = state.status === "signed_in";
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabase();
    if (!signedIn || !supabase) return;
    let live = true;
    listSavedSlugs(supabase)
      .then((s) => live && setSaved(new Set(s)))
      .catch(() => live && setError("Could not load saved recipes."))
      .finally(() => live && setLoaded(true));
    return () => {
      live = false;
    };
  }, [signedIn]);

  const toggle = useCallback(
    async (slug: string) => {
      const supabase = getSupabase();
      if (!supabase) return undefined;
      const next = !saved.has(slug);
      setSaved((s) => {
        const c = new Set(s);
        if (next) c.add(slug);
        else c.delete(slug);
        return c;
      });
      const r = await setRecipeSaved(supabase, slug, next);
      if (!r.ok) {
        if (!r.limit) setError(r.error);
        setSaved((s) => {
          const c = new Set(s);
          if (next) c.delete(slug);
          else c.add(slug);
          return c;
        });
      }
      return r;
    },
    [saved],
  );

  return { state, signedIn, saved, loaded, error, toggle };
}
