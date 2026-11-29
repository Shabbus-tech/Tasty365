import type { Metadata } from "next";
import { OnboardingGate } from "@/components/account/onboarding-gate";

export const metadata: Metadata = { title: "Your preferences" };

export default function OnboardingPage() {
  return <OnboardingGate />;
}
