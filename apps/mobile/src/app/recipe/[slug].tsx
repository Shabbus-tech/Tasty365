import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ALLERGEN_LABELS, ALLERGENS, BUDGET_LABELS, EQUIPMENT_NEED_LABELS, DIET_LABELS, HEALTH_TAG_RULES, NUTRIENT_KEYS, NUTRIENT_LABELS, brand, canSaveMore, formatAmount, personalWarnings, profileFromRow, cookingTermsIn, stepIngredients } from '@tasty365/core';
import { getRecipe, photoCredit, photoFor } from '@tasty365/content';
import { RecipeActions } from '@/components/recipe/recipe-actions';
import { Press3D } from '@/components/press3d';
import { RecipePhoto } from '@/components/recipe/recipe-photo';
import { VegMark } from '@/components/recipe/veg-mark';
import { StepBody } from '@/components/recipe/step-body';
import { Pic } from '@/components/recipe/pic';
import { Screen } from '@/components/screen';
import { Button, Card, Notice } from '@/components/ui';
import { useAccount } from '@/lib/account';
import { useEntitlement } from '@/lib/entitlement';
import { useSaved } from '@/lib/saved';
import { colors, radius, spacing, type, fonts } from '@/theme';

export default function RecipeScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const recipe = getRecipe(slug);
  const { state } = useAccount();
  const { signedIn, saved, toggle, error } = useSaved();
  // Start at the user's household size (from onboarding); they can still change it.
  const household = state.status === 'signed_in' && state.profile?.onboarding_completed_at ? state.profile.household_size : null;
  const [chosen, setServings] = useState<number | null>(null);
  const servings = chosen ?? Math.min(12, Math.max(1, household ?? recipe?.servings ?? 1));
  const { entitlement } = useEntitlement();
  const stepUses = useMemo(() => (recipe ? stepIngredients(recipe.steps, recipe.ingredients) : []), [recipe]);

  if (!recipe) {
    return (
      <Screen hasHeader>
        <Notice tone="error">This recipe is no longer available.</Notice>
      </Screen>
    );
  }
  const n = recipe.nutrition;
  const personal =
    state.status === 'signed_in' && state.profile?.onboarding_completed_at
      ? personalWarnings(recipe, profileFromRow(state.profile))
      : { warnings: [], notes: [] };
  const isSaved = saved.includes(recipe.slug);
  const photo = photoFor(recipe.slug);

  const terms = cookingTermsIn(recipe.steps);
  return (
    <Screen hasHeader>
      <Stack.Screen options={{ title: '' }} />
      <View style={{ gap: spacing.xs }}>
        <Press3D accessible={false} tilt={4} elevation="lg" pressedElevation="md" style={styles.artShadow}>
          <RecipePhoto recipe={recipe} emojiSize={72} style={styles.art} />
        </Press3D>
        {photo ? (
          <Text style={styles.credit}>
            {photoCredit(photo)}. Illustrative; your dish may look different.
          </Text>
        ) : null}
      </View>

      <View style={{ gap: spacing.sm }}>
        <View style={styles.titleRow}>
          <VegMark diet={recipe.diet} size={20} />
          <Text style={[type.display, { flex: 1, fontFamily: fonts.display }]} accessibilityRole="header">
            {recipe.title}
          </Text>
        </View>
        {recipe.hindiTitle ? <Text style={type.muted}>{recipe.hindiTitle}</Text> : null}
        <Text style={type.muted}>{recipe.description}</Text>
        <View style={styles.tags}>
          <Text style={styles.tagPlain}>{DIET_LABELS[recipe.diet]}</Text>
          {recipe.jainFriendly && <Text style={styles.tagPlain}>Jain-friendly</Text>}
          {recipe.healthTags.map((t) => (
            <Text key={t} style={styles.tagPlain}>
              {HEALTH_TAG_RULES[t].label}
            </Text>
          ))}
        </View>
        <View style={styles.facts}>
          {[
            ['Time', `${recipe.totalMinutes} min${recipe.soakHours ? ` + ${recipe.soakHours} h soak` : ''}`],
            ['Serves', String(recipe.servings)],
            ['Per serving', `${n.perServing.kcal} kcal`],
          ].map(([label, value], i) => (
            <View key={label} style={[styles.fact, i > 0 ? styles.factDivider : { paddingLeft: 0 }]}>
              <Text style={type.small}>{label}</Text>
              <Text style={styles.factValue}>{value}</Text>
            </View>
          ))}
        </View>
        <Text style={type.small}>{BUDGET_LABELS[recipe.costBand].label}</Text>
        {recipe.equipment.uses.length ? (
          <Text style={type.small}>
            Equipment: {recipe.equipment.uses.map((e) => EQUIPMENT_NEED_LABELS[e] + (recipe.equipment.essential.includes(e) ? '' : ' (optional)')).join(' · ')}
          </Text>
        ) : null}
      </View>

      <View style={styles.actions}>
        <View style={{ flex: 2 }}>
          <Button title="Cook step by step" onPress={() => router.push(`/cook/${recipe.slug}`)} />
        </View>
        <View style={{ flex: 1 }}>
          {signedIn ? (
            <Button
              title={isSaved ? 'Saved ♥' : 'Save'}
              variant="secondary"
              onPress={async () => {
                if (!isSaved && !canSaveMore(saved.length, entitlement)) return router.push('/premium?from=saves');
                const r = await toggle(recipe.slug);
                if (r && !r.ok && r.limit) router.push('/premium?from=saves');
              }}
            />
          ) : (
            <Button title="Save" variant="secondary" onPress={() => router.push('/login')} />
          )}
        </View>
      </View>
      {error ? <Notice tone="error">{error}</Notice> : null}
      <RecipeActions recipe={recipe} />

      {!recipe.review.kitchenTested && (
        <Notice>Draft recipe: not yet kitchen-tested by the {brand.name} team. Quantities and timings may change.</Notice>
      )}
      {personal.warnings.map((w) => (
        <Notice key={w} tone="error">
          {w}
        </Notice>
      ))}
      {personal.notes.map((w) => (
        <Notice key={w}>{w}</Notice>
      ))}

      <View style={{ gap: spacing.md }}>
        <View style={styles.between}>
          <Text style={type.title}>Ingredients</Text>
          <View style={styles.stepper}>
            <Button title="−" variant="secondary" disabled={servings <= 1} onPress={() => setServings(servings - 1)} />
            <Text style={type.label} accessibilityLiveRegion="polite">
              {servings} {servings === 1 ? 'serving' : 'servings'}
            </Text>
            <Button title="+" variant="secondary" disabled={servings >= 12} onPress={() => setServings(servings + 1)} />
          </View>
        </View>
        <View style={styles.list}>
          {recipe.ingredients.map((l, i) => (
            <View key={i} style={[styles.ingredient, i > 0 && styles.rule]}>
              <Pic ingredient={l.ingredient} />
              <Text style={[type.label, styles.amount]}>{formatAmount(l, recipe.servings, servings)}</Text>
              <Text style={[type.body, { flex: 1 }]}>
                {l.name}
                {l.note ? <Text style={type.muted}>, {l.note}</Text> : null}
                {l.optional ? <Text style={type.small}> (optional)</Text> : null}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={{ gap: spacing.lg }}>
        <View style={{ gap: 2 }}>
          <Text style={type.title}>Method</Text>
          <Text style={type.small}>{recipe.steps.length} steps · amounts match the servings above</Text>
        </View>
        {recipe.steps.map((_, i) => (
          <View key={i} style={styles.step} accessibilityLabel={`Step ${i + 1}`}>
            <Text style={styles.stepNo}>{i + 1}</Text>
            <StepBody recipe={recipe} index={i} uses={stepUses[i]!} servings={servings} />
          </View>
        ))}
        {terms.length > 0 ? (
          <View style={styles.terms}>
            <Text style={type.label}>Cooking words used here</Text>
            {terms.map((t) => (
              <Text key={t.term} style={type.small}>
                <Text style={{ fontFamily: fonts.semibold, color: colors.text }}>{t.term}: </Text>
                {t.meaning}
              </Text>
            ))}
          </View>
        ) : null}
      </View>

      {recipe.tips.length + recipe.substitutions.length > 0 && (
        <View style={{ gap: spacing.sm }}>
          <Text style={type.title}>Tips & swaps</Text>
          {recipe.tips.map((t) => (
            <Text key={t} style={type.body}>
              • {t}
            </Text>
          ))}
          {recipe.substitutions.map((s) => (
            <Text key={s.ingredient + s.with} style={type.body}>
              • Swap {recipe.ingredients.find((i) => i.ingredient === s.ingredient)?.name ?? s.ingredient} for {s.with}
              {s.note ? `. ${s.note}` : ''}
            </Text>
          ))}
        </View>
      )}

      <Card>
        <Text style={type.title}>Nutrition per serving (estimated)</Text>
        {NUTRIENT_KEYS.map((k) => (
          <View key={k} style={styles.between}>
            <Text style={k === 'kcal' ? type.label : type.muted}>{NUTRIENT_LABELS[k].label}</Text>
            <Text style={k === 'kcal' ? type.label : type.body}>
              {n.perServing[k]} {NUTRIENT_LABELS[k].unit}
              {n.incomplete.includes(k) ? ' (partial)' : ''}
            </Text>
          </View>
        ))}
        <Text style={type.small}>
          Estimated from raw ingredient weights using {n.sources.join(', ')}. Cooking losses not included. Calculation {n.calculationVersion}.
          {n.approximations.length > 0 ? ` Approximate: ${n.approximations.join(', ')} has no database entry, so the closest similar food was used.` : ''}
        </Text>
      </Card>

      <Card>
        <Text style={type.title}>Allergens</Text>
        <Text style={type.body}>
          {recipe.allergens.length ? `Contains: ${recipe.allergens.map((a) => ALLERGEN_LABELS[a]).join(', ')}.` : `None of the ${ALLERGENS.length} common allergens we track.`}
        </Text>
        <Text style={type.small}>
          {recipe.allergensReviewed ? 'Reviewed by our team.' : 'Worked out automatically from the ingredients; not yet reviewed by our team.'} Always check packaged ingredient labels.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  artShadow: { borderRadius: radius['2xl'], marginBottom: spacing.xs },
  art: { aspectRatio: 4 / 3, borderRadius: radius['2xl'] },
  credit: { fontFamily: fonts.regular, fontSize: 11, color: colors.textSubtle },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tagPlain: { backgroundColor: colors.secondarySoft, color: colors.text, fontSize: 13, fontFamily: fonts.medium, paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: radius.pill, overflow: 'hidden' },
  facts: { flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border, paddingVertical: spacing.md, marginTop: spacing.xs },
  fact: { flex: 1, gap: 2, paddingHorizontal: spacing.sm },
  factDivider: { borderLeftWidth: 1, borderColor: colors.border },
  factValue: { fontSize: 16, fontFamily: fonts.semibold, color: colors.text },
  actions: { flexDirection: 'row', gap: spacing.md },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  list: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border },
  ingredient: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  rule: { borderTopWidth: 1, borderColor: colors.border },
  amount: { width: 84 },
  step: { flexDirection: 'row', gap: spacing.md },
  stepNo: {
    width: 30,
    height: 30,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: colors.primary,
    color: colors.onPrimary,
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 30,
    textAlign: 'center',
  },
  terms: { gap: spacing.xs, backgroundColor: colors.surfaceMuted, borderRadius: radius.xl, padding: spacing.lg },
});
