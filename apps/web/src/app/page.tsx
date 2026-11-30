import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Clock, Leaf, Search, Sparkles, Wheat } from "lucide-react";
import { brand } from "@tasty365/core";
import { RECIPES } from "@tasty365/content";
import { Greeting } from "@/components/greeting";
import { BannerCarousel, type Banner } from "@/components/home/banner-carousel";
import { CategoryBubbles } from "@/components/home/category-bubbles";
import { Recommended } from "@/components/home/recommended";

const count = (pred: (r: (typeof RECIPES)[number]) => boolean) => RECIPES.filter(pred).length;

const HERO: Banner[] = [
  { title: "Healthy food, made at home", text: `${RECIPES.length} recipes with honest, calculated nutrition.`, href: "/discover", image: "/recipe-photos/mediterranean-chickpea-salad.jpg", cta: "Explore recipes" },
  { title: "Soups for every diet", text: `${count((r) => r.dishType === "soup")} soups — vegan, veg and non-veg.`, href: "/discover?type=soup", image: "/recipe-photos/tomato-basil-soup.jpg", cta: "See soups" },
  { title: "Diet & healthy salads", text: `${count((r) => r.dishType === "salad")} fresh salads from India and the world.`, href: "/discover?type=salad", image: "/recipe-photos/greek-salad.jpg", cta: "See salads" },
];

const SPOTLIGHT: Banner[] = [
  { title: "Plan your week in minutes", text: "Meal plans with an automatic grocery list to share on WhatsApp.", href: "/planner", image: "/recipe-photos/vegetable-khichdi.jpg", cta: "Open planner" },
  { title: "High-protein dinners", text: "Tikka, dal, paneer and more — all with protein per serving.", href: "/discover?tag=high_protein&meal=dinner", image: "/recipe-photos/chicken-tikka.jpg", cta: "Get inspired" },
];

const SHORTCUTS = [
  { label: "Under 15 min", icon: Clock, href: "/discover?time=15" },
  { label: "High protein", icon: Sparkles, href: "/discover?tag=high_protein" },
  { label: "High fibre", icon: Wheat, href: "/discover?tag=high_fibre" },
  { label: "Plan my week", icon: CalendarDays, href: "/planner" },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      {/* Hero: greeting + search, then banners and categories on a curved royal-blue band. */}
      <section className="-mx-4 -mt-6 md:mx-0 md:mt-0">
        <div className="space-y-4 px-4 pt-6 md:px-0 md:pt-0">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <Greeting />
              <h1 className="text-2xl font-bold tracking-tight md:text-4xl">What shall we cook today?</h1>
            </div>
            <Image src="/brand/logo.png" alt={`${brand.name} — ${brand.tagline}`} width={1200} height={829} className="hidden h-24 w-auto md:block" priority />
          </div>
          <form action="/discover" role="search" className="relative">
            <label htmlFor="home-search" className="sr-only">Search recipes</label>
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-subtle" size={18} aria-hidden />
            <input
              id="home-search"
              name="q"
              type="search"
              placeholder="Search dal, paneer, soup, chicken…"
              className="w-full rounded-full border border-border bg-surface py-3 pl-11 pr-4 shadow-sm outline-none focus:border-primary"
            />
          </form>
        </div>

        <div className="relative mt-4">
          {/* The curved band sits behind the lower half of the banner and the category circles. */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 top-16 rounded-t-[50%_2.5rem] rounded-b-[50%_2.5rem] bg-primary md:top-24 md:rounded-2xl" />
          <div className="relative space-y-5 px-4 pb-8 md:px-6">
            <BannerCarousel banners={HERO} label="Featured collections" onDark />
            <CategoryBubbles />
          </div>
        </div>
      </section>

      <section aria-labelledby="recommended" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 id="recommended" className="text-xl font-bold">Recommended for you</h2>
          <Link href="/discover" className="text-sm font-semibold text-primary">See all</Link>
        </div>
        <Recommended />
      </section>

      <section aria-labelledby="shortcuts" className="space-y-4">
        <h2 id="shortcuts" className="text-xl font-bold">Healthy shortcuts</h2>
        <ul className="grid grid-cols-4 gap-2 md:gap-4">
          {SHORTCUTS.map(({ label, icon: Icon, href }) => (
            <li key={label}>
              <Link href={href} className="flex h-full flex-col items-center gap-2 rounded-2xl bg-surface p-3 text-center shadow-sm ring-1 ring-border hover:ring-secondary md:p-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent-text">
                  <Icon size={20} aria-hidden />
                </span>
                <span className="text-xs font-semibold md:text-sm">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="spotlight" className="space-y-4">
        <h2 id="spotlight" className="flex items-center gap-2 text-xl font-bold">
          <Leaf size={20} className="text-fresh" aria-hidden /> In the spotlight
        </h2>
        <BannerCarousel banners={SPOTLIGHT} label="In the spotlight" />
      </section>
    </div>
  );
}
