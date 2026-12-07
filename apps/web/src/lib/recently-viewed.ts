"use client";

import { useEffect, useSyncExternalStore } from "react";
import { parseRecent, pushRecent } from "@tasty365/core";

/**
 * Recently viewed recipes, kept only on this device (no account needed, nothing sent anywhere).
 * Falls back to memory when storage is blocked.
 */
const KEY = "recently-viewed";
const listeners = new Set<() => void>();
let memory: string[] = [];
let cache: { raw: string | null; list: string[] } | null = null;
const EMPTY: string[] = [];

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (cache?.raw !== raw) cache = { raw, list: parseRecent(raw) };
    return cache.list;
  } catch {
    return memory;
  }
}

function write(list: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    memory = list;
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === KEY && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
};

export function useRecentlyViewed(): [string[], () => void] {
  const list = useSyncExternalStore(subscribe, read, () => EMPTY);
  return [list, () => write([])];
}

/** Remembers that this recipe was opened. Renders nothing. */
export function RecordView({ slug }: { slug: string }) {
  useEffect(() => write(pushRecent(read(), slug)), [slug]);
  return null;
}
