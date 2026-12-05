import { ingredientEmoji } from "@tasty365/content";

/** A small picture tile for an ingredient (or any emoji), like a thumbnail beside its name. */
export function Pic({ emoji, ingredient, size = "md" }: { emoji?: string; ingredient?: string; size?: "sm" | "md" | "lg" }) {
  const box = size === "sm" ? "h-6 w-6 text-sm rounded-md" : size === "lg" ? "h-12 w-12 text-2xl rounded-xl" : "h-9 w-9 text-lg rounded-lg";
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center bg-surface-muted ring-1 ring-border ${box}`}>
      {emoji ?? ingredientEmoji(ingredient ?? "")}
    </span>
  );
}
