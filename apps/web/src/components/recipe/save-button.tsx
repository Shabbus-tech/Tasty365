"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useSaved } from "@/lib/account-hooks";

export function SaveButton({ slug }: { slug: string }) {
  const { state, signedIn, saved, toggle, error } = useSaved();
  if (state.status === "unconfigured") return null;
  if (!signedIn) {
    return (
      <Link href={`/login?next=/recipes/${slug}`} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-surface px-4 text-sm font-semibold text-primary ring-1 ring-border hover:bg-surface-muted">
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
        onClick={() => toggle(slug)}
        className={`inline-flex min-h-11 items-center gap-2 rounded-md px-4 text-sm font-semibold ring-1 transition-colors ${
          isSaved ? "bg-secondary-soft text-primary ring-primary" : "bg-surface text-primary ring-border hover:bg-surface-muted"
        }`}
      >
        <Heart size={18} aria-hidden fill={isSaved ? "currentColor" : "none"} /> {isSaved ? "Saved" : "Save"}
      </button>
      {error && <span role="alert" className="text-xs text-danger">{error}</span>}
    </div>
  );
}
