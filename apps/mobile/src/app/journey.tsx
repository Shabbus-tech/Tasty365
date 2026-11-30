import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { listCookedHistory } from '@tasty365/api';
import { CUISINE_LABELS, JOURNEY_GOAL, addDays, formatDay, journeySummary, localDateKey, type CookedRecord } from '@tasty365/core';
import { getRecipe } from '@tasty365/content';
import { Screen } from '@/components/screen';
import { Button, Card, Notice } from '@/components/ui';
import { useAccount } from '@/lib/account';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing, type } from '@/theme';

/** My 365 Journey: progress built only from meals the user logged as cooked. */
export default function JourneyScreen() {
  const { state } = useAccount();
  const [history, setHistory] = useState<CookedRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const today = localDateKey(new Date());
  const signedIn = state.status === 'signed_in';
  useEffect(() => {
    if (!signedIn || !supabase) return;
    let live = true;
    listCookedHistory(supabase, addDays(today, -730))
      .then((h) => live && setHistory(h))
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [signedIn, today]);

  if (!signedIn)
    return (
      <Screen hasHeader>
        <Text style={type.muted}>Sign in to track the meals you cook, your streaks and milestones.</Text>
        <Button title="Sign in" onPress={() => router.push('/login')} />
      </Screen>
    );
  if (error) return <Screen hasHeader><Notice tone="error">{error}</Notice></Screen>;
  if (!history) return <Screen hasHeader><ActivityIndicator color={colors.primary} /></Screen>;

  const s = journeySummary(history, getRecipe, today);
  const stats = [
    ['Current streak', `${s.currentStreak} ${s.currentStreak === 1 ? 'day' : 'days'}`, `Best: ${s.longestStreak}`],
    ['Recipes cooked', String(s.distinctRecipes), `${s.total} meals in total`],
    ['Veg & fruit used', String(s.plants.length), s.meatFreeShare === null ? '' : `${Math.round(s.meatFreeShare * 100)}% meat-free`],
    ['Average balance', s.avgBalance === null ? '—' : `${s.avgBalance}/10`, `${s.cuisines.length} cuisines`],
  ] as const;

  return (
    <Screen hasHeader>
      <View style={styles.hero}>
        <Text style={type.title}>{s.year} so far</Text>
        <Text style={styles.big}>
          {s.yearCount} <Text style={type.muted}>of {JOURNEY_GOAL} home-cooked meals</Text>
        </Text>
        <View style={styles.track} accessibilityRole="progressbar" accessibilityLabel="Meals towards 365" accessibilityValue={{ min: 0, max: JOURNEY_GOAL, now: s.yearCount }}>
          <View style={[styles.fill, { width: `${Math.min(100, (s.yearCount / JOURNEY_GOAL) * 100)}%` }]} />
        </View>
        <Text style={type.small}>
          {s.total === 0 ? 'Cook any recipe and tap “I cooked this” at the end of cooking mode.' : 'Based only on meals you log — nothing is estimated.'}
        </Text>
      </View>

      <View style={styles.grid}>
        {stats.map(([label, value, note]) => (
          <View key={label} style={styles.stat}>
            <Text style={type.small}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
            {note ? <Text style={type.small}>{note}</Text> : null}
          </View>
        ))}
      </View>

      <Text style={type.title}>Milestones</Text>
      {s.milestones.map((m) => (
        <Card key={m.id}>
          <Text style={type.label}>{m.done ? '✅ ' : '🔒 '}{m.label}</Text>
          <Text style={type.small}>{m.description} · {m.progress} / {m.target}</Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${(m.progress / m.target) * 100}%` }]} />
          </View>
        </Card>
      ))}

      {s.cuisines.length ? (
        <>
          <Text style={type.title}>Cuisines explored</Text>
          <Text style={type.body}>{s.cuisines.map((c) => CUISINE_LABELS[c]).join(' · ')}</Text>
        </>
      ) : null}

      {history.length ? (
        <>
          <Text style={type.title}>Recently cooked</Text>
          {history.slice(0, 10).map((h) => {
            const r = getRecipe(h.slug);
            return (
              <View key={`${h.slug}-${h.cookedOn}`} style={styles.recent}>
                <Text style={[type.body, { flex: 1 }]} numberOfLines={1}>{r ? `${r.emoji} ${r.title}` : 'Recipe no longer available'}</Text>
                {h.rating ? <Text style={type.small}>{'★'.repeat(h.rating)}</Text> : null}
                <Text style={type.small}>{formatDay(h.cookedOn)}</Text>
              </View>
            );
          })}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.sm, backgroundColor: colors.accentSoft, borderRadius: radius.lg, padding: spacing.lg },
  big: { fontSize: 32, fontWeight: '700', color: colors.primary },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceMuted, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.primary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  stat: { flexBasis: '47%', flexGrow: 1, gap: 2, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  value: { fontSize: 22, fontWeight: '700', color: colors.primary },
  recent: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
});
