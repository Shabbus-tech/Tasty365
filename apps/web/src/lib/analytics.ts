"use client";

/**
 * Product analytics events (blueprint §16). No analytics provider is connected yet
 * (PostHog is planned): events are queued on `window.__t365Events` so they can be
 * inspected and forwarded once a provider is added, and logged in development.
 */
export type AnalyticsEvent =
  | { name: "sign_up_completed"; method: "email" | "google" }
  | { name: "sign_in_completed"; method: "email" | "google" }
  | { name: "onboarding_completed" };

declare global {
  interface Window {
    __t365Events?: (AnalyticsEvent & { at: string })[];
  }
}

export function track(event: AnalyticsEvent) {
  if (typeof window === "undefined") return;
  (window.__t365Events ??= []).push({ ...event, at: new Date().toISOString() });
  if (process.env.NODE_ENV !== "production") console.debug("[analytics]", event);
}
