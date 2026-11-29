import type { Metadata } from "next";
import { SavedList } from "@/components/recipe/saved-list";

export const metadata: Metadata = { title: "Saved recipes", robots: { index: false } };

export default function SavedPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Saved recipes</h1>
      <SavedList />
    </div>
  );
}
