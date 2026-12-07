import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { askAssistant } from '@tasty365/content';
import { ASSISTANT_EXAMPLES, ASSISTANT_QUESTION_MAX, NUTRITION_BROWSE_LINKS, hiddenNote, type AssistantAnswer } from '@tasty365/core';
import { Chip } from '@/components/chip';
import { RecipeCard } from '@/components/recipe/recipe-card';
import { Screen } from '@/components/screen';
import { useAccount } from '@/lib/account';
import { constraintsFor } from '@/lib/saved';
import { colors, fonts, radius, spacing, type } from '@/theme';

/** Ask for a recipe in your own words. Answers come from the recipe database (core/assistant.ts). */
export default function AskScreen() {
  const { state } = useAccount();
  const user = useMemo(() => constraintsFor(state), [state]);
  const [text, setText] = useState('');
  const [answer, setAnswer] = useState<AssistantAnswer | null>(null);

  const ask = async (question: string) => {
    setText(question);
    if (!question.trim()) return setAnswer(null);
    setAnswer(await askAssistant.answer(question.trim(), { user }));
  };

  return (
    <Screen hasHeader>
      <View style={styles.searchRow}>
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={() => ask(text)}
          returnKeyType="search"
          maxLength={ASSISTANT_QUESTION_MAX}
          placeholder="e.g. quick veg dinner under 30 minutes"
          placeholderTextColor={colors.textSubtle}
          accessibilityLabel="Your question"
          style={styles.input}
        />
        <Pressable accessibilityRole="button" onPress={() => ask(text)} style={({ pressed }) => [styles.askButton, pressed && { opacity: 0.8 }]}>
          <Text style={styles.askText}>Ask</Text>
        </Pressable>
      </View>

      {!answer && (
        <View style={{ gap: spacing.sm }}>
          <Text style={type.label}>Try asking</Text>
          <View style={styles.wrap}>
            {ASSISTANT_EXAMPLES.map((ex) => (
              <Chip key={ex} label={ex} active={false} onPress={() => ask(ex)} />
            ))}
          </View>
        </View>
      )}

      {answer && (
        <View style={{ gap: spacing.md }} accessibilityLiveRegion="polite">
          {answer.intent.understood.length > 0 && (
            <View style={styles.wrap} accessibilityLabel={`Understood as ${answer.intent.understood.join(', ')}`}>
              <Text style={type.small}>Understood as</Text>
              {answer.intent.understood.map((u) => (
                <Text key={u} style={styles.pill}>{u}</Text>
              ))}
              {user && <Text style={[styles.pill, styles.pillMuted]}>Safe for your profile{user.others?.length ? ' and family' : ''}</Text>}
            </View>
          )}
          <Text style={type.body}>{answer.message}</Text>
          {answer.intent.topic === 'health' && (
            <View style={{ gap: spacing.sm }}>
              <Text style={type.label}>Find recipes by what’s in them</Text>
              <View style={styles.wrap}>
                {NUTRITION_BROWSE_LINKS.map((l) => (
                  <Chip key={l.label} label={l.label} active={false} onPress={() => router.push({ pathname: '/discover', params: l.params })} />
                ))}
              </View>
              <Text style={type.small}>These describe the food only, from calculated nutrition. They aren’t advice for any condition.</Text>
            </View>
          )}
          {answer.recipes.map(({ recipe, missing }) => (
            <RecipeCard
              key={recipe.slug}
              recipe={recipe}
              compact
              eyebrow={missing ? (missing.length ? `Also need ${missing.slice(0, 3).join(', ')}${missing.length > 3 ? '…' : ''}` : 'You have the main ingredients') : undefined}
            />
          ))}
          {answer.hiddenForUser > 0 && <Text style={type.small}>{hiddenNote(answer.hiddenForUser, user)}.</Text>}
        </View>
      )}

      <Text style={[type.small, styles.footer]}>{askAssistant.attribution} General cooking guidance, not medical advice.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  input: { flex: 1, fontFamily: fonts.regular, borderRadius: radius.pill, paddingHorizontal: spacing.xl, paddingVertical: spacing.md, fontSize: 16, color: colors.text, backgroundColor: colors.surfaceMuted },
  askButton: { backgroundColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  askText: { color: colors.onPrimary, fontFamily: fonts.semibold, fontSize: 15 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
  pill: { backgroundColor: colors.secondarySoft, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: 4, fontFamily: fonts.medium, fontSize: 13, color: colors.text, overflow: 'hidden' },
  pillMuted: { backgroundColor: colors.surfaceMuted, color: colors.textMuted },
  footer: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.md },
});
