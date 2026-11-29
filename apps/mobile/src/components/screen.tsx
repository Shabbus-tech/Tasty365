import type { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing } from '@/theme';

/**
 * Scrollable page body with the brand background and consistent padding.
 * iOS insets the scroll view automatically; Android draws edge-to-edge, so tab
 * screens without a header add the status-bar inset themselves.
 */
export function Screen({ children, hasHeader = false }: { children: ReactNode; hasHeader?: boolean }) {
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'android' && !hasHeader ? insets.top : 0;
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingTop: spacing.lg + topInset }]}
      contentInsetAdjustmentBehavior="automatic">
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.xl, paddingBottom: spacing['3xl'] },
});
