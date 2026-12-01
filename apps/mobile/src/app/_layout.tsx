import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AccountProvider } from '@/lib/account';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <AccountProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: colors.primary,
          headerStyle: { backgroundColor: colors.background },
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="saved" options={{ title: 'Saved recipes' }} />
        <Stack.Screen name="journey" options={{ title: 'My 365 Journey' }} />
        <Stack.Screen name="what-can-i-cook" options={{ title: 'What can I cook?' }} />
        <Stack.Screen name="seasonal" options={{ title: 'Festivals & seasons' }} />
        <Stack.Screen name="login" options={{ title: 'Sign in', presentation: 'modal' }} />
        <Stack.Screen name="onboarding" options={{ title: 'Your preferences', gestureEnabled: false }} />
        <Stack.Screen name="recipe/[slug]" options={{ title: '', headerBackTitle: 'Back' }} />
        <Stack.Screen name="cook/[slug]" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="auth/callback" options={{ title: 'Signing in' }} />
        <Stack.Screen name="plan-add" options={{ presentation: 'modal', title: 'Add a meal' }} />
        <Stack.Screen name="premium" options={{ presentation: 'modal', title: 'Premium' }} />
      </Stack>
    </AccountProvider>
  );
}
