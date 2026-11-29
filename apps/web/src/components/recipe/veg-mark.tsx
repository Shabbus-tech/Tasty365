import { isVegDiet, type RecipeDiet } from "@tasty365/core";

/** The familiar Indian veg (green) / non-veg (red) square mark. */
export function VegMark({ diet, size = 18 }: { diet: RecipeDiet; size?: number }) {
  const veg = isVegDiet(diet);
  return (
    <span
      role="img"
      aria-label={veg ? "Vegetarian" : "Non-vegetarian"}
      className={`inline-flex shrink-0 items-center justify-center rounded-[3px] border-2 ${veg ? "border-veg" : "border-non-veg"}`}
      style={{ width: size, height: size }}
    >
      <span className={`rounded-full ${veg ? "bg-veg" : "bg-non-veg"}`} style={{ width: size * 0.45, height: size * 0.45 }} />
    </span>
  );
}
