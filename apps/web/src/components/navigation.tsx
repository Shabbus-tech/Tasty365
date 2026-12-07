"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Heart, Home, LogIn, Search, ShoppingBasket, User, type LucideIcon } from "lucide-react";
import { MAIN_SECTIONS, brand, type SectionKey } from "@tasty365/core";
import { useAccount } from "@/lib/use-account";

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
  const links = sections.filter((s) => s.key !== "profile");
  const account = sections.find((s) => s.key === "profile")!;
  const accountActive = isActive(account.matchPath);
  return (
    <header className="sticky top-0 z-40 print:hidden border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-8 px-4 md:h-[72px] md:px-8">
        <Link href="/" className="flex shrink-0 items-center" aria-label={`${brand.name} home`}>
          {/* The brand logo exactly as designed (tagline omitted at this size). */}
          <Image src="/brand/logo-header.png" alt={brand.name} width={206} height={128} priority className="h-10 w-auto md:h-11" />
        </Link>
        <nav aria-label="Main" className="ml-auto hidden md:block">
          <ul className="flex items-center gap-1">
            {links.map((s) => {
              const active = isActive(s.matchPath);
              return (
                <li key={s.key}>
                  <Link
                    href={s.path}
                    aria-current={active ? "page" : undefined}
                    className={`relative px-3 py-2 text-[15px] transition-colors ${
                      active ? "font-medium text-text" : "font-medium text-text-muted hover:text-text"
                    }`}
                  >
                    {s.label}
                    {active && <span aria-hidden className="absolute inset-x-3 -bottom-[17px] h-0.5 rounded-full bg-text" />}
                  </Link>
                </li>
              );
            })}
            <li className="ml-3">
              <Link
                href={account.path}
                aria-current={accountActive ? "page" : undefined}
                className={`inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors ${
                  account.path === "/login"
                    ? "bg-primary text-on-primary hover:bg-primary-pressed"
                    : "bg-secondary-soft text-text hover:bg-border"
                }`}
              >
                {account.label}
              </Link>
            </li>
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
      className="fixed inset-x-0 bottom-0 z-40 print:hidden border-t border-border/70 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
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
                className={`flex flex-col items-center gap-0.5 py-1.5 text-[11px] ${
                  active ? "font-medium text-text" : "font-medium text-text-subtle"
                }`}
              >
                {/* Same total height as before (58px), which sticky bars above the tab bar rely on. */}
                <span className="flex h-7 w-12 items-center justify-center">
                  <Icon size={22} aria-hidden strokeWidth={active ? 2.2 : 1.6} />
                </span>
                {s.key === "planner" ? "Planner" : s.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
