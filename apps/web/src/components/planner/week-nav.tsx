"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatWeek } from "@tasty365/core";
import type { useWeek } from "@/lib/use-week";

export function WeekNav({ week }: { week: ReturnType<typeof useWeek> }) {
  return (
    <div className="flex items-center gap-1" role="group" aria-label="Week">
      <button onClick={week.prev} aria-label="Previous week" className="rounded-md p-2 hover:bg-surface-muted">
        <ChevronLeft size={20} aria-hidden />
      </button>
      <span className="min-w-40 text-center font-semibold" aria-live="polite">
        {formatWeek(week.start)}
      </span>
      <button onClick={week.next} aria-label="Next week" className="rounded-md p-2 hover:bg-surface-muted">
        <ChevronRight size={20} aria-hidden />
      </button>
      {!week.isCurrent && (
        <button onClick={week.thisWeek} className="ml-1 rounded-md px-2 py-1 text-sm font-semibold text-primary hover:bg-surface-muted">
          This week
        </button>
      )}
    </div>
  );
}
