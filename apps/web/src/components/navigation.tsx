"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Heart, Home, Search, ShoppingBasket, User, type LucideIcon } from "lucide-react";
import { MAIN_SECTIONS, brand, type SectionKey } from "@tasty365/core";

const ICONS: Record<SectionKey, LucideIcon> = {
  home: Home,
  discover: Search,
  planner: CalendarDays,
  grocery: ShoppingBasket,
  saved: Heart,
  profile: User,
};

/** Mobile web shows five tabs; Saved lives under Profile there, matching the native apps. */
const MOBILE_TABS: SectionKey[] = ["home", "discover", "planner", "grocery", "profile"];

function useIsActive() {
  const pathname = usePathname();
  return (path: string) => (path === "/" ? pathname === "/" : pathname.startsWith(path));
}

export function SiteHeader() {
  const isActive = useIsActive();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center gap-6 px-4 md:px-6">
        <Link href="/" className="text-xl font-bold tracking-tight text-primary">
          {brand.name}
        </Link>
        <nav aria-label="Main" className="ml-auto hidden md:block">
          <ul className="flex items-center gap-1">
            {MAIN_SECTIONS.map((s) => {
              const Icon = ICONS[s.key];
              const active = isActive(s.path);
              return (
                <li key={s.key}>
                  <Link
                    href={s.path}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      active ? "bg-secondary-soft text-primary" : "text-text-muted hover:bg-surface-muted hover:text-text"
                    }`}
                  >
                    <Icon size={18} aria-hidden />
                    {s.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export function MobileTabBar() {
  const isActive = useIsActive();
  const tabs = MAIN_SECTIONS.filter((s) => MOBILE_TABS.includes(s.key));
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {tabs.map((s) => {
          const Icon = ICONS[s.key];
          const active = isActive(s.path);
          return (
            <li key={s.key}>
              <Link
                href={s.path}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1 py-2 text-xs font-medium ${
                  active ? "text-primary" : "text-text-muted"
                }`}
              >
                <Icon size={22} aria-hidden strokeWidth={active ? 2.4 : 1.8} />
                {s.key === "planner" ? "Planner" : s.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
