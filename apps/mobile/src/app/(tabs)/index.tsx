import { StyleSheet, Text, View } from 'react-native';
import { brand, MEAL_TYPES } from '@tasty365/core';
import { PickCard } from '@/components/pick-card';
import { Screen } from '@/components/screen';
import { colors, radius, spacing, type } from '@/theme';

const MEAL_LABEL = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snacks' } as const;

export default function HomeScreen() {
  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.greeting}>Namaste 👋</Text>
        <Text style={type.display}>What shall we cook today?</Text>
        <Text style={type.muted}>{brand.positioning}</Text>
      </View>

      <View style={styles.section}>
        <Text style={type.title}>Today’s picks</Text>
        <PickCard mark="veg" label="Vegetarian pick of the day" />
        <PickCard mark="non_veg" label="Non-vegetarian pick of the day" />
        <Text style={type.small}>
          Daily picks start once the recipe library goes live (Phase 3) and become personalised in Phase 5.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={type.title}>Browse by meal</Text>
        <View style={styles.chips}>
          {MEAL_TYPES.map((m) => (
            <Text key={m} style={styles.chip}>
              {MEAL_LABEL[m]}
            </Text>
          ))}
        </View>
      </View>

      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Plan your week in minutes</Text>
        <Text style={styles.bannerBody}>
          Weekly meal plans with an automatic grocery list, shareable with your cook on WhatsApp. Coming in Phase 4.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.sm },
  greeting: { color: colors.accentText, fontWeight: '500' },
  section: { gap: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    overflow: 'hidden',
    color: colors.text,
    fontWeight: '500',
  },
  banner: { backgroundColor: colors.primary, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.xs },
  bannerTitle: { color: colors.onPrimary, fontSize: 18, fontWeight: '600' },
  bannerBody: { color: colors.onPrimary, opacity: 0.9, lineHeight: 20 },
});
