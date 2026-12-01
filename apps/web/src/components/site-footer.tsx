import Image from "next/image";
import Link from "next/link";
import { brand } from "@tasty365/core";

const YEAR = process.env.NEXT_PUBLIC_BUILD_YEAR ?? "2026";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/discover", label: "Discover recipes" },
      { href: "/explore", label: "All categories" },
      { href: "/what-can-i-cook", label: "What can I cook?" },
      { href: "/seasonal", label: "Festivals & seasons" },
      { href: "/discover?type=salad", label: "Salads" },
      { href: "/discover?type=soup", label: "Soups" },
      { href: "/planner", label: "Meal planner" },
    ],
  },
  {
    title: brand.name,
    links: [
      { href: "/about", label: "About us" },
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact us" },
      { href: "/premium", label: "Premium" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms & conditions" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-border bg-surface-muted pb-24 md:pb-0">
      <div className="mx-auto grid max-w-[1120px] grid-cols-2 gap-8 px-4 py-10 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-6">
        <div className="col-span-2 space-y-3 md:col-span-1">
          <Image src="/brand/logo.png" alt={`${brand.name} — ${brand.tagline}`} width={1200} height={829} className="h-20 w-auto" />
          <p className="max-w-xs text-sm text-text-muted">{brand.positioning}</p>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title} className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-text-muted">{col.title}</h2>
            <ul className="space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-text hover:text-primary hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-1 px-4 py-4 text-xs text-text-subtle md:flex-row md:items-center md:justify-between md:px-6">
          <p>© {YEAR} {brand.name}. All rights reserved.</p>
          <p>General cooking guidance, not medical advice. Nutrition values are estimates.</p>
        </div>
      </div>
    </footer>
  );
}
