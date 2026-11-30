"use client";

import { useEffect, useState } from "react";
import { getMyEntitlement } from "@tasty365/api";
import { FREE, type Entitlement } from "@tasty365/core";
import { getSupabase } from "./supabase";
import { useAccount } from "./use-account";

/** The signed-in user's plan (Free when signed out). Limits are enforced by the database too. */
export function useEntitlement(): { loading: boolean; entitlement: Entitlement } {
  const { state } = useAccount();
  const userId = state.status === "signed_in" ? state.session.user.id : null;
  const [loaded, setLoaded] = useState<{ userId: string; entitlement: Entitlement } | null>(null);

  useEffect(() => {
    const supabase = getSupabase();
    if (!userId || !supabase) return;
    let live = true;
    getMyEntitlement(supabase).then((e) => live && setLoaded({ userId, entitlement: e }));
    return () => {
      live = false;
    };
  }, [userId]);

  if (state.status === "loading") return { loading: true, entitlement: FREE };
  if (!userId) return { loading: false, entitlement: FREE };
  if (loaded?.userId !== userId) return { loading: true, entitlement: FREE };
  return { loading: false, entitlement: loaded.entitlement };
}
