import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RECIPES, getRecipe } from "@tasty365/content";
import { CookMode } from "@/components/recipe/cook-mode";

export function generateStaticParams() {
  return RECIPES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/recipes/[slug]/cook">): Promise<Metadata> {
  const r = getRecipe((await params).slug);
  return r ? { title: `Cooking: ${r.title}`, robots: { index: false } } : {};
}

export default async function CookPage({ params }: PageProps<"/recipes/[slug]/cook">) {
  const { slug } = await params;
  if (!getRecipe(slug)) notFound();
  return <CookMode slug={slug} />;
}
