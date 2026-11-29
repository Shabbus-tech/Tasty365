import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Saved Recipes" };

export default function Page() {
  return (
    <ComingSoon title="Saved Recipes" phase="Phase 3" description="Your favourite recipes in one place.">
      Save any recipe with one tap and find it again here.
    </ComingSoon>
  );
}
