import { useState } from 'react';
import { Alert, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { deleteFamilyMember, saveFamilyMember, setFamilyMemberIncluded } from '@tasty365/api';
import {
  ALLERGENS,
  ALLERGEN_LABELS,
  EMPTY_FAMILY_MEMBER,
  MAX_FAMILY_MEMBERS,
  USER_DIETS,
  USER_DIET_LABELS,
  brand,
  dietsLabel,
  familyNames,
  profileFromRow,
  toggleDiet,
  type FamilyMember,
  type FamilyMemberInput,
  type HouseholdMemberRow,
  type ProfileRow,
} from '@tasty365/core';
import { Chip } from './chip';
import { TagInput } from './tag-input';
import { Button, Card, Notice } from './ui';
import { useAccount } from '@/lib/account';
import { supabase } from '@/lib/supabase';
import { colors, fonts, radius, spacing, type } from '@/theme';

const toggle = <T,>(xs: T[], x: T) => (xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);
const toInput = (f: FamilyMember): FamilyMemberInput => ({
  name: f.name,
  diets: f.diets,
  allergies: f.allergies,
  customAllergies: f.customAllergies,
  dislikedIngredients: f.dislikedIngredients,
  included: f.included,
  allergyDataConsent: f.allergyDataConsent,
});

/** Family profiles: their diets and allergies are applied with the user's own everywhere. */
export function FamilyCard({ row }: { row: ProfileRow }) {
  const { reload } = useAccount();
  const members = row.household_members ?? [];
  const family = profileFromRow(row).family ?? [];
  const [editing, setEditing] = useState<{ row?: HouseholdMemberRow; input: FamilyMemberInput } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [switching, setSwitching] = useState<Record<number, boolean>>({});
  const client = supabase!;
  const names = familyNames(family);

  const remove = (m: HouseholdMemberRow) =>
    Alert.alert(`Remove ${m.name}?`, 'Everything saved about them is deleted.', [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          const r = await deleteFamilyMember(client, m.id);
          setError(r.ok ? null : r.error);
          await reload();
        },
      },
    ]);

  return (
    <Card>
      <Text style={type.title}>Family</Text>
      <Text style={type.muted}>
        Add the people you cook for. Their diets and allergies are applied together with yours, so suggestions, the planner and search suit everyone. Switch someone off when they’re away.
      </Text>
      {names ? <Text style={type.body}>Suggestions suit you and {names}.</Text> : null}
      {error ? <Notice tone="error">{error}</Notice> : null}
      {members.map((m, i) => {
        const f = family[i]!;
        const allergies = [...f.allergies.map((a) => ALLERGEN_LABELS[a]), ...f.customAllergies];
        return (
          <View key={m.id} style={styles.member}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{m.name}</Text>
                <Text style={type.small}>
                  {dietsLabel(f.diets)}
                  {allergies.length ? ` · Allergic to ${allergies.join(', ')}` : ''}
                  {f.dislikedIngredients.length ? ` · Doesn’t enjoy ${f.dislikedIngredients.join(', ')}` : ''}
                </Text>
              </View>
              <Switch
                accessibilityLabel={`Include ${m.name}`}
                value={switching[m.id] ?? m.included}
                onValueChange={async (on) => {
                  setSwitching((x) => ({ ...x, [m.id]: on }));
                  const r = await setFamilyMemberIncluded(client, m.id, on);
                  setError(r.ok ? null : r.error);
                  await reload();
                  setSwitching((x) => Object.fromEntries(Object.entries(x).filter(([k]) => Number(k) !== m.id)));
                }}
                trackColor={{ true: colors.primary, false: colors.border }}
              />
            </View>
            {!editing && (
              <View style={styles.row}>
                <Button title="Edit" variant="ghost" onPress={() => setEditing({ row: m, input: toInput(f) })} />
                <Button title="Remove" variant="ghost" onPress={() => remove(m)} />
              </View>
            )}
          </View>
        );
      })}
      {editing ? (
        <MemberForm
          initial={editing.input}
          title={editing.row ? `Edit ${editing.row.name}` : 'Add a family member'}
          onCancel={() => setEditing(null)}
          onSave={async (input) => {
            const r = await saveFamilyMember(client, input, { existing: editing.row, all: members });
            if (!r.ok) return r.error;
            await reload();
            setEditing(null);
            return null;
          }}
        />
      ) : members.length < MAX_FAMILY_MEMBERS ? (
        <Button title="Add a family member" variant="secondary" onPress={() => setEditing({ input: EMPTY_FAMILY_MEMBER })} />
      ) : (
        <Text style={type.small}>You can add up to {MAX_FAMILY_MEMBERS} family members.</Text>
      )}
    </Card>
  );
}

function MemberForm({ initial, title, onSave, onCancel }: { initial: FamilyMemberInput; title: string; onSave: (m: FamilyMemberInput) => Promise<string | null>; onCancel: () => void }) {
  const [m, setM] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<FamilyMemberInput>) => {
    setError(null);
    setM((x) => ({ ...x, ...patch }));
  };
  const diets = m.diets ?? [];
  const allergies = m.allergies ?? [];
  const custom = m.customAllergies ?? [];
  return (
    <View style={styles.form}>
      <Text style={type.title}>{title}</Text>
      <TextInput
        value={m.name}
        onChangeText={(name) => set({ name })}
        placeholder="Name or nickname, e.g. Dadi"
        placeholderTextColor={colors.textSubtle}
        accessibilityLabel="Name or nickname"
        maxLength={60}
        style={styles.input}
      />
      <Text style={type.label}>How do they eat?</Text>
      <View style={styles.wrap}>
        {USER_DIETS.map((d) => (
          <Chip key={d} label={USER_DIET_LABELS[d].label} active={diets.includes(d)} onPress={() => set({ diets: toggleDiet(diets, d) })} />
        ))}
      </View>
      <Text style={type.label}>Allergies</Text>
      <View style={styles.wrap}>
        {ALLERGENS.map((a) => (
          <Chip key={a} label={ALLERGEN_LABELS[a]} active={allergies.includes(a)} onPress={() => set({ allergies: toggle(allergies, a) })} />
        ))}
      </View>
      <TagInput label="Other allergies" values={custom} onChange={(customAllergies) => set({ customAllergies })} placeholder="e.g. coconut" max={20} />
      <TagInput label="Doesn’t enjoy" values={m.dislikedIngredients ?? []} onChange={(dislikedIngredients) => set({ dislikedIngredients })} placeholder="e.g. karela" max={50} />
      {allergies.length + custom.length > 0 && (
        <View style={styles.row}>
          <Switch value={m.allergyDataConsent} onValueChange={(v) => set({ allergyDataConsent: v })} trackColor={{ true: colors.primary, false: colors.border }} />
          <Text style={[type.small, { flex: 1 }]}>
            I agree to {brand.name} storing their allergy information to filter recipes, and I have their permission (or I’m their parent or guardian).
          </Text>
        </View>
      )}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button
        title={busy ? 'Saving…' : 'Save'}
        busy={busy}
        onPress={async () => {
          setBusy(true);
          setError(await onSave(m));
          setBusy(false);
        }}
      />
      <Button title="Cancel" variant="ghost" onPress={onCancel} />
    </View>
  );
}

const styles = StyleSheet.create({
  member: { gap: spacing.xs, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  name: { fontFamily: fonts.semibold, fontSize: 16, color: colors.text },
  form: { gap: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.md },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  input: { fontFamily: fonts.regular, minHeight: 44, backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: spacing.lg, fontSize: 16, color: colors.text, borderWidth: 1, borderColor: colors.border },
  error: { color: colors.danger, fontFamily: fonts.regular },
});
