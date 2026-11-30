"use client";

import { useEffect, useState } from "react";
import { getMyEntitlement, isFreeTestingPeriod } from "@tasty365/api";
import { FREE, TESTING_PERIOD, type Entitlement } from "@tasty365/core";
import { getSupabase } from "./supabase";
import { useAccount } from "./use-account";

/** Free testing period flag, fetched once per app session (shared by every screen). */
let testingPeriod: Promise<boolean> | null = null;
function useTestingPeriod(): boolean | null {
  const [on, setOn] = useState<boolean | null>(() => (getSupabase() ? null : false));
  useEffect(() => {
    const client = getSupabase();
    if (!client) return;
    testingPeriod ??= isFreeTestingPeriod(client);
    let live = true;
    testingPeriod.then((v) => live && setOn(v));
    return () => {
      live = false;
    };
  }, []);
  return on;
}

/** The user's plan: everything unlocked during the free testing period; otherwise their subscription (Free when signed out). Limits are enforced by the database too. */
export function useEntitlement(): { loading: boolean; entitlement: Entitlement } {
  const { state } = useAccount();
  const userId = state.status === "signed_in" ? state.session.user.id : null;
  const [loaded, setLoaded] = useState<{ userId: string; entitlement: Entitlement } | null>(null);
  const testing = useTestingPeriod();

  useEffect(() => {
    const supabase = getSupabase();
    if (!userId || !supabase) return;
    let live = true;
    getMyEntitlement(supabase).then((e) => live && setLoaded({ userId, entitlement: e }));
    return () => {
      live = false;
    };
  }, [userId]);

  if (testing) return { loading: false, entitlement: TESTING_PERIOD };
  if (testing === null || state.status === "loading") return { loading: true, entitlement: FREE };
  if (!userId) return { loading: false, entitlement: FREE };
  if (loaded?.userId !== userId) return { loading: true, entitlement: FREE };
  return { loading: false, entitlement: loaded.entitlement };
}
