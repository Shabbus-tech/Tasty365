import type { Metadata } from "next";
import { SeasonalClient } from "@/components/seasonal/seasonal-client";

export const metadata: Metadata = {
  title: "Festivals & seasons",
  description: "Recipes for upcoming Indian festivals and for the vegetables and fruit in season now.",
};

export default function SeasonalPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Festivals &amp; seasons</h1>
        <p className="text-text-muted">Cook with what&rsquo;s fresh in the market, and plan ahead for the next festival.</p>
      </header>
      <SeasonalClient />
    </div>
  );
}
