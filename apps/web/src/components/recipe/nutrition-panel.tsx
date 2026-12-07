import { MICRO_INFO, MICRO_KEYS, NUTRIENT_KEYS, NUTRIENT_LABELS, percentDV, type Recipe } from "@tasty365/core";

const pct = (v: number | null) => (v === null ? "–" : `${v}%`);

export function NutritionPanel({ recipe }: { recipe: Recipe }) {
  const n = recipe.nutrition;
  return (
    <section aria-labelledby="nutrition" className="reveal-3d rounded-3xl bg-surface-muted p-6">
      <h2 id="nutrition" className="font-section text-2xl text-text">
        Nutrition <span className="mt-1 block font-sans text-xs font-normal tracking-normal text-text-muted">estimated · per serving · serves {n.servings}{n.approximations.length > 0 ? " · approximate" : ""}</span>
      </h2>
      <table className="mt-3 w-full text-sm">
        <thead className="sr-only">
          <tr><th>Nutrient</th><th>Amount</th><th>% Daily Value</th></tr>
        </thead>
        <tbody className="divide-y divide-border">
          {NUTRIENT_KEYS.map((k) => {
            const partial = n.incomplete.includes(k);
            const main = k === "kcal";
            return (
              <tr key={k}>
                <th scope="row" className={`py-2 text-left font-normal ${main ? "font-semibold" : "text-text-muted"}`}>{NUTRIENT_LABELS[k].label}</th>
                <td className={`py-2 text-right tabular-nums ${main ? "font-semibold" : ""}`}>
                  {partial && <span title="Some ingredients have no data for this nutrient, so the real value is likely higher.">≥ </span>}
                  {n.perServing[k]} {NUTRIENT_LABELS[k].unit}
                </td>
                <td className="w-14 py-2 text-right tabular-nums text-text-muted">{pct(percentDV(k, n.perServing[k]))}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <details className="mt-3 rounded-2xl bg-surface p-3">
        <summary className="cursor-pointer text-sm font-semibold text-primary">View all nutrients</summary>
        <table className="mt-2 w-full text-sm">
          <thead>
            <tr className="text-xs text-text-muted">
              <th className="py-1 text-left font-medium">Vitamins, minerals &amp; fats</th>
              <th className="py-1 text-right font-medium">Amount</th>
              <th className="py-1 text-right font-medium">% DV</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {MICRO_KEYS.map((k) => (
              <tr key={k}>
                <th scope="row" className="py-1.5 text-left font-normal text-text-muted">{MICRO_INFO[k].label}</th>
                <td className="py-1.5 text-right tabular-nums">
                  {n.microsIncomplete.includes(k) && <span title="Some ingredients have no data for this nutrient, so the real value is likely higher.">≥ </span>}
                  {n.micros[k]} {MICRO_INFO[k].unit}
                </td>
                <td className="w-14 py-1.5 text-right tabular-nums text-text-muted">{pct(percentDV(k, n.micros[k]))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>

      <p className="mt-3 text-xs leading-relaxed text-text-subtle">
        Estimated from raw ingredient weights using {n.sources.join(", ")} (public domain). Cooking losses and brand differences
        are not included. % Daily Value is based on a 2,000 kcal reference diet (US FDA); your needs may differ. Calculation{" "}
        {n.calculationVersion}.
        {(n.incomplete.length > 0 || n.microsIncomplete.length > 0) && " “≥” means some ingredients had no data for that nutrient, so the real value is likely higher."}
        {n.approximations.length > 0 &&
          ` Approximate: ${n.approximations.join(", ")} has no entry in the database, so values from the closest similar food were used.`}
      </p>
    </section>
  );
}
