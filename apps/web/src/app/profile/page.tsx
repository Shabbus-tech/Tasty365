import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Profile" };

export default function Page() {
  return (
    <div className="space-y-8">
      <ComingSoon
        title="Profile"
        phase="Phase 2"
        description="Your dietary preferences, allergies, account and subscription."
      >
        Sign in, onboarding preferences, allergy management and account deletion.
      </ComingSoon>
      <nav aria-label="Profile" className="divide-y divide-border rounded-lg bg-surface ring-1 ring-border">
        <Link href="/saved" className="flex items-center gap-3 p-4 font-medium hover:bg-surface-muted">
          <Heart size={20} className="text-primary" aria-hidden /> Saved recipes
        </Link>
        <Link href="/privacy" className="block p-4 text-sm text-text-muted hover:bg-surface-muted">
          Privacy policy
        </Link>
        <Link href="/terms" className="block p-4 text-sm text-text-muted hover:bg-surface-muted">
          Terms of use
        </Link>
      </nav>
    </div>
  );
}
