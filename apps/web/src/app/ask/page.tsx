import type { Metadata } from "next";
import { Suspense } from "react";
import { AskClient } from "@/components/ask/ask-client";
import { brand } from "@tasty365/core";

export const metadata: Metadata = { title: `Ask ${brand.name}`, description: "Ask for a recipe in your own words — by meal, time, diet, cuisine or the ingredients you have." };

export default function AskPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-4xl text-text md:text-5xl">Ask {brand.name}</h1>
        <p className="max-w-2xl text-text-muted">Ask for a recipe in your own words — a meal, a time limit, a diet, a cuisine or what&rsquo;s in your kitchen.</p>
      </header>
      <Suspense>
        <AskClient />
      </Suspense>
    </div>
  );
}
