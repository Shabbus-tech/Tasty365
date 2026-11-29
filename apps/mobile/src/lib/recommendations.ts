import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';
import { loadRecommendationInputs } from '@tasty365/api';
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
} from '@tasty365/core';
import { RECIPES } from '@tasty365/content';
import { useAccount } from './account';
import { supabase } from './supabase';

export type TodayState =
  | { mode: 'loading' }
  | { mode: 'generic'; picks: DailyPicks }
  | { mode: 'personal'; picks: PersonalPicks; refresh: (slot: PickSlot) => void };

const storageKey = (userId: string, date: string) => `t365.picks.${userId}.${date}`;

/** Same behaviour as the web: personal, explained picks pinned for the day on this phone. */
export function useTodayPicks(): TodayState {
  const { state } = useAccount();
  const date = localDateKey(new Date());
  const userId = state.status === 'signed_in' ? state.session.user.id : null;
  const row = state.status === 'signed_in' ? state.profile : null;
  const onboarded = !!row?.onboarding_completed_at;
  const [ctx, setCtx] = useState<RecommendationContext | null>(null);
  const [pinned, setPinned] = useState<PinnedPicks | null>(null);

  useEffect(() => {
    if (!onboarded || !row || !supabase || !userId) return;
    let live = true;
    const client = supabase;
    Promise.all([
      loadRecommendationInputs(client, date).catch(() => ({ history: [], saved: new Set<string>(), planned: [] })),
      AsyncStorage.getItem(storageKey(userId, date)).catch(() => null),
    ]).then(([inputs, stored]) => {
      if (!live) return;
      setCtx({ profile: profileFromRow(row), ...inputs });
      try {
        setPinned(stored ? (JSON.parse(stored) as PinnedPicks) : {});
      } catch {
        setPinned({});
      }
    });
    return () => {
      live = false;
    };
  }, [onboarded, row, userId, date]);

  const resolved = useMemo(() => (ctx && pinned ? resolvePicks(RECIPES, ctx, date, pinned) : null), [ctx, pinned, date]);
  useEffect(() => {
    if (resolved && userId) AsyncStorage.setItem(storageKey(userId, date), JSON.stringify(resolved.pinned)).catch(() => {});
  }, [resolved, userId, date]);

  if (state.status === 'loading') return { mode: 'loading' };
  if (!onboarded) return { mode: 'generic', picks: dailyPicks(RECIPES, date, null) };
  if (!resolved || !ctx) return { mode: 'loading' };
  return { mode: 'personal', picks: resolved.picks, refresh: (slot) => setPinned(refreshPick(RECIPES, ctx, date, resolved.pinned, slot)) };
}
