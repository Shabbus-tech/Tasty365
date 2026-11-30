import type { Metadata } from "next";
import { JourneyClient } from "@/components/account/journey-client";

export const metadata: Metadata = { title: "My 365 Journey", robots: { index: false } };

export default function JourneyPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">My 365 Journey</h1>
        <p className="text-text-muted">Every home-cooked meal you log counts. Aim for 365 in a year — one a day.</p>
      </header>
      <JourneyClient />
    </div>
  );
}
