import { NativeTabs } from 'expo-router/native-tabs';
import { useAccount } from '@/lib/account';
import { colors } from '@/theme';

/**
 * Five native tabs (blueprint §3). Saved lives under Profile to keep the tab bar
 * uncluttered; the web app mirrors this on phone-width screens.
 */
export default function TabsLayout() {
  // Signed-out visitors see "Sign in"; signed-in users see "Profile".
  const signedOut = useAccount().state.status === 'signed_out';
  return (
    <NativeTabs
      backgroundColor={colors.surface}
      tintColor={colors.primary}
      indicatorColor={colors.secondarySoft}
      labelStyle={{ selected: { color: colors.primary } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="discover">
        <NativeTabs.Trigger.Label>Discover</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="magnifyingglass" md="search" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="planner">
        <NativeTabs.Trigger.Label>Planner</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="grocery">
        <NativeTabs.Trigger.Label>Grocery</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'basket', selected: 'basket.fill' }} md="shopping_basket" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>{signedOut ? 'Sign in' : 'Profile'}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={signedOut ? 'person.crop.circle.badge.plus' : { default: 'person', selected: 'person.fill' }}
          md={signedOut ? 'login' : 'person'}
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
