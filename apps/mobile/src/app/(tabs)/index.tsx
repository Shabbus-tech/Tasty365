import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { brand, MEAL_TYPE_LABELS, MEAL_TYPES, SEASONS, localDateKey, profileFromRow, seasonFor, upcomingFestivals } from '@tasty365/core';
import { Chip } from '@/components/chip';
import { Screen } from '@/components/screen';
import { useAccount } from '@/lib/account';
import { TodayPlate } from '@/components/today-plate';
import { colors, radius, spacing, type } from '@/theme';

export default function HomeScreen() {
  const { state } = useAccount();
  const returning = state.status === 'signed_in' && !!state.profile?.onboarding_completed_at;
  const name = returning && state.profile ? profileFromRow(state.profile).displayName?.trim() : null;
  const greeting = returning ? `Welcome back${name ? `, ${name}` : ''} 👋` : 'Namaste 👋';
  const todayKey = localDateKey(new Date());
  const next = upcomingFestivals(todayKey, 45)[0];

  return (
    <Screen>
      <View style={styles.brandRow}>
      <Image source={require('@/assets/images/mark.png')} style={styles.mark} accessibilityIgnoresInvertColors />
      <Image
        source={require('@/assets/images/wordmark.png')}
        style={styles.wordmark}
        resizeMode="contain"
        accessibilityRole="header"
        accessibilityLabel={brand.name}
      />
      </View>
      <View style={styles.hero}>
        <Text style={styles.greeting}>{greeting}</Text>
        <Text style={type.display}>What shall we cook today?</Text>
        <Text style={type.muted}>{brand.positioning}</Text>
      </View>

      <View style={styles.section}>
        <Text style={type.title}>Today’s plate</Text>
        <TodayPlate />
      </View>

      <View style={styles.shortcuts}>
        <Pressable style={({ pressed }) => [styles.shortcut, pressed && { opacity: 0.8 }]} onPress={() => router.push('/what-can-i-cook')} accessibilityRole="button">
          <Text style={styles.shortcutIcon}>🧺</Text>
          <Text style={type.label}>What can I cook?</Text>
          <Text style={type.small}>Use what you have</Text>
        </Pressable>
        <Pressable style={({ pressed }) => [styles.shortcut, pressed && { opacity: 0.8 }]} onPress={() => router.push('/seasonal')} accessibilityRole="button">
          <Text style={styles.shortcutIcon}>🪔</Text>
          <Text style={type.label}>Festivals & seasons</Text>
          <Text style={type.small}>{next ? `${next.name} soon` : `${SEASONS[seasonFor(todayKey)].label} recipes`}</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={type.title}>Browse by meal</Text>
        <View style={styles.chips}>
          <Chip label="🥗 Diet & healthy salads" active={false} onPress={() => router.navigate({ pathname: '/discover', params: { type: 'salad' } })} />
          {MEAL_TYPES.map((m) => (
            <Chip key={m} label={MEAL_TYPE_LABELS[m]} active={false} onPress={() => router.navigate({ pathname: '/discover', params: { meal: m } })} />
          ))}
        </View>
      </View>

      <Pressable style={({ pressed }) => [styles.banner, pressed && { opacity: 0.9 }]} onPress={() => router.navigate('/planner')} accessibilityRole="button">
        <Text style={styles.bannerTitle}>Plan your week in minutes</Text>
        <Text style={styles.bannerBody}>
          Weekly meal plans with an automatic grocery list, shareable with your cook on WhatsApp. Tap to start.
        </Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.sm },
  wordmark: { width: 141, height: 36 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mark: { width: 40, height: 40 },
  greeting: { color: colors.accentText, fontWeight: '500' },
  section: { gap: spacing.md },
  shortcuts: { flexDirection: 'row', gap: spacing.md },
  shortcut: { flex: 1, gap: 2, padding: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  shortcutIcon: { fontSize: 24 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  banner: { backgroundColor: colors.primary, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.xs },
  bannerTitle: { color: colors.onPrimary, fontSize: 18, fontWeight: '600' },
  bannerBody: { color: colors.onPrimary, opacity: 0.9, lineHeight: 20 },
});
