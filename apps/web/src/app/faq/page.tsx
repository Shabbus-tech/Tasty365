import type { Metadata } from "next";
import Link from "next/link";
import { brand, FREE_LIMITS } from "@tasty365/core";

export const metadata: Metadata = { title: "FAQ", description: `Answers to common questions about ${brand.name}.` };

const FAQS: { q: string; a: React.ReactNode }[] = [
  { q: `Is ${brand.name} free?`, a: <>Yes. While the app is in testing, everything — including Premium features — is free for everyone. Later, the free plan will stay free (up to {FREE_LIMITS.savedRecipes} saved recipes and planning {FREE_LIMITS.planDaysAhead} days ahead), and Premium will add unlimited saves, whole-week planning and nutrition filters. See <Link href="/premium" className="underline">Premium</Link>.</> },
  { q: "How is the nutrition calculated?", a: "From the weight of each raw ingredient and public food-composition data (USDA FoodData Central). Values are estimates per serving: cooking, brands and portion sizes can change them. Where an ingredient has no exact match (for example paneer), we use the closest food and label the result as approximate." },
  { q: "Can I trust the allergy filtering?", a: "We hide recipes containing the allergens you select and recipes whose allergen information hasn’t been reviewed yet. Even so, please always check ingredient labels and how food is prepared — recipes and ingredients vary, and we can never guarantee a recipe is allergy-safe." },
  { q: "How do you handle my allergies?", a: "We work out each recipe’s allergens from its ingredients and hide recipes that contain yours. Most recipes haven’t yet been checked by our team, so they carry a warning — always read the ingredients and packaged labels yourself. Recipes our team has checked say “Reviewed by our team”." },
  { q: "Do you have Jain, vegan and non-veg recipes?", a: <>Yes. Use the Veg, Vegan, Non-veg and Jain filters on <Link href="/discover" className="underline">Discover</Link>. Under Non-veg you can choose egg, chicken, mutton, fish or prawn. Diet and Jain suitability are worked out from each recipe’s ingredients.</> },
  { q: "How are my daily picks chosen?", a: "From your preferences — allergies and diet first, then dislikes, goals, favourite cuisines, kitchen equipment, cooking skill, time and budget — plus what you’ve saved and cooked. Each pick shows why it was chosen, and you can ask for something else." },
  { q: "Are the recipes tested?", a: "Recipes marked “Draft” haven’t been kitchen-tested by our team yet. Quantities and timings may change as we test them." },
  { q: "Are the photos of your exact recipes?", a: "Not always. Many photos are freely licensed images of the same dish and are marked as illustrative, with credit to the photographer. We’re replacing them with our own photos over time." },
  { q: "Is this medical or diet advice?", a: `No. ${brand.name} offers general cooking and nutrition guidance. For medical conditions, pregnancy or specific diets, please talk to a doctor or registered dietitian.` },
  { q: "How do I change my preferences or delete my account?", a: <>Go to <Link href="/profile" className="underline">Profile</Link> to edit your preferences at any time. You can also permanently delete your account and all your data there.</> },
];

export default function FaqPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Frequently asked questions</h1>
        <p className="text-text-muted">
          Can&rsquo;t find what you&rsquo;re looking for? <Link href="/contact" className="font-semibold text-primary underline">Contact us</Link>.
        </p>
      </header>
      <div className="divide-y divide-border overflow-hidden rounded-2xl bg-surface ring-1 ring-border">
        {FAQS.map(({ q, a }) => (
          <details key={q} className="group p-5 open:bg-surface-muted">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {q}
              <span aria-hidden className="text-xl text-primary transition-transform group-open:rotate-45">+</span>
            </summary>
            <div className="mt-3 leading-relaxed text-text-muted">{a}</div>
          </details>
        ))}
      </div>
    </article>
  );
}
