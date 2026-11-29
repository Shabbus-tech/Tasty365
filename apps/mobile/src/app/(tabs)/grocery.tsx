import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { addCustomGroceryItem, getGroceryState, listPlan, removeCustomGroceryItem, setGroceryChecked, type GroceryState } from '@tasty365/api';
import { AISLE_LABELS, AISLE_ORDER, buildGroceryList, groceryShareText, type PlanEntry } from '@tasty365/core';
import { INGREDIENTS, getRecipe } from '@tasty365/content';
import { Screen } from '@/components/screen';
import { Button, Card, NotConfigured, Notice } from '@/components/ui';
import { WeekNav } from '@/components/week-nav';
import { useAccount } from '@/lib/account';
import { supabase } from '@/lib/supabase';
import { useWeek } from '@/lib/week';
import { colors, radius, spacing, type } from '@/theme';

export default function GroceryScreen() {
  const { state } = useAccount();
  if (state.status === 'unconfigured') return <Screen><NotConfigured /></Screen>;
  if (state.status === 'loading') return <Screen><ActivityIndicator color={colors.primary} /></Screen>;
  if (state.status !== 'signed_in')
    return (
      <Screen>
        <Text style={type.display}>Grocery List</Text>
        <Card>
          <Text style={type.muted}>Sign in to get a grocery list built automatically from your meal plan.</Text>
          <Button title="Sign in" onPress={() => router.push('/login')} />
        </Card>
      </Screen>
    );
  return <Grocery />;
}

function Grocery() {
  const client = supabase!;
  const week = useWeek();
  const [plan, setPlan] = useState<PlanEntry[] | null>(null);
  const [gs, setGs] = useState<GroceryState>({ checked: new Set(), custom: [] });
  const [error, setError] = useState<string | null>(null);
  const [newItem, setNewItem] = useState('');

  useFocusEffect(
    useCallback(() => {
      let live = true;
      Promise.all([listPlan(client, week.start, week.end), getGroceryState(client, week.start)])
        .then(([p, g]) => {
          if (!live) return;
          setPlan(p);
          setGs(g);
        })
        .catch((e: Error) => live && setError(e.message));
      return () => {
        live = false;
      };
    }, [client, week.start, week.end]),
  );

  const items = useMemo(() => (plan ? buildGroceryList(plan, getRecipe, INGREDIENTS) : []), [plan]);

  const toggle = async (key: string) => {
    const next = !gs.checked.has(key);
    const flip = (on: boolean) =>
      setGs((g) => {
        const c = new Set(g.checked);
        if (on) c.add(key);
        else c.delete(key);
        return { ...g, checked: c };
      });
    flip(next);
    const r = await setGroceryChecked(client, week.start, key, next);
    if (!r.ok) {
      flip(!next);
      setError(r.error);
    }
  };

  const add = async () => {
    const label = newItem.trim().replace(/\s+/g, ' ');
    if (!label) return;
    const r = await addCustomGroceryItem(client, week.start, label);
    if (!r.ok) return setError(r.error);
    if (r.key) setGs((g) => ({ ...g, custom: [...g.custom, { key: r.key!, label }] }));
    setNewItem('');
  };

  const total = items.length + gs.custom.length;
  const done = [...items.map((i) => i.key), ...gs.custom.map((c) => c.key)].filter((k) => gs.checked.has(k)).length;

  return (
    <Screen>
      <Text style={type.display}>Grocery List</Text>
      <WeekNav start={week.start} onPrev={week.prev} onNext={week.next} onToday={week.thisWeek} isCurrent={week.isCurrent} />
      {error ? <Notice tone="error">{error}</Notice> : null}
      {!plan ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <>
          {items.length === 0 && <Notice>Nothing planned for this week yet. Plan some meals and your list fills in automatically.</Notice>}
          {total > 0 && <Text style={type.small}>{done} of {total} ticked off</Text>}
          {AISLE_ORDER.map((aisle) => {
            const group = items.filter((i) => i.aisle === aisle);
            if (!group.length) return null;
            return (
              <View key={aisle} style={{ gap: spacing.sm }}>
                <Text style={styles.aisle}>{AISLE_LABELS[aisle].toUpperCase()}</Text>
                <View style={styles.list}>
                  {group.map((i) => {
                    const on = gs.checked.has(i.key);
                    return (
                      <Pressable key={i.key} onPress={() => toggle(i.key)} style={styles.item} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`${i.name}, ${i.amount}`}>
                        <View style={[styles.box, on && styles.boxOn]}>{on ? <Text style={styles.tick}>✓</Text> : null}</View>
                        <View style={{ flex: 1 }}>
                          <Text style={[type.body, on && styles.done]}>
                            {i.name}
                            {i.hindi ? <Text style={type.muted}> · {i.hindi}</Text> : null}
                          </Text>
                          <Text style={type.small} numberOfLines={1}>For {i.forRecipes.join(', ')}</Text>
                        </View>
                        <Text style={[type.label, on && styles.done]}>{i.amount}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          })}
          <View style={{ gap: spacing.sm }}>
            <Text style={styles.aisle}>ALSO BUY</Text>
            {gs.custom.map((c) => {
              const on = gs.checked.has(c.key);
              return (
                <View key={c.key} style={[styles.item, styles.list]}>
                  <Pressable onPress={() => toggle(c.key)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={c.label} style={{ flexDirection: 'row', gap: spacing.md, flex: 1, alignItems: 'center' }}>
                    <View style={[styles.box, on && styles.boxOn]}>{on ? <Text style={styles.tick}>✓</Text> : null}</View>
                    <Text style={[type.body, on && styles.done]}>{c.label}</Text>
                  </Pressable>
                  <Pressable
                    accessibilityLabel={`Remove ${c.label}`}
                    onPress={async () => {
                      const r = await removeCustomGroceryItem(client, week.start, c.key);
                      if (r.ok) setGs((g) => ({ ...g, custom: g.custom.filter((x) => x.key !== c.key) }));
                      else setError(r.error);
                    }}
                    hitSlop={8}>
                    <Text style={{ color: colors.textMuted }}>✕</Text>
                  </Pressable>
                </View>
              );
            })}
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <TextInput
                value={newItem}
                onChangeText={setNewItem}
                onSubmitEditing={add}
                placeholder="Add an item, e.g. bread"
                placeholderTextColor={colors.textSubtle}
                accessibilityLabel="Add an item"
                maxLength={80}
                returnKeyType="done"
                style={styles.input}
              />
              <Button title="Add" variant="secondary" disabled={!newItem.trim()} onPress={add} />
            </View>
          </View>
          {total > 0 && <Button title="Share list" onPress={() => Share.share({ message: groceryShareText(items, gs.custom, gs.checked, week.start) })} />}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  aisle: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5, color: colors.textMuted },
  list: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  tick: { color: colors.onPrimary, fontWeight: '700', fontSize: 13 },
  done: { color: colors.textSubtle, textDecorationLine: 'line-through' },
  input: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.lg, fontSize: 16, color: colors.text },
});
