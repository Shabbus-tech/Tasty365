import type { Metadata } from "next";
import { Suspense } from "react";
import { DiscoverClient } from "@/components/recipe/discover-client";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = {
  title: "Discover healthy Indian recipes",
  description: "Search and filter healthy Indian recipes by diet, meal, cooking time, cuisine and nutrition.",
};

export default function DiscoverPage() {
  return (
    <Suspense fallback={<Spinner label="Loading recipes" />}>
      <DiscoverClient />
    </Suspense>
  );
}
