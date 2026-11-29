import { useState } from 'react';
import { addDays, localDateKey, weekStart } from '@tasty365/core';

/** Week (Monday start, India time) shown on the planner and grocery tabs. */
export function useWeek() {
  const today = localDateKey(new Date());
  const [start, setStart] = useState(() => weekStart(today));
  return {
    today,
    start,
    end: addDays(start, 6),
    isCurrent: start === weekStart(today),
    prev: () => setStart((s) => addDays(s, -7)),
    next: () => setStart((s) => addDays(s, 7)),
    thisWeek: () => setStart(weekStart(today)),
  };
}
