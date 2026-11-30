"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Heart, Home, LogIn, Search, ShoppingBasket, User, type LucideIcon } from "lucide-react";
import { MAIN_SECTIONS, brand, type SectionKey } from "@tasty365/core";
import { useAccount } from "@/lib/use-account";
import { Wordmark } from "./wordmark";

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

/**
 * Signed-out visitors see "Sign in" where signed-in users see "Profile". While the
 * session is still loading we keep "Profile" so signed-in users don't see a flicker.
 */
function useSections() {
  const { state } = useAccount();
  const signedOut = state.status === "signed_out";
  return MAIN_SECTIONS.map((s) =>
    s.key === "profile" && signedOut
      ? { ...s, label: "Sign in", path: "/login", icon: LogIn as LucideIcon, matchPath: "/login" }
      : { ...s, icon: ICONS[s.key], matchPath: s.path },
  );
}

function useIsActive() {
  const pathname = usePathname();
  return (path: string) => (path === "/" ? pathname === "/" : pathname.startsWith(path));
}

export function SiteHeader() {
  const isActive = useIsActive();
  const sections = useSections();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center gap-6 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2 text-2xl" aria-label={`${brand.name} home`}>
          <Image src="/brand/mark.png" alt="" width={40} height={40} priority className="h-10 w-10" />
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="ml-auto hidden md:block">
          <ul className="flex items-center gap-1">
            {sections.map((s) => {
              const Icon = s.icon;
              const active = isActive(s.matchPath);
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
  const tabs = useSections().filter((s) => MOBILE_TABS.includes(s.key));
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {tabs.map((s) => {
          const Icon = s.icon;
          const active = isActive(s.matchPath);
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
