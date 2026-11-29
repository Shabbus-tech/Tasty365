"use client";

import { useCallback, useEffect, useState } from "react";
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

/** Current session plus profile row, kept in sync with Supabase auth events. */
export function useAccount() {
  const supabase = getSupabase();
  const [state, setState] = useState<AccountState>(supabase ? { status: "loading" } : { status: "unconfigured" });

  const load = useCallback(
    async (session: Session | null) => {
      if (!supabase) return;
      if (!session) return setState({ status: "signed_out" });
      try {
        setState({ status: "signed_in", session, profile: await getMyProfile(supabase) });
      } catch {
        setState({ status: "error", message: "Could not load your profile. Check your connection and try again." });
      }
    },
    [supabase],
  );

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => load(data.session));
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") load(session);
    });
    return () => data.subscription.unsubscribe();
  }, [supabase, load]);

  return { state, reload: async () => supabase && load((await supabase.auth.getSession()).data.session) };
}

/** Same-site redirect target from ?next=, defaulting to fallback. Blocks open redirects. */
export function nextPath(fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}
