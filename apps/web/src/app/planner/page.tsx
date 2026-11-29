import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Meal Planner" };

export default function Page() {
  return (
    <ComingSoon title="Meal Planner" phase="Phase 4" description="Plan breakfast, lunch, dinner and snacks for the week.">
      Drag recipes into your week, adjust servings for your household, and share the plan with your cook.
    </ComingSoon>
  );
}
