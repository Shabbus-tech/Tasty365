import type { Metadata } from "next";
import { brand } from "@tasty365/core";
import { PremiumPage } from "@/components/premium/premium-page";

export const metadata: Metadata = {
  title: "Premium",
  description: `${brand.name} Premium: whole-week meal plans, unlimited saved recipes and nutrition filters.`,
};

export default function Page() {
  return <PremiumPage />;
}
