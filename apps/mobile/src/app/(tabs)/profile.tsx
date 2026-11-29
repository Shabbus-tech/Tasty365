import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ComingSoon } from '@/components/coming-soon';
import { Screen } from '@/components/screen';
import { colors, radius, spacing, type } from '@/theme';

export default function ProfileScreen() {
  return (
    <Screen>
      <Text style={type.display}>Profile</Text>
      <ComingSoon phase="Phase 2">
        Sign in, dietary preferences, allergy management and account deletion.
      </ComingSoon>
      <View style={styles.list}>
        <Link href="/saved" asChild>
          <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <Text style={type.body}>Saved recipes</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: colors.surface, borderRadius: radius.lg, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg },
  pressed: { backgroundColor: colors.surfaceMuted },
  chevron: { fontSize: 22, color: colors.textSubtle },
});
