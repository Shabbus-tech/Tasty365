"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Search } from "lucide-react";
import { ASK_INGREDIENTS } from "@tasty365/content";
import { searchDestination } from "@tasty365/core";

/** Plain words search Discover; a question ("quick veg dinner under 30 minutes") opens Ask. */
export function HomeSearch() {
  const router = useRouter();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    if (searchDestination(q, ASK_INGREDIENTS) !== "ask") return; // normal form submit to /discover
    e.preventDefault();
    router.push(`/ask?q=${encodeURIComponent(q)}`);
  };
  return (
    <form action="/discover" role="search" onSubmit={submit} className="relative max-w-2xl">
      <label htmlFor="home-search" className="sr-only">Search recipes</label>
      <Search className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-text-subtle" size={20} aria-hidden />
      <input
        id="home-search"
        name="q"
        type="search"
        placeholder="Search or ask: paneer, quick veg dinner under 30 minutes…"
        className="h-14 w-full rounded-full bg-surface-muted pl-13 pr-5 text-base outline-none ring-1 ring-transparent transition focus:bg-surface focus:ring-text"
      />
    </form>
  );
}
