"use client";

import { useEffect, useMemo, useState } from "react";
import { loadRecommendationInputs } from "@tasty365/api";
import {
  dailyPicks,
  localDateKey,
  profileFromRow,
  refreshPick,
  resolvePicks,
  type DailyPicks,
  type PersonalPicks,
  type PickSlot,
  type PinnedPicks,
  type RecommendationContext,
} from "@tasty365/core";
import { RECIPES } from "@tasty365/content";
import { getSupabase } from "./supabase";
import { useAccount } from "./use-account";

export type TodayState =
  | { mode: "loading" }
  | { mode: "generic"; picks: DailyPicks }
  | { mode: "personal"; picks: PersonalPicks; refresh: (slot: PickSlot) => void };

const storageKey = (userId: string, date: string) => `t365.picks.${userId}.${date}`;

function readPinned(key: string): PinnedPicks {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}") as PinnedPicks;
  } catch {
    return {};
  }
}
function writePinned(key: string, value: PinnedPicks) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: picks just won't persist across reloads */
  }
}

/**
 * Today's picks. Signed-in users with preferences get personal, explained picks that
 * stay the same all day (pinned on this device) until they ask for something else.
 * Everyone else gets the shared daily rotation.
 */
export function useTodayPicks(): TodayState {
  const { state } = useAccount();
  const [today, setToday] = useState<TodayState>({ mode: "loading" });
  const [ctx, setCtx] = useState<RecommendationContext | null>(null);
  // Read the date in the browser only: pages are prerendered at build time.
  const [date, setDate] = useState<string | null>(null);
  useEffect(() => setDate(localDateKey(new Date())), []); // eslint-disable-line react-hooks/set-state-in-effect
  const userId = state.status === "signed_in" ? state.session.user.id : null;
  const row = state.status === "signed_in" ? state.profile : null;
  const onboarded = !!row?.onboarding_completed_at;

  useEffect(() => {
    if (state.status === "loading" || !date) return;
    let live = true;
    const supabase = getSupabase();
    if (!onboarded || !row || !supabase) {
      setToday({ mode: "generic", picks: dailyPicks(RECIPES, date, null) }); // eslint-disable-line react-hooks/set-state-in-effect
      return;
    }
    loadRecommendationInputs(supabase, date)
      .then((inputs) => live && setCtx({ profile: profileFromRow(row), ...inputs }))
      // If history can't load, still personalise from the profile alone.
      .catch(() => live && setCtx({ profile: profileFromRow(row), history: [], saved: new Set(), planned: [] }));
    return () => {
      live = false;
    };
  }, [state.status, onboarded, row, date]);

  // Pinned picks for today, read from this device once the inputs are ready.
  const [pinned, setPinned] = useState<PinnedPicks | null>(null);
  useEffect(() => {
    if (ctx && userId && date) setPinned(readPinned(storageKey(userId, date))); // eslint-disable-line react-hooks/set-state-in-effect
  }, [ctx, userId, date]);

  const resolved = useMemo(() => (ctx && pinned && date ? resolvePicks(RECIPES, ctx, date, pinned) : null), [ctx, pinned, date]);
  useEffect(() => {
    if (resolved && userId && date) writePinned(storageKey(userId, date), resolved.pinned);
  }, [resolved, userId, date]);

  if (resolved && ctx && date) {
    return {
      mode: "personal",
      picks: resolved.picks,
      refresh: (slot) => setPinned(refreshPick(RECIPES, ctx, date, resolved.pinned, slot)),
    };
  }
  return today;
}
