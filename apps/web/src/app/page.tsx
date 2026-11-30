import Link from "next/link";
import { Clock, Leaf, Salad, Sparkles, Wheat } from "lucide-react";
import { brand, MEAL_TYPES } from "@tasty365/core";
import { Greeting } from "@/components/greeting";
import { TodayPicks } from "@/components/recipe/today-picks";

const MEAL_LABEL: Record<(typeof MEAL_TYPES)[number], string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snacks",
};

const QUICK_CATEGORIES = [
  { label: "Under 15 minutes", icon: Clock, href: "/discover?time=15" },
  { label: "High protein", icon: Sparkles, href: "/discover?tag=high_protein" },
  { label: "High fibre", icon: Wheat, href: "/discover?tag=high_fibre" },
  { label: "Lighter meals", icon: Salad, href: "/discover?tag=lighter_portion" },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <Greeting />
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">What shall we cook today?</h1>
        <span aria-hidden className="block h-1 w-16 rounded-full bg-accent" />
        <p className="max-w-prose text-text-muted">{brand.positioning}</p>
      </section>

      <section aria-labelledby="today" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 id="today" className="text-xl font-semibold">
            Today&rsquo;s picks
          </h2>
          <Link href="/discover" className="text-sm font-semibold text-primary">
            See all recipes
          </Link>
        </div>
        <TodayPicks />
      </section>

      <section aria-labelledby="meals" className="space-y-4">
        <h2 id="meals" className="text-xl font-semibold">
          Browse by meal
        </h2>
        <ul className="flex flex-wrap gap-2">
          <li>
            <Link
              href="/discover?type=salad"
              className="inline-block rounded-full border border-accent bg-accent-soft px-4 py-2 text-sm font-semibold text-accent-text hover:border-accent-text"
            >
              🥗 Diet &amp; healthy salads
            </Link>
          </li>
          {MEAL_TYPES.map((m) => (
            <li key={m}>
              <Link
                href={`/discover?meal=${m}`}
                className="inline-block rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium hover:border-secondary"
              >
                {MEAL_LABEL[m]}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="quick" className="space-y-4">
        <h2 id="quick" className="text-xl font-semibold">
          Healthy shortcuts
        </h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {QUICK_CATEGORIES.map(({ label, icon: Icon, href }) => (
            <li key={label}>
              <Link
                href={href}
                className="flex h-full flex-col gap-3 rounded-lg bg-surface p-4 shadow-sm ring-1 ring-border hover:ring-secondary"
              >
                <Icon className="text-primary" size={22} aria-hidden />
                <span className="text-sm font-medium">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl bg-primary p-6 text-on-primary">
        <div className="flex items-start gap-3">
          <Leaf aria-hidden className="mt-1 shrink-0 text-on-primary" />
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">
              <Link href="/planner" className="hover:underline">Plan your week in minutes →</Link>
            </h2>
            <p className="text-sm opacity-90">
              Weekly meal plans with an automatic grocery list, shareable with your cook on WhatsApp.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
