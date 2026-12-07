"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { useState } from "react";
import { canSaveMore } from "@tasty365/core";
import { Paywall } from "@/components/premium/paywall";
import { useSaved } from "@/lib/account-hooks";
import { useEntitlement } from "@/lib/use-entitlement";

export function SaveButton({ slug, title, compact = false }: { slug: string; title?: string; compact?: boolean }) {
  const { state, signedIn, saved, toggle, error } = useSaved();
  const { entitlement } = useEntitlement();
  const [paywall, setPaywall] = useState(false);
  const router = useRouter();
  if (state.status === "unconfigured") return null;
  if (compact) {
    // Heart-only button for recipe cards.
    const isSaved = signedIn && saved.has(slug);
    const round = "inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-primary shadow-sm hover:bg-surface";
    // A button (not a second link) so each card has exactly one link to its recipe.
    if (!signedIn)
      return (
        <button type="button" onClick={() => router.push(`/login?next=/recipes/${slug}`)} aria-label={`Sign in to save ${title ?? "this recipe"}`} className={round}>
          <Heart size={18} aria-hidden />
        </button>
      );
    return (
      <>
        <button
          type="button"
          aria-pressed={isSaved}
          aria-label={`${isSaved ? "Remove from saved" : "Save"}: ${title ?? slug}`}
          onClick={async () => {
            if (!isSaved && !canSaveMore(saved.size, entitlement)) return setPaywall(true);
            const r = await toggle(slug);
            if (r && !r.ok && r.limit) setPaywall(true);
          }}
          className={round}
        >
          <Heart size={18} aria-hidden fill={isSaved ? "currentColor" : "none"} />
        </button>
        {paywall && <Paywall reason="saves" onClose={() => setPaywall(false)} />}
      </>
    );
  }
  if (!signedIn) {
    return (
      <Link href={`/login?next=/recipes/${slug}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm font-semibold text-primary ring-1 ring-border hover:bg-surface-muted">
        <Heart size={18} aria-hidden /> Sign in to save
      </Link>
    );
  }
  const isSaved = saved.has(slug);
  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        aria-pressed={isSaved}
        onClick={async () => {
          if (!isSaved && !canSaveMore(saved.size, entitlement)) return setPaywall(true);
          const r = await toggle(slug);
          if (r && !r.ok && r.limit) setPaywall(true);
        }}
        className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 transition-colors ${
          isSaved ? "bg-secondary-soft text-primary ring-primary" : "bg-surface text-primary ring-border hover:bg-surface-muted"
        }`}
      >
        <Heart size={18} aria-hidden fill={isSaved ? "currentColor" : "none"} /> {isSaved ? "Saved" : "Save"}
      </button>
      {error && <span role="alert" className="text-xs text-danger">{error}</span>}
      {paywall && <Paywall reason="saves" onClose={() => setPaywall(false)} />}
    </div>
  );
}
