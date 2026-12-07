import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { addCustomGroceryItem, getGroceryState, listPlan, removeCustomGroceryItem, setGroceryAmount, setGroceryChecked, type GroceryState } from '@tasty365/api';
import { AISLE_LABELS, AISLE_ORDER, buildGroceryList, groceryShareText, type PlanEntry } from '@tasty365/core';
import { INGREDIENTS, getRecipe } from '@tasty365/content';
import { Screen } from '@/components/screen';
import { Button, Card, NotConfigured, Notice } from '@/components/ui';
import { WeekNav } from '@/components/week-nav';
import { useAccount } from '@/lib/account';
import { supabase } from '@/lib/supabase';
import { useWeek } from '@/lib/week';
import { colors, radius, spacing, type, fonts } from '@/theme';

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
  const [gs, setGs] = useState<GroceryState>({ checked: new Set(), custom: [], amounts: new Map() });
  const [error, setError] = useState<string | null>(null);
  const [newItem, setNewItem] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [editing, setEditing] = useState<{ key: string; draft: string } | null>(null);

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
    const amount = newAmount.trim().replace(/\s+/g, ' ');
    const r = await addCustomGroceryItem(client, week.start, label, amount);
    if (!r.ok) return setError(r.error);
    if (r.key) setGs((g) => ({ ...g, custom: [...g.custom, { key: r.key!, label }], amounts: amount ? new Map(g.amounts).set(r.key!, amount) : g.amounts }));
    setNewItem('');
    setNewAmount('');
  };

  const saveAmount = async () => {
    if (!editing) return;
    const { key, draft } = editing;
    setEditing(null);
    const text = draft.trim().replace(/\s+/g, ' ');
    if (text === (gs.amounts.get(key) ?? '')) return;
    const before = gs.amounts;
    const next = new Map(before);
    if (text) next.set(key, text);
    else next.delete(key);
    setGs((g) => ({ ...g, amounts: next }));
    const r = await setGroceryAmount(client, week.start, key, text);
    if (!r.ok) {
      setGs((g) => ({ ...g, amounts: before }));
      setError(r.error);
    }
  };

  /** The amount to buy; tap to change it (clearing it goes back to the calculated amount). */
  const amountCell = (key: string, name: string, calculated?: string) => {
    if (editing?.key === key)
      return (
        <TextInput
          value={editing.draft}
          onChangeText={(t) => setEditing({ key, draft: t })}
          onSubmitEditing={saveAmount}
          onBlur={saveAmount}
          autoFocus
          maxLength={40}
          placeholder={calculated ?? 'e.g. 1 kg'}
          placeholderTextColor={colors.textSubtle}
          accessibilityLabel={`Amount of ${name}`}
          returnKeyType="done"
          style={styles.amountInput}
        />
      );
    const own = gs.amounts.get(key);
    const shown = own ?? calculated;
    return (
      <Pressable onPress={() => setEditing({ key, draft: own ?? '' })} accessibilityRole="button" accessibilityLabel={`Change amount of ${name}${shown ? ` (now ${shown})` : ''}`} hitSlop={6}>
        <Text style={type.label}>
          {shown ?? 'Amount'}
          {own && calculated ? <Text style={type.small}> (edited)</Text> : null}
          <Text style={styles.pencil}> ✎</Text>
        </Text>
      </Pressable>
    );
  };

  const total = items.length + gs.custom.length;
  const bought = [
    ...items.filter((i) => gs.checked.has(i.key)).map((i) => ({ key: i.key, name: i.name, amount: gs.amounts.get(i.key) ?? i.amount })),
    ...gs.custom.filter((c) => gs.checked.has(c.key)).map((c) => ({ key: c.key, name: c.label, amount: gs.amounts.get(c.key) })),
  ];
  const box = (on: boolean) => <View style={[styles.box, on && styles.boxOn]}>{on ? <Text style={styles.tick}>✓</Text> : null}</View>;

  return (
    <Screen>
      <Text style={type.display}>Grocery List</Text>
      <WeekNav start={week.start} onPrev={week.prev} onNext={week.next} onToday={week.thisWeek} isCurrent={week.isCurrent} />
      {error ? <Notice tone="error">{error}</Notice> : null}
      {!plan ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <>
          {total === 0 ? (
            <Card>
              <Text style={styles.emptyIcon}>🧺</Text>
              <Text style={[type.title, { textAlign: 'center' }]}>Your grocery list is waiting!</Text>
              <Text style={[type.muted, { textAlign: 'center' }]}>
                Plan your meals for the week and we&apos;ll build the list for you: every ingredient, with amounts for your household, grouped by shop section.
              </Text>
              <Button title="Plan my meals" onPress={() => router.navigate('/planner')} />
              <Text style={[type.small, { textAlign: 'center' }]}>Or add your own items below.</Text>
            </Card>
          ) : (
            <Text style={type.small}>{bought.length} of {total} bought</Text>
          )}
          {AISLE_ORDER.map((aisle) => {
            const group = items.filter((i) => i.aisle === aisle && !gs.checked.has(i.key));
            if (!group.length) return null;
            return (
              <View key={aisle} style={{ gap: spacing.sm }}>
                <Text style={styles.aisle}>{AISLE_LABELS[aisle].toUpperCase()}</Text>
                <View style={styles.list}>
                  {group.map((i) => (
                    <View key={i.key} style={styles.item}>
                      <Pressable onPress={() => toggle(i.key)} style={styles.tap} accessibilityRole="checkbox" accessibilityState={{ checked: false }} accessibilityLabel={`Bought ${i.name}`}>
                        {box(false)}
                        <View style={{ flex: 1 }}>
                          <Text style={type.body}>
                            {i.name}
                            {i.hindi ? <Text style={type.muted}> · {i.hindi}</Text> : null}
                          </Text>
                          <Text style={type.small} numberOfLines={1}>For {i.forRecipes.join(', ')}</Text>
                        </View>
                      </Pressable>
                      {amountCell(i.key, i.name, i.amount)}
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
          <View style={{ gap: spacing.sm }}>
            <Text style={styles.aisle}>ALSO BUY</Text>
            {gs.custom.filter((c) => !gs.checked.has(c.key)).map((c) => (
              <View key={c.key} style={[styles.item, styles.list]}>
                <Pressable onPress={() => toggle(c.key)} accessibilityRole="checkbox" accessibilityState={{ checked: false }} accessibilityLabel={`Bought ${c.label}`} style={styles.tap}>
                  {box(false)}
                  <Text style={type.body}>{c.label}</Text>
                </Pressable>
                {amountCell(c.key, c.label)}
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
            ))}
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
                style={[styles.input, { flex: 3 }]}
              />
              <TextInput
                value={newAmount}
                onChangeText={setNewAmount}
                onSubmitEditing={add}
                placeholder="How much"
                placeholderTextColor={colors.textSubtle}
                accessibilityLabel="How much"
                maxLength={40}
                returnKeyType="done"
                style={[styles.input, { flex: 2 }]}
              />
            </View>
            <Button title="Add" variant="secondary" disabled={!newItem.trim()} onPress={add} />
          </View>
          {bought.length > 0 ? (
            <View style={{ gap: spacing.sm }}>
              <Text style={styles.aisle}>BOUGHT ({bought.length})</Text>
              <View style={styles.list}>
                {bought.map((b) => (
                  <Pressable key={b.key} onPress={() => toggle(b.key)} style={styles.item} accessibilityRole="checkbox" accessibilityState={{ checked: true }} accessibilityLabel={`Not bought yet: ${b.name}`}>
                    {box(true)}
                    <Text style={[type.body, styles.done, { flex: 1 }]}>{b.name}</Text>
                    {b.amount ? <Text style={[type.label, styles.done]}>{b.amount}</Text> : null}
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}
          {total > 0 && <Button title="Share list" onPress={() => Share.share({ message: groceryShareText(items, gs.custom, gs.checked, week.start, gs.amounts) })} />}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  aisle: { ...type.eyebrow },
  list: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  tick: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: 13 },
  done: { color: colors.textSubtle, textDecorationLine: 'line-through' },
  tap: { flexDirection: 'row', gap: spacing.md, flex: 1, alignItems: 'center' },
  amountInput: { fontFamily: fonts.regular, width: 110, backgroundColor: colors.surfaceMuted, borderRadius: radius.md, paddingHorizontal: spacing.sm, paddingVertical: 6, fontSize: 15, color: colors.text },
  pencil: { color: colors.textSubtle, fontSize: 12 },
  emptyIcon: { fontSize: 36, textAlign: 'center' },
  input: { fontFamily: fonts.regular, minHeight: 44, backgroundColor: colors.surfaceMuted, borderRadius: radius.pill, paddingHorizontal: spacing.lg, fontSize: 16, color: colors.text },
});
