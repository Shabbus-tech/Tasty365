import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Terms of Use" };

export default function Page() {
  return (
    <ComingSoon title="Terms of Use" phase="Phase 2" description="The terms for using this service.">
      Will include the notice that this app gives general cooking guidance, not medical or dietary treatment.
    </ComingSoon>
  );
}
