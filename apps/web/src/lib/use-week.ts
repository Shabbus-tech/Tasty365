"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { addDays, localDateKey, weekStart } from "@tasty365/core";

/** The week shown by planner and grocery pages, kept in ?week= (a Monday). */
export function useWeek() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const today = localDateKey(new Date());
  const raw = params.get("week");
  const start = raw && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? weekStart(raw) : weekStart(today);
  const go = (s: string) => router.replace(s === weekStart(today) ? pathname : `${pathname}?week=${s}`, { scroll: false });
  return {
    today,
    start,
    end: addDays(start, 6),
    isCurrent: start === weekStart(today),
    prev: () => go(addDays(start, -7)),
    next: () => go(addDays(start, 7)),
    thisWeek: () => go(weekStart(today)),
    query: start === weekStart(today) ? "" : `?week=${start}`,
  };
}
