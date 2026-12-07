"use client";

import Link from "next/link";
import { getRecipe } from "@tasty365/content";
import type { Recipe } from "@tasty365/core";
import { NotConfigured, Notice, Spinner } from "@/components/ui";
import { useSaved } from "@/lib/account-hooks";
import { RecipeCard } from "./recipe-card";

export function SavedList() {
  const { state, signedIn, saved, loaded, error } = useSaved();
  if (state.status === "unconfigured") return <NotConfigured />;
  if (state.status === "loading" || (signedIn && !loaded)) return <Spinner label="Loading saved recipes" />;
  if (!signedIn)
    return (
      <div className="space-y-3 rounded-3xl bg-surface-muted p-6 md:p-7">
        <p className="text-text-muted">Sign in to save recipes and find them here on any device.</p>
        <Link href="/login?next=/saved" className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary press-3d shadow-sm hover:shadow-md active:shadow-pressed">
          Sign in
        </Link>
      </div>
    );
  if (error) return <Notice tone="error">{error}</Notice>;
  // A saved recipe may have been retired from the catalogue; skip it quietly.
  const recipes = [...saved].map(getRecipe).filter((r): r is Recipe => !!r);
  if (!recipes.length)
    return (
      <p className="rounded-2xl bg-surface-muted p-8 text-center text-text-muted">
        Nothing saved yet. Tap <strong>Save</strong> on any recipe. <Link href="/discover" className="font-semibold text-primary">Discover recipes</Link>
      </p>
    );
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
      {recipes.map((r) => <li key={r.slug} className="reveal-3d"><RecipeCard recipe={r} /></li>)}
    </ul>
  );
}
