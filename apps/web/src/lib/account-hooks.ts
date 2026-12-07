"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { listSavedSlugs, setRecipeSaved } from "@tasty365/api";
import { profileFromRow, toUserConstraints, type UserConstraints } from "@tasty365/core";
import { getSupabase } from "./supabase";
import { useAccount, type AccountState } from "./use-account";

/** Safety constraints for the signed-in user who has completed onboarding, else null. */
export function constraintsFor(state: AccountState): UserConstraints | null {
  if (state.status !== "signed_in" || !state.profile?.onboarding_completed_at) return null;
  return toUserConstraints(profileFromRow(state.profile));
}

/**
 * Saved recipe slugs, shared by every component on the page: loaded once per signed-in user
 * (not once per card), with optimistic toggles that every heart sees at once.
 */
interface SavedSnapshot {
  userId: string | null;
  saved: Set<string>;
  loaded: boolean;
  error: string | null;
}
let savedSnap: SavedSnapshot = { userId: null, saved: new Set(), loaded: false, error: null };
const savedListeners = new Set<() => void>();
const setSavedSnap = (next: Partial<SavedSnapshot>) => {
  savedSnap = { ...savedSnap, ...next };
  for (const l of savedListeners) l();
};
const subscribeSaved = (l: () => void) => {
  savedListeners.add(l);
  return () => savedListeners.delete(l);
};
const EMPTY: SavedSnapshot = { userId: null, saved: new Set(), loaded: false, error: null };

function loadSaved(userId: string) {
  const supabase = getSupabase();
  if (!supabase || savedSnap.userId === userId) return;
  setSavedSnap({ userId, saved: new Set(), loaded: false, error: null });
  listSavedSlugs(supabase)
    .then((s) => savedSnap.userId === userId && setSavedSnap({ saved: new Set(s), loaded: true }))
    .catch(() => savedSnap.userId === userId && setSavedSnap({ error: "Could not load saved recipes.", loaded: true }));
}

/** Saved recipe slugs for the signed-in user, with an optimistic toggle. */
export function useSaved() {
  const { state } = useAccount();
  const signedIn = state.status === "signed_in";
  const userId = signedIn ? state.session.user.id : null;
  const snap = useSyncExternalStore(subscribeSaved, () => savedSnap, () => EMPTY);

  useEffect(() => {
    if (userId) loadSaved(userId);
    else if (state.status === "signed_out" && savedSnap.userId) setSavedSnap({ ...EMPTY });
  }, [userId, state.status]);

  const toggle = useCallback(async (slug: string) => {
    const supabase = getSupabase();
    if (!supabase) return undefined;
    const next = !savedSnap.saved.has(slug);
    const flip = (on: boolean) => {
      const c = new Set(savedSnap.saved);
      if (on) c.add(slug);
      else c.delete(slug);
      setSavedSnap({ saved: c });
    };
    flip(next);
    const r = await setRecipeSaved(supabase, slug, next);
    if (!r.ok) {
      if (!r.limit) setSavedSnap({ error: r.error });
      flip(!next);
    }
    return r;
  }, []);

  const mine = snap.userId === userId && userId !== null;
  return {
    state,
    signedIn,
    saved: mine ? snap.saved : EMPTY.saved,
    loaded: mine && snap.loaded,
    error: mine ? snap.error : null,
    toggle,
  };
}
