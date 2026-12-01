import type { MetadataRoute } from "next";
import { RECIPES } from "@tasty365/content";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/discover`, changeFrequency: "weekly", priority: 0.8 },
    ...["explore", "what-can-i-cook", "seasonal", "about", "faq", "contact", "privacy", "terms"].map((p) => ({ url: `${SITE_URL}/${p}`, changeFrequency: "monthly" as const, priority: 0.3 })),
    ...RECIPES.map((r) => ({ url: `${SITE_URL}/recipes/${r.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
