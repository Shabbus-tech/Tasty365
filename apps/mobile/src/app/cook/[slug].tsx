import { useKeepAwake } from 'expo-keep-awake';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { logCooked } from '@tasty365/api';
import { formatAmount, stepIngredients } from '@tasty365/core';
import { getRecipe } from '@tasty365/content';
import { Screen } from '@/components/screen';
import { Button, Notice } from '@/components/ui';
import { useAccount } from '@/lib/account';
import { supabase } from '@/lib/supabase';
import { colors, fonts, radius, spacing, type } from '@/theme';
import { StepBody } from '@/components/recipe/step-body';

export default function CookScreen() {
  useKeepAwake();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const recipe = getRecipe(slug);
  const { state } = useAccount();
  const [step, setStep] = useState(-1);
  const [rating, setRating] = useState<number | undefined>();
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [error, setError] = useState<string | null>(null);
  const stepUses = useMemo(() => (recipe ? stepIngredients(recipe.steps, recipe.ingredients) : []), [recipe]);
  if (!recipe) return null;
  const total = recipe.steps.length;
  const done = step === total;

  async function save() {
    setStatus('saving');
    const r = await logCooked(supabase!, recipe!.slug, rating);
    if (r.ok) setStatus('saved');
    else {
      setStatus('idle');
      setError(r.error);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: recipe.title, presentation: 'fullScreenModal' }} />
      <Screen hasHeader>
        <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: Math.max(0, step) }}>
          <View style={[styles.fill, { width: `${(Math.max(0, step) / total) * 100}%` }]} />
        </View>

        {step === -1 && (
          <View style={{ gap: spacing.md }}>
            <Text style={type.display}>Get your ingredients ready</Text>
            {recipe.ingredients.map((l, i) => (
              <Text key={i} style={type.body}>
                <Text style={type.label}>{formatAmount(l, recipe.servings, recipe.servings)}</Text> {l.name}
                {l.note ? `, ${l.note}` : ''}
              </Text>
            ))}
          </View>
        )}

        {step >= 0 && !done && (
          <View style={{ gap: spacing.md }} accessibilityLiveRegion="polite">
            <Text style={styles.stepLabel}>
              Step {step + 1} of {total}
            </Text>
            <StepBody recipe={recipe} index={step} uses={stepUses[step] ?? []} large />
          </View>
        )}

        {done && (
          <View style={{ gap: spacing.lg, alignItems: 'center' }}>
            <Text style={{ fontSize: 56 }}>🎉</Text>
            <Text style={type.display}>Enjoy your meal!</Text>
            {state.status === 'signed_in' ? (
              status === 'saved' ? (
                <>
                  <Notice>Added to your cooking history. Nice work!</Notice>
                  <Button title="See my 365 Journey" variant="secondary" onPress={() => router.replace('/journey')} />
                </>
              ) : (
                <>
                  <View style={styles.stars} accessibilityRole="radiogroup" accessibilityLabel="Rate this recipe">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Pressable
                        key={n}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: rating === n }}
                        accessibilityLabel={`${n} star${n > 1 ? 's' : ''}`}
                        onPress={() => setRating(n)}
                        hitSlop={8}>
                        <Text style={[styles.star, rating && n <= rating ? styles.starOn : null]}>★</Text>
                      </Pressable>
                    ))}
                  </View>
                  {error ? <Notice tone="error">{error}</Notice> : null}
                  <Button title="I cooked this" onPress={save} busy={status === 'saving'} />
                </>
              )
            ) : (
              <Button title="Sign in to track what you cook" variant="secondary" onPress={() => router.push('/login')} />
            )}
            <Button title="Back to recipe" variant="ghost" onPress={() => router.back()} />
          </View>
        )}

        {!done && (
          <View style={styles.footer}>
            <View style={{ flex: 1 }}>
              <Button title="Back" variant="secondary" disabled={step === -1} onPress={() => setStep(step - 1)} />
            </View>
            <View style={{ flex: 2 }}>
              <Button title={step === -1 ? 'Start' : step === total - 1 ? 'Finish' : 'Next step'} onPress={() => setStep(step + 1)} />
            </View>
          </View>
        )}
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 8, borderRadius: radius.pill, backgroundColor: colors.surfaceMuted, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.primary },
  stepLabel: { ...type.eyebrow },
  stepText: { fontFamily: fonts.regular, fontSize: 24, lineHeight: 34, color: colors.text },
  footer: { flexDirection: 'row', gap: spacing.md, paddingTop: spacing.xl },
  stars: { flexDirection: 'row', gap: spacing.sm },
  star: { fontSize: 36, color: colors.border },
  starOn: { color: colors.secondary },
});
