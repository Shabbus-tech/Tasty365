import type { Metadata } from "next";
import { Suspense } from "react";
import { OnboardingGate } from "@/components/account/onboarding-gate";
import { Spinner } from "@/components/ui";

export const metadata: Metadata = { title: "Your preferences" };

export default function OnboardingPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <OnboardingGate />
    </Suspense>
  );
}
