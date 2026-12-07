"use client";

import { useSyncExternalStore } from "react";
import type { Session } from "@supabase/supabase-js";
import { getMyProfile } from "@tasty365/api";
import type { ProfileRow } from "@tasty365/core";
import { getSupabase } from "./supabase";

export type AccountState =
  | { status: "unconfigured" }
  | { status: "loading" }
  | { status: "signed_out" }
  | { status: "error"; message: string }
  | { status: "signed_in"; session: Session; profile: ProfileRow | null };

/**
 * Current session plus profile row, kept in sync with Supabase auth events. Shared by every
 * component on the page: one auth listener and one profile request, not one per component.
 */
const initialState = (): AccountState => (getSupabase() ? { status: "loading" } : { status: "unconfigured" });
let account: AccountState | null = null;
let loadSeq = 0;
let started = false;
const listeners = new Set<() => void>();
const snapshot = () => (account ??= initialState());
const setAccount = (next: AccountState) => {
  account = next;
  for (const l of listeners) l();
};

async function load(session: Session | null) {
  const supabase = getSupabase();
  if (!supabase) return;
  const seq = ++loadSeq; // the latest auth event wins
  if (!session) return setAccount({ status: "signed_out" });
  try {
    const profile = await getMyProfile(supabase);
    if (seq === loadSeq) setAccount({ status: "signed_in", session, profile });
  } catch {
    if (seq === loadSeq) setAccount({ status: "error", message: "Could not load your profile. Check your connection and try again." });
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const supabase = getSupabase();
  if (supabase && !started) {
    started = true; // lives for the whole page session
    supabase.auth.getSession().then(({ data }) => load(data.session));
    supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") void load(session);
    });
  }
  return () => {
    listeners.delete(listener);
  };
}

/** Re-read the session and profile for every component, e.g. after saving the profile. */
export const reloadAccount = async () => {
  const supabase = getSupabase();
  if (supabase) await load((await supabase.auth.getSession()).data.session);
};

export function useAccount() {
  const state = useSyncExternalStore(subscribe, snapshot, initialState);
  return { state, reload: reloadAccount };
}

/** Same-site redirect target from ?next=, defaulting to fallback. Blocks open redirects. */
export function nextPath(fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}
