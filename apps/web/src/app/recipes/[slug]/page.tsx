import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChefHat, Clock, Flame, Users } from "lucide-react";
import { ALLERGEN_LABELS, ALLERGENS, BUDGET_LABELS, CUISINE_LABELS, DIET_LABELS, EQUIPMENT_NEED_LABELS, HEALTH_TAG_RULES, brand, similarRecipes } from "@tasty365/core";
import { RECIPES, getRecipe, photoCredit, photoFor } from "@tasty365/content";
import { IngredientsScaler } from "@/components/recipe/ingredients-scaler";
import { MethodSteps } from "@/components/recipe/method-steps";
import { ServingsProvider } from "@/components/recipe/servings";
import { BalanceCard } from "@/components/recipe/balance-card";
import { NutritionPanel } from "@/components/recipe/nutrition-panel";
import { PersonalNotice } from "@/components/recipe/personal-notice";
import { RecipeArt } from "@/components/recipe/recipe-art";
import { RecipeActions } from "@/components/recipe/recipe-actions";
import { SaveButton } from "@/components/recipe/save-button";
import { RecipeCard } from "@/components/recipe/recipe-card";
import { SharePrint } from "@/components/recipe/share-print";
import { RecordView } from "@/lib/recently-viewed";
import { VegMark } from "@/components/recipe/veg-mark";
import { SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return RECIPES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/recipes/[slug]">): Promise<Metadata> {
  const r = getRecipe((await params).slug);
  if (!r) return {};
  const photo = photoFor(r.slug);
  return {
    title: r.title,
    description: r.description,
    alternates: { canonical: `/recipes/${r.slug}` },
    openGraph: { title: `${r.title} · ${brand.name}`, description: r.description, type: "article", ...(photo && { images: [{ url: photo.path, alt: r.title }] }) },
  };
}

const iso = (min: number) => `PT${min}M`;

export default async function RecipePage({ params }: PageProps<"/recipes/[slug]">) {
  const recipe = getRecipe((await params).slug);
  if (!recipe) notFound();
  const n = recipe.nutrition.perServing;
  const photo = photoFor(recipe.slug);
  const similar = similarRecipes(recipe, RECIPES);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.description,
    ...(photo && { image: `${SITE_URL}${photo.path}` }),
    recipeCuisine: CUISINE_LABELS[recipe.cuisine],
    recipeCategory: recipe.mealTypes.join(", "),
    prepTime: iso(recipe.prepMinutes),
    cookTime: iso(recipe.cookMinutes),
    totalTime: iso(recipe.totalMinutes),
    recipeYield: `${recipe.servings} servings`,
    suitableForDiet: recipe.diet === "vegan" ? "https://schema.org/VeganDiet" : recipe.diet === "vegetarian" ? "https://schema.org/VegetarianDiet" : undefined,
    recipeIngredient: recipe.ingredients.map((i) => `${i.quantity} ${i.unit} ${i.name}`),
    recipeInstructions: recipe.steps.map((s) => ({ "@type": "HowToStep", text: s.text })),
    nutrition: {
      "@type": "NutritionInformation",
      calories: `${n.kcal} kcal`,
      proteinContent: `${n.protein} g`,
      carbohydrateContent: `${n.carbs} g`,
      fatContent: `${n.fat} g`,
      fiberContent: `${n.fibre} g`,
      sodiumContent: `${n.sodiumMg} mg`,
      saturatedFatContent: `${n.satFat} g`,
    },
  };

  return (
    <article className="space-y-10 pb-16 md:pb-0">
      <RecordView slug={recipe.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <div className="grid gap-8 lg:grid-cols-[1fr_minmax(0,34rem)] lg:items-start lg:gap-12">
      <header className="space-y-5 pt-2">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold uppercase tracking-[0.14em] text-text-subtle">
          <Link href="/discover" className="hover:text-text">Discover</Link> <span aria-hidden>/</span> {CUISINE_LABELS[recipe.cuisine]}
        </nav>
        <div className="flex items-start gap-3">
          <span className="pt-3 md:pt-5"><VegMark diet={recipe.diet} size={18} /></span>
          <div className="space-y-1">
            <h1 className="text-4xl leading-[1.08] text-text md:text-[56px]">{recipe.title}</h1>
            {recipe.hindiTitle && <p className="text-lg text-text-muted">{recipe.hindiTitle}</p>}
          </div>
        </div>
        <p className="max-w-3xl text-lg leading-relaxed text-text-muted">{recipe.description}</p>
        <ul className="flex flex-wrap gap-2 text-sm" aria-label="Tags">
          <li className="rounded-full bg-surface-muted px-3.5 py-1.5">{DIET_LABELS[recipe.diet]}</li>
          {recipe.healthTags.map((t) => (
            <li key={t} className="rounded-full bg-surface-muted px-3.5 py-1.5" title={HEALTH_TAG_RULES[t].rule}>
              {HEALTH_TAG_RULES[t].label}
            </li>
          ))}
        </ul>
        <dl className="grid grid-cols-2 gap-y-4 border-y border-border py-5 text-sm sm:grid-cols-4 sm:divide-x sm:divide-border">
          <Fact icon={<Clock size={16} aria-hidden />} label="Total" value={`${recipe.totalMinutes} min`} />
          <Fact icon={<Users size={16} aria-hidden />} label="Serves" value={String(recipe.servings)} />
          <Fact icon={<Flame size={16} aria-hidden />} label="Per serving" value={`${n.kcal} kcal`} />
          <Fact icon={<ChefHat size={16} aria-hidden />} label="Difficulty" value={recipe.difficulty[0]!.toUpperCase() + recipe.difficulty.slice(1)} />
        </dl>
        <div className="flex flex-col gap-1 text-sm text-text-muted">
          {recipe.soakHours ? <p>Plus {recipe.soakHours} hours soaking.</p> : null}
          <p>Cost: {BUDGET_LABELS[recipe.costBand].label}</p>
          {recipe.equipment.uses.length > 0 && (
            <p>
              Equipment: {recipe.equipment.uses.map((n) => EQUIPMENT_NEED_LABELS[n] + (recipe.equipment.essential.includes(n) ? "" : " (optional)")).join(" · ")}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-3 print:hidden">
          <Link href={`/recipes/${recipe.slug}/cook`} className="inline-flex min-h-12 items-center rounded-full bg-primary px-7 text-sm font-semibold text-on-primary hover:bg-primary-pressed">
            Cook step by step
          </Link>
          <SaveButton slug={recipe.slug} />
          <RecipeActions recipe={recipe} />
        </div>
        <SharePrint title={recipe.title} text={`${recipe.title}: ${recipe.description}`} />
      </header>

      <figure className="order-first space-y-2 lg:order-last print:order-none print:w-1/2">
        <RecipeArt slug={recipe.slug} emoji={recipe.emoji} title={recipe.title} priority sizes="(min-width: 1024px) 544px, 100vw" className="-mx-4 aspect-[4/3] sm:mx-0 sm:rounded-3xl" />
        {photo && (
          <figcaption className="text-xs text-text-subtle">
            {photoCredit(photo)} ·{" "}
            {photo.sourceUrl && (
              <>
                <a href={photo.sourceUrl} className="underline" rel="noopener" target="_blank">source</a> ·{" "}
                <a href={photo.licenseUrl || photo.sourceUrl} className="underline" rel="noopener license" target="_blank">licence</a> ·{" "}
              </>
            )}
            Illustrative; your dish may look different.
          </figcaption>
        )}
      </figure>
      </div>

      {!recipe.review.kitchenTested && (
        <p role="note" className="rounded-2xl bg-surface-muted px-5 py-4 text-sm text-text-muted">
          <strong className="text-text">Draft recipe:</strong> not yet kitchen-tested by the {brand.name} team. Quantities and
          timings may change.
        </p>
      )}
      <PersonalNotice recipe={recipe} />

      <div className="grid gap-12 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-12">
          <ServingsProvider recipe={recipe}>
            <IngredientsScaler recipe={recipe} />
            <MethodSteps recipe={recipe} />
          </ServingsProvider>

          {(recipe.tips.length > 0 || recipe.substitutions.length > 0) && (
            <section aria-labelledby="tips" className="space-y-3">
              <h2 id="tips" className="font-section text-3xl text-text">Tips & swaps</h2>
              <ul className="space-y-3 rounded-3xl bg-surface-muted p-6 marker:text-text-subtle [&>li]:ml-5 [&>li]:list-disc">
                {recipe.tips.map((t) => <li key={t}>{t}</li>)}
                {recipe.substitutions.map((s) => (
                  <li key={s.ingredient + s.with}>
                    Swap {recipe.ingredients.find((i) => i.ingredient === s.ingredient)?.name ?? s.ingredient} for <strong>{s.with}</strong>
                    {s.note && <span className="text-text-muted">. {s.note}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <BalanceCard recipe={recipe} />
          <NutritionPanel recipe={recipe} />
          <section aria-labelledby="allergens" className="rounded-3xl bg-surface-muted p-6">
            <h2 id="allergens" className="text-lg font-bold">Allergens</h2>
            <p className="mt-2 text-sm">
              {recipe.allergens.length ? `Contains: ${recipe.allergens.map((a) => ALLERGEN_LABELS[a]).join(", ")}.` : `None of the ${ALLERGENS.length} common allergens we track.`}
            </p>
            <p className="mt-2 text-xs text-text-subtle">
              {recipe.allergensReviewed ? "Reviewed by our team." : "Worked out automatically from the ingredients; not yet reviewed by our team."} Always check
              packaged ingredient labels.
            </p>
          </section>
        </aside>
      </div>
      {similar.length > 0 && (
        <section aria-labelledby="similar" className="space-y-5 print:hidden">
          <h2 id="similar" className="font-section text-3xl text-text">You might also like</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
            {similar.map((r) => <li key={r.slug}><RecipeCard recipe={r} /></li>)}
          </ul>
        </section>
      )}
      {/* Phones: keep the main actions in reach while scrolling, just above the tab bar. */}
      <div className="fixed inset-x-0 bottom-[calc(3.625rem+env(safe-area-inset-bottom))] z-30 flex print:hidden items-center gap-3 border-t border-border bg-background/95 px-4 py-2 backdrop-blur md:hidden">
        <SaveButton slug={recipe.slug} title={recipe.title} compact />
        <Link href={`/recipes/${recipe.slug}/cook`} className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-primary text-sm font-semibold text-on-primary">
          Cook step by step
        </Link>
      </div>
    </article>
  );
}

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="sm:px-5 sm:first:pl-0">
      <dt className="flex items-center gap-1.5 text-xs text-text-subtle">{icon} {label}</dt>
      <dd className="mt-1 text-base font-semibold">{value}</dd>
    </div>
  );
}
