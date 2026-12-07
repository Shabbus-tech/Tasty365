import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { parseRecent, pushRecent } from '@tasty365/core';

/** Recently viewed recipes, kept only on this phone. */
const KEY = 'recently-viewed';
const listeners = new Set<(list: string[]) => void>();

async function read(): Promise<string[]> {
  try {
    return parseRecent(await AsyncStorage.getItem(KEY));
  } catch {
    return [];
  }
}

async function write(list: string[]) {
  listeners.forEach((l) => l(list));
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Storage unavailable: the list just isn't remembered.
  }
}

export async function recordView(slug: string) {
  await write(pushRecent(await read(), slug));
}

export function useRecentlyViewed(): [string[], () => void] {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    read().then((l) => live && setList(l));
    listeners.add(setList);
    return () => {
      live = false;
      listeners.delete(setList);
    };
  }, []);
  const clear = useCallback(() => void write([]), []);
  return [list, clear];
}
