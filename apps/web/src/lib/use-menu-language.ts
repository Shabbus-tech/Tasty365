"use client";

import { useSyncExternalStore } from "react";
import { isMenuLanguage, type MenuLanguageCode } from "@tasty365/core";

const KEY = "menu-language";
const listeners = new Set<() => void>();
/** Used when storage is blocked: the choice then lasts until the page reloads. */
let fallback: MenuLanguageCode = "en";

function read(): MenuLanguageCode {
  try {
    const v = localStorage.getItem(KEY);
    return isMenuLanguage(v) ? v : "en";
  } catch {
    return fallback;
  }
}

/** The cook's menu language, remembered on this device. */
export function useMenuLanguage(): [MenuLanguageCode, (l: MenuLanguageCode) => void] {
  const lang = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => "en" as const,
  );
  const set = (l: MenuLanguageCode) => {
    try {
      localStorage.setItem(KEY, l);
    } catch {
      fallback = l;
    }
    listeners.forEach((cb) => cb());
  };
  return [lang, set];
}
