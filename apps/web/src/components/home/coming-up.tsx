"use client";

import Link from "next/link";
import { CalendarHeart, Leaf } from "lucide-react";
import { SEASONS, seasonFor, upcomingFestivals } from "@tasty365/core";
import { festivalDate } from "@/components/seasonal/seasonal-client";
import { useToday } from "@/components/seasonal/use-today";

/** Home strip: the season and the next festival, linking to the calendar. */
export function ComingUp() {
  const today = useToday();
  if (!today) return <div className="h-20 animate-pulse rounded-2xl bg-accent-soft" />;
  const s = SEASONS[seasonFor(today)];
  const next = upcomingFestivals(today, 60)[0];
  return (
    <Link href="/seasonal" className="grid gap-3 rounded-2xl bg-surface p-4 shadow-sm ring-1 ring-border hover:ring-secondary sm:grid-cols-2">
      <span className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-soft text-fresh"><Leaf size={20} aria-hidden /></span>
        <span>
          <span className="block font-semibold">{s.label} recipes</span>
          <span className="block text-sm text-text-muted">Cook with what&rsquo;s in season</span>
        </span>
      </span>
      <span className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-text"><CalendarHeart size={20} aria-hidden /></span>
        <span>
          <span className="block font-semibold">{next ? `${next.name} — ${festivalDate(next)}` : "Festival calendar"}</span>
          <span className="block text-sm text-text-muted">{next ? next.idea : "Recipes for the next festival"} →</span>
        </span>
      </span>
    </Link>
  );
}
