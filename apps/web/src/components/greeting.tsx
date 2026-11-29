"use client";

import { profileFromRow } from "@tasty365/core";
import { useAccount } from "@/lib/use-account";

/** "Welcome back, Asha" for returning users; "Namaste" for everyone else. */
export function Greeting() {
  const { state } = useAccount();
  const returning = state.status === "signed_in" && !!state.profile?.onboarding_completed_at;
  const name = returning && state.profile ? profileFromRow(state.profile).displayName?.trim() : null;
  return (
    <p className="text-sm font-medium text-accent-text">
      {returning ? `Welcome back${name ? `, ${name}` : ""} 👋` : "Namaste 👋"}
    </p>
  );
}
