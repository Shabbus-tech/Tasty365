"use client";

import { useSyncExternalStore } from "react";
import { localDateKey } from "@tasty365/core";

const noSubscribe = () => () => {};

/** Today's India date on the client; null while the page is prerendered (dates can't be computed then). */
export function useToday(): string | null {
  return useSyncExternalStore(noSubscribe, () => localDateKey(new Date()), () => null);
}
