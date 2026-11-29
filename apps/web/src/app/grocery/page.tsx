import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Grocery List" };

export default function Page() {
  return (
    <ComingSoon title="Grocery List" phase="Phase 4" description="Your shopping list, built automatically from your meal plan.">
      Combined quantities across recipes, grouped by aisle, with tick-off as you shop.
    </ComingSoon>
  );
}
