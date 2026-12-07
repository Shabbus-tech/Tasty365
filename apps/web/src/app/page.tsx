import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock, Refrigerator, Search, Sparkles } from "lucide-react";
import { RECIPES } from "@tasty365/content";
import { Greeting } from "@/components/greeting";
import { CategoryBubbles } from "@/components/home/category-bubbles";
import { ComingUp } from "@/components/home/coming-up";
import { HomeRows } from "@/components/home/home-rows";
import { TodayPlate } from "@/components/home/today-plate";
import { FoodWorld } from "@/components/scene/food-world";
import { Tilt } from "@/components/tilt";
import { PANEL, RAISED } from "@/components/ui";

const SHORTCUTS = [
  { label: "Under 15 min", icon: Clock, href: "/discover?time=15" },
  { label: "High protein", icon: Sparkles, href: "/discover?tag=high_protein" },
  { label: "What can I cook?", icon: Refrigerator, href: "/what-can-i-cook" },
  { label: "Plan my week", icon: CalendarDays, href: "/planner" },
];

export default function HomePage() {
  return (
    <div className="space-y-14 md:space-y-28">
      <FoodWorld />
      <section className="flex min-h-[calc(100svh-9rem)] flex-col justify-between gap-6 pt-2 md:min-h-[calc(100svh-11rem)] md:pt-10">
        <div className="max-w-xl space-y-6">
        <div className="space-y-2">
          <Greeting />
          <h1 className="max-w-3xl text-[34px] leading-[1.08] text-text md:text-7xl">What shall we cook today?</h1>
          <p className="max-w-xl text-text-muted md:text-lg">{RECIPES.length} healthy recipes from India and around the world, with honest nutrition.</p>
        </div>
        <form action="/discover" role="search" className="relative max-w-2xl">
          <label htmlFor="home-search" className="sr-only">Search recipes</label>
          <Search className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-text-subtle" size={20} aria-hidden />
          <input
            id="home-search"
            name="q"
            type="search"
            placeholder="Search dal, paneer, smoothies, chicken…"
            className="h-14 w-full rounded-full bg-surface-muted pl-13 pr-5 text-base shadow-well outline-none ring-1 ring-transparent transition focus:bg-surface focus:shadow-md focus:ring-text"
          />
        </form>
        </div>
        <div className="space-y-3">
          <p aria-hidden className="hidden text-xs font-semibold uppercase tracking-[0.16em] text-text-muted md:block">Scroll to walk through the day ↓</p>
          <CategoryBubbles />
        </div>
      </section>

      <section aria-labelledby="plate" className={`space-y-5 ${PANEL}`}>
        <div className="flex items-end justify-between gap-4">
          <h2 id="plate" className="font-section text-2xl text-text md:text-[28px]">Today&rsquo;s plate</h2>
          <Link href="/what-can-i-cook" className="text-sm font-semibold text-text hover:underline">Cook with what I have →</Link>
        </div>
        <TodayPlate />
      </section>

      <HomeRows part="top" />

      <section aria-labelledby="planner-feature" className="reveal-3d">
        <Link href="/planner" className="group block">
          <Tilt className="rounded-3xl" max={2.5}>
          <span aria-hidden className="absolute inset-0 overflow-hidden rounded-3xl">
            <Image src="/recipe-photos/vegetable-khichdi.jpg" alt="" fill sizes="(min-width: 1200px) 1136px, 100vw" className="object-cover" />
            <span className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
          </span>
          <span className="tilt-pop relative flex min-h-72 flex-col justify-end gap-3 p-6 text-on-primary md:min-h-96 md:max-w-lg md:p-12">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] opacity-90">Meal planner</span>
            <span id="planner-feature" className="font-display text-3xl leading-tight md:text-5xl">Plan your week in minutes</span>
            <span className="opacity-90">Drag recipes into your week and get a grocery list to share on WhatsApp.</span>
            <span className="mt-2 inline-flex w-fit items-center gap-2 rounded-full bg-surface px-5 py-2.5 text-sm font-semibold text-text shadow-lg">
              Open planner <ArrowRight size={16} aria-hidden />
            </span>
          </span>
          </Tilt>
        </Link>
      </section>

      <HomeRows part="rest" />

      <section aria-labelledby="festive" className={`space-y-5 ${PANEL}`}>
        <h2 id="festive" className="font-section text-2xl text-text md:text-[28px]">Seasons &amp; festivals</h2>
        <ComingUp />
      </section>

      <section aria-labelledby="shortcuts" className={`space-y-5 ${PANEL}`}>
        <h2 id="shortcuts" className="font-section text-2xl text-text md:text-[28px]">Healthy shortcuts</h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {SHORTCUTS.map(({ label, icon: Icon, href }) => (
            <li key={label}>
              <Link href={href} className={`flex h-full items-center gap-3 rounded-2xl bg-surface p-4 ring-1 ring-border hover:bg-surface-muted ${RAISED}`}>
                <Icon size={20} className="shrink-0 text-text" aria-hidden />
                <span className="text-sm font-semibold">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
