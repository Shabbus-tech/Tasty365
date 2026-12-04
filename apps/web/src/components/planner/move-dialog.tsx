"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { MEAL_TYPE_LABELS, MEAL_TYPES, formatDay, type MealType, type PlanEntry } from "@tasty365/core";
import { Button } from "@/components/ui";

/** Dialog to move a planned meal to another day or meal of the week. */
export function MoveDialog({
  entry,
  title,
  dates,
  canPlan,
  onMove,
  onClose,
}: {
  entry: PlanEntry;
  title: string;
  dates: string[];
  canPlan: (date: string) => boolean;
  onMove: (to: { date: string; mealType: MealType }) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [date, setDate] = useState(entry.date);
  const [meal, setMeal] = useState<MealType>(entry.mealType);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const unchanged = date === entry.date && meal === entry.mealType;
  const field = "mt-1 block w-full rounded-xl border border-border bg-surface px-3 py-2.5";

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="move-title" className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-xl bg-surface p-0 text-text shadow-xl backdrop:bg-black/40">
      <form
        method="dialog"
        onSubmit={(e) => {
          e.preventDefault();
          onMove({ date, mealType: meal });
          ref.current?.close();
        }}
      >
        <div className="flex items-center justify-between border-b border-border p-4">
          <h2 id="move-title" className="font-semibold">Move {title}</h2>
          <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className="rounded-xl p-1 hover:bg-surface-muted">
            <X size={20} aria-hidden />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 p-4">
          <label className="text-sm font-medium">
            Day
            <select value={date} onChange={(e) => setDate(e.target.value)} className={field}>
              {dates.map((d) => (
                <option key={d} value={d} disabled={!canPlan(d)}>{formatDay(d)}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            Meal
            <select value={meal} onChange={(e) => setMeal(e.target.value as MealType)} className={field}>
              {MEAL_TYPES.map((m) => (
                <option key={m} value={m}>{MEAL_TYPE_LABELS[m]}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex justify-end gap-2 border-t border-border p-4">
          <Button type="button" variant="secondary" onClick={() => ref.current?.close()}>Cancel</Button>
          <Button type="submit" disabled={unchanged}>Move</Button>
        </div>
      </form>
    </dialog>
  );
}
