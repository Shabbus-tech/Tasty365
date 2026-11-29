import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Discover" };

export default function Page() {
  return (
    <ComingSoon title="Discover" phase="Phase 3" description="Browse and search healthy Indian recipes by diet, cuisine, meal, cooking time and health goal.">
      Search, filters and recipe pages with a full nutrition panel.
    </ComingSoon>
  );
}
