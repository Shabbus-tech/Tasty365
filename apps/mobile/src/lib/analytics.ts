/**
 * Product analytics events (blueprint §16). No provider is connected yet (PostHog is
 * planned); events are kept in memory and logged in development so they can be
 * forwarded once a provider is added.
 */
export type AnalyticsEvent =
  | { name: 'sign_up_completed'; method: 'email' | 'google' }
  | { name: 'sign_in_completed'; method: 'email' | 'google' }
  | { name: 'onboarding_completed' };

export const recentEvents: (AnalyticsEvent & { at: string })[] = [];

export function track(event: AnalyticsEvent) {
  recentEvents.push({ ...event, at: new Date().toISOString() });
  if (recentEvents.length > 100) recentEvents.shift();
  if (__DEV__) console.debug('[analytics]', event);
}
