import type { Metadata } from "next";
import { Suspense } from "react";
import { CookWithClient } from "@/components/recipe/cook-with-client";

export const metadata: Metadata = { title: "What can I cook?", description: "Pick the ingredients you have and find recipes that use them." };

export default function WhatCanICookPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">What can I cook?</h1>
        <p className="text-text-muted">Pick what&rsquo;s in your kitchen. We&rsquo;ll find recipes that use it — salt, spices and oil are assumed.</p>
      </header>
      <Suspense>
        <CookWithClient />
      </Suspense>
    </div>
  );
}
