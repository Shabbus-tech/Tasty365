import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Page() {
  return (
    <ComingSoon title="Privacy Policy" phase="Phase 2" description="How we collect, use and protect your data.">
      Required before app store submission. Will cover India&rsquo;s DPDP Act 2023, consent for allergy data and account deletion.
    </ComingSoon>
  );
}
