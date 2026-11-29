import type { Metadata } from "next";
import { Suspense } from "react";
import { PlannerClient } from "@/components/planner/planner-client";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = { title: "Meal Planner", robots: { index: false } };

export default function PlannerPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <PlannerClient />
    </Suspense>
  );
}
