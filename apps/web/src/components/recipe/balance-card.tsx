import { balanceScore, type Recipe } from "@tasty365/core";

const BAND_STYLE = {
  well: { pill: "bg-fresh/10 text-fresh", seg: "bg-fresh" },
  moderate: { pill: "bg-accent-soft text-accent-text", seg: "bg-accent" },
  less: { pill: "bg-danger-soft text-danger", seg: "bg-danger" },
} as const;

function Bars({ title, items, tone }: { title: string; items: ReturnType<typeof balanceScore>["positives"]; tone: "good" | "limit" }) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="space-y-2">
        {items.map((i) => (
          <li key={i.key} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span>
                {i.label} <span className="text-text-muted">{i.amount} {i.unit}</span>
              </span>
              <span className="tabular-nums text-text-muted">{i.percentDV}% DV</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-muted" aria-hidden>
              <div className={`h-full rounded-full ${tone === "good" ? "bg-fresh" : "bg-danger"}`} style={{ width: `${Math.min(100, Math.max(2, i.percentDV))}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Nutrition balance score with the nutrients that help and those worth limiting. */
export function BalanceCard({ recipe }: { recipe: Recipe }) {
  const b = balanceScore(recipe.nutrition, recipe.addedSugarG);
  const style = BAND_STYLE[b.band];
  return (
    <section aria-labelledby="balance" className="space-y-4 overflow-hidden rounded-lg bg-surface p-5 pb-6 ring-1 ring-border">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <h2 id="balance" className="text-lg font-semibold">Balance score</h2>
          <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${style.pill}`}>{b.label}</span>
        </div>
        <div className="flex items-end gap-3" aria-label={`Balance score ${b.score} out of 10`} role="img">
          <div className="flex flex-col-reverse gap-0.5" aria-hidden>
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className={`h-1.5 w-5 rounded-sm ${i < Math.round(b.score) ? style.seg : "bg-border"}`} />
            ))}
          </div>
          <p className="leading-none" aria-hidden>
            <span className="text-3xl font-extrabold">{b.score}</span>
            <span className="text-sm text-text-muted">/10</span>
          </p>
        </div>
      </div>
      <Bars title="Helps balance" items={b.positives.slice(0, 5)} tone="good" />
      <Bars title="Worth limiting" items={b.negatives} tone="limit" />
      <details className="text-xs text-text-muted">
        <summary className="cursor-pointer font-semibold text-primary">How is this calculated?</summary>
        <p className="mt-2 leading-relaxed">
          A simple nutrient-density score from 1 to 10. Per 500 kcal of the dish, it adds up how much of the Daily Value it gives
          for protein, fibre, potassium, magnesium, iron, calcium, vitamins A and C and folate, and subtracts saturated fat,
          sodium and added sugar (natural sugars in milk, curd and fruit don&rsquo;t count). It helps compare recipes; it isn&rsquo;t a
          health rating for you, and a balanced day matters more than any single dish.
        </p>
      </details>
    </section>
  );
}
