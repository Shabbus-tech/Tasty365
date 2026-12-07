"use client";

import { useMemo } from "react";
import { Timer } from "lucide-react";
import { cookingTermsIn, shortIngredientName, stepActions, stepIngredients, type Recipe } from "@tasty365/core";
import { useServings } from "@/components/recipe/servings";
import { Pic } from "./ingredient-pic";

/** One method step: one action per line, the exact ingredients it uses, and how long it takes. */
export function StepBody({ recipe, index, uses, large = false, showTime = true, showIngredients = true }: { recipe: Recipe; index: number; uses: number[]; large?: boolean; showTime?: boolean; showIngredients?: boolean }) {
  const { amount } = useServings(recipe);
  const step = recipe.steps[index]!;
  const actions = stepActions(step.text);
  const shown = showIngredients ? uses : [];
  const text = large ? "text-2xl leading-relaxed md:text-3xl" : "text-[17px] leading-relaxed";
  return (
    <div className="space-y-3">
      {actions.length > 1 ? (
        <ul className={`space-y-2 ${text}`}>
          {actions.map((a, i) => (
            <li key={i} className="flex gap-2.5">
              <span aria-hidden className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span>{a}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={text}>{step.text}</p>
      )}
      {(shown.length > 0 || (showTime && step.minutes)) && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {showTime && step.minutes && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 font-semibold text-accent-text">
              <Timer size={14} aria-hidden /> {step.minutes} min
            </span>
          )}
          {shown.length > 0 && <span className="sr-only">Uses:</span>}
          {shown.map((i) => {
            const l = recipe.ingredients[i]!;
            return (
              <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted py-1 pl-1 pr-3 text-text">
                <Pic ingredient={l.ingredient} size="sm" />
                <span className="font-semibold tabular-nums">{amount(l)}</span> {shortIngredientName(l.name)}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** The recipe's method: numbered steps with their ingredients, plus the cooking words explained. */
export function MethodSteps({ recipe }: { recipe: Recipe }) {
  const uses = useMemo(() => stepIngredients(recipe.steps, recipe.ingredients), [recipe]);
  const terms = cookingTermsIn(recipe.steps);
  return (
    <section aria-labelledby="method" className="space-y-4">
      <div className="space-y-1">
        <h2 id="method" className="font-section text-3xl text-text">Method</h2>
        <p className="text-sm text-text-muted">{recipe.steps.length} steps · amounts match the servings you chose above</p>
      </div>
      <ol className="divide-y divide-border">
        {recipe.steps.map((_, i) => (
          <li key={i} className="reveal-3d flex gap-4 py-5 first:pt-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary" aria-hidden>
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="sr-only">Step {i + 1}</h3>
              <StepBody recipe={recipe} index={i} uses={uses[i]!} />
            </div>
          </li>
        ))}
      </ol>
      {terms.length > 0 && (
        <details open className="rounded-2xl bg-surface-muted p-5">
          <summary className="cursor-pointer font-semibold">Cooking words used here ({terms.length})</summary>
          <dl className="mt-3 space-y-2 text-[15px]">
            {terms.map((t) => (
              <div key={t.term}>
                <dt className="inline font-semibold">{t.term}: </dt>
                <dd className="inline text-text-muted">{t.meaning}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </section>
  );
}
