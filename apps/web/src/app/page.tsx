import Link from "next/link";
import { Clock, Leaf, Salad, Sparkles, Wheat } from "lucide-react";
import { brand, MEAL_TYPES } from "@tasty365/core";

const MEAL_LABEL: Record<(typeof MEAL_TYPES)[number], string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snacks",
};

const QUICK_CATEGORIES = [
  { label: "Under 15 minutes", icon: Clock },
  { label: "High protein", icon: Sparkles },
  { label: "High fibre", icon: Wheat },
  { label: "More vegetables", icon: Salad },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <p className="text-sm font-medium text-accent-text">Namaste 👋</p>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">What shall we cook today?</h1>
        <p className="max-w-prose text-text-muted">{brand.positioning}</p>
      </section>

      <section aria-labelledby="today" className="space-y-4">
        <h2 id="today" className="text-xl font-semibold">
          Today&rsquo;s picks
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <PickCard mark="veg" label="Vegetarian pick of the day" />
          <PickCard mark="non_veg" label="Non-vegetarian pick of the day" />
        </div>
        <p className="text-sm text-text-subtle">
          Daily picks start once the recipe library goes live (Phase 3) and become personalised in Phase 5.
        </p>
      </section>

      <section aria-labelledby="meals" className="space-y-4">
        <h2 id="meals" className="text-xl font-semibold">
          Browse by meal
        </h2>
        <ul className="flex flex-wrap gap-2">
          {MEAL_TYPES.map((m) => (
            <li key={m}>
              <Link
                href="/discover"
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
          {QUICK_CATEGORIES.map(({ label, icon: Icon }) => (
            <li key={label}>
              <Link
                href="/discover"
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
            <h2 className="text-lg font-semibold">Plan your week in minutes</h2>
            <p className="text-sm opacity-90">
              Weekly meal plans with an automatic grocery list, shareable with your cook on WhatsApp. Coming in Phase 4.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function PickCard({ mark, label }: { mark: "veg" | "non_veg"; label: string }) {
  const color = mark === "veg" ? "border-veg" : "border-non-veg";
  const dot = mark === "veg" ? "bg-veg" : "bg-non-veg";
  return (
    <article className="overflow-hidden rounded-lg bg-surface shadow-sm ring-1 ring-border">
      <div className="aspect-[16/9] bg-surface-muted" aria-hidden />
      <div className="flex items-center gap-3 p-4">
        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] border-2 ${color}`}
          role="img"
          aria-label={mark === "veg" ? "Vegetarian" : "Non-vegetarian"}
        >
          <span className={`h-2 w-2 rounded-full ${dot}`} />
        </span>
        <span className="font-medium">{label}</span>
      </div>
    </article>
  );
}
