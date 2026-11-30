import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Calculator, HeartHandshake, Leaf, ShieldCheck } from "lucide-react";
import { brand } from "@tasty365/core";
import { RECIPES } from "@tasty365/content";

export const metadata: Metadata = { title: "About us", description: `Why we built ${brand.name} and how it works.` };

const VALUES = [
  { icon: Calculator, title: "Honest nutrition", text: "Nutrition is calculated from ingredient weights using public food-composition data — never guessed or generated." },
  { icon: ShieldCheck, title: "Safety first", text: "Your diet and allergies filter everything we show you. We never claim a recipe is guaranteed allergy-safe." },
  { icon: Leaf, title: "Everyday healthy", text: "Home cooking from India and around the world, with simple steps, sensible portions and less fuss." },
  { icon: HeartHandshake, title: "Made for families", text: "Plan the week, share the grocery list on WhatsApp, and scale recipes to your household." },
];

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-10">
      <header className="space-y-4 text-center">
        <Image src="/brand/logo.png" alt={`${brand.name} — ${brand.tagline}`} width={1200} height={829} className="mx-auto h-32 w-auto" priority />
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">About {brand.name}</h1>
        <p className="mx-auto max-w-prose text-lg text-text-muted">{brand.positioning}</p>
      </header>

      <section className="space-y-3 leading-relaxed">
        <h2 className="text-xl font-semibold">Why we built it</h2>
        <p>
          Deciding what to cook every day is hard, and eating well shouldn&rsquo;t need a nutritionist. {brand.name} helps you pick
          healthy meals that fit how you eat — your diet, allergies, favourite cuisines, time and budget — then plan the week and
          shop for it.
        </p>
        <p>
          Today we have {RECIPES.length} recipes, from dal and sabzi to salads, soups and dishes from around the world. Every
          recipe shows calories, protein, carbs, fat, fibre and sodium per serving.
        </p>
      </section>

      <section aria-labelledby="values" className="space-y-4">
        <h2 id="values" className="text-xl font-semibold">What we stand for</h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {VALUES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="space-y-2 rounded-2xl bg-surface p-5 ring-1 ring-border">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent-text">
                <Icon size={20} aria-hidden />
              </span>
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm text-text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3 rounded-2xl bg-secondary-soft p-6">
        <h2 className="text-lg font-semibold text-primary">Still growing</h2>
        <p className="text-sm">
          {brand.name} is in its testing stage. Our recipes are still being kitchen-tested and their allergen information
          reviewed, and everything is free while we test. We&rsquo;d love your feedback —{" "}
          <Link href="/contact" className="font-semibold text-primary underline">get in touch</Link> or read the{" "}
          <Link href="/faq" className="font-semibold text-primary underline">FAQ</Link>.
        </p>
      </section>
    </article>
  );
}
