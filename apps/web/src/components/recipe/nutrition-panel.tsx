import { NUTRIENT_KEYS, NUTRIENT_LABELS, type Recipe } from "@tasty365/core";

export function NutritionPanel({ recipe }: { recipe: Recipe }) {
  const n = recipe.nutrition;
  return (
    <section aria-labelledby="nutrition" className="rounded-lg bg-surface p-5 ring-1 ring-border">
      <h2 id="nutrition" className="text-lg font-semibold">
        Nutrition <span className="text-sm font-normal text-text-muted">estimated · per serving · serves {n.servings}{n.approximations.length > 0 ? " · approximate" : ""}</span>
      </h2>
      <dl className="mt-3 divide-y divide-border">
        {NUTRIENT_KEYS.map((k) => {
          const partial = n.incomplete.includes(k);
          return (
            <div key={k} className="flex justify-between py-2 text-sm">
              <dt className={k === "kcal" ? "font-semibold" : "text-text-muted"}>{NUTRIENT_LABELS[k].label}</dt>
              <dd className={k === "kcal" ? "font-semibold" : ""}>
                {n.perServing[k]} {NUTRIENT_LABELS[k].unit}
                {partial && (
                  <span title="Some ingredients have no data for this nutrient, so the real value is likely higher." className="text-text-muted">
                    {" "}
                    (partial)
                  </span>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-text-subtle">
        Estimated from raw ingredient weights using {n.sources.join(", ")} (public domain). Cooking losses and brand
        differences are not included. Calculation {n.calculationVersion}.
        {n.incomplete.length > 0 && " “Partial” means some ingredients had no data for that nutrient."}
        {n.approximations.length > 0 &&
          ` Approximate: ${n.approximations.join(", ")} has no entry in the database, so values from the closest similar food were used.`}
      </p>
    </section>
  );
}
