import type { Metadata } from "next";
import { Suspense } from "react";
import { GroceryClient } from "@/components/planner/grocery-client";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = { title: "Grocery List", robots: { index: false } };

export default function GroceryPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <GroceryClient />
    </Suspense>
  );
}
