"use client";

import { personalWarnings, profileFromRow, type Recipe } from "@tasty365/core";
import { useAccount } from "@/lib/use-account";

/** Warnings specific to the signed-in user: diet, allergies (incl. custom) and dislikes. */
export function PersonalNotice({ recipe }: { recipe: Recipe }) {
  const { state } = useAccount();
  if (state.status !== "signed_in" || !state.profile?.onboarding_completed_at) return null;
  const { warnings, notes } = personalWarnings(recipe, profileFromRow(state.profile));
  if (!warnings.length && !notes.length) return null;
  return (
    <div className="space-y-2">
      {warnings.map((w) => (
        <p key={w} role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">{w}</p>
      ))}
      {notes.map((w) => (
        <p key={w} className="rounded-xl bg-secondary-soft px-4 py-3 text-sm text-primary">{w}</p>
      ))}
    </div>
  );
}
