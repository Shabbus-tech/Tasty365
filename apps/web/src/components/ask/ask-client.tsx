"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { askAssistant } from "@tasty365/content";
import { ASSISTANT_EXAMPLES, ASSISTANT_QUESTION_MAX, NUTRITION_BROWSE_LINKS, hiddenNote, type AssistantAnswer } from "@tasty365/core";
import { RecipeCard } from "@/components/recipe/recipe-card";
import { constraintsFor } from "@/lib/account-hooks";
import { useAccount } from "@/lib/use-account";

/** The question lives in the URL (?q=) so answers can be shared and Back works. */
export function AskClient() {
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get("q")?.slice(0, ASSISTANT_QUESTION_MAX) ?? "";
  const { state } = useAccount();
  const ready = state.status !== "loading";
  const user = useMemo(() => constraintsFor(state), [state]);
  const [text, setText] = useState(q);
  const [answer, setAnswer] = useState<AssistantAnswer | null>(null);

  useEffect(() => {
    if (!q.trim() || !ready) return;
    let live = true;
    void askAssistant.answer(q, { user }).then((a) => live && setAnswer(a));
    return () => {
      live = false;
    };
  }, [q, ready, user]);

  const ask = (question: string) => {
    setText(question);
    router.push(question.trim() ? `/ask?q=${encodeURIComponent(question.trim())}` : "/ask");
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(text);
  };
  const shown = q.trim() && answer?.question === q ? answer : null;

  return (
    <div className="space-y-8">
      <form role="search" onSubmit={submit} className="relative max-w-2xl">
        <label htmlFor="ask" className="sr-only">Your question</label>
        <Search size={20} className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-text-subtle" aria-hidden />
        <input
          id="ask"
          value={text}
          maxLength={ASSISTANT_QUESTION_MAX}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. quick vegetarian dinner under 30 minutes"
          className="h-14 w-full rounded-full bg-surface-muted pl-13 pr-28 text-base outline-none ring-1 ring-transparent transition focus:bg-surface focus:ring-text"
        />
        <button type="submit" className="absolute right-2 top-1/2 h-10 -translate-y-1/2 rounded-full bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-pressed">
          Ask
        </button>
      </form>

      {!q.trim() && (
        <section aria-labelledby="try" className="space-y-3">
          <h2 id="try" className="text-sm font-semibold text-text-muted">Try asking</h2>
          <ul className="flex flex-wrap gap-2">
            {ASSISTANT_EXAMPLES.map((ex) => (
              <li key={ex}>
                <button type="button" onClick={() => ask(ex)} className="min-h-11 rounded-full bg-surface px-4 text-sm ring-1 ring-border hover:bg-surface-muted">
                  {ex}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {shown && (
        <section aria-label="Answer" aria-live="polite" className="space-y-5">
          {shown.intent.understood.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-text-muted">Understood as</span>
              <ul aria-label="Understood as" className="flex flex-wrap gap-2">
                {shown.intent.understood.map((u) => (
                  <li key={u} className="rounded-full bg-secondary-soft px-3 py-1 font-medium text-text">{u}</li>
                ))}
                {user && <li className="rounded-full bg-surface-muted px-3 py-1 text-text-muted">Safe for your profile{user.others?.length ? " and family" : ""}</li>}
              </ul>
            </div>
          )}
          <p className="max-w-2xl text-lg">{shown.message}</p>
          {shown.intent.topic === "health" && (
            <nav aria-label="Find recipes by what’s in them" className="space-y-2">
              <p className="text-sm font-semibold text-text-muted">Find recipes by what&rsquo;s in them</p>
              <ul className="flex flex-wrap gap-2">
                {NUTRITION_BROWSE_LINKS.map((l) => (
                  <li key={l.label}>
                    <Link href={`/discover?${new URLSearchParams(l.params)}`} className="inline-flex min-h-11 items-center rounded-full bg-surface px-4 text-sm font-medium ring-1 ring-border hover:bg-surface-muted">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-text-subtle">These describe the food only, from calculated nutrition. They aren&rsquo;t advice for any condition.</p>
            </nav>
          )}
          {shown.recipes.length > 0 && (
            <ul className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3">
              {shown.recipes.map(({ recipe, missing }) => (
                <li key={recipe.slug} className="space-y-2">
                  <RecipeCard recipe={recipe} />
                  {missing && (
                    <p className="text-xs text-text-muted">{missing.length ? `You’d also need ${missing.join(", ")}` : "You have the main ingredients"}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
          {shown.hiddenForUser > 0 && <p className="text-sm text-text-muted">{hiddenNote(shown.hiddenForUser, user)}.</p>}
          {!shown.recipes.length && (
            <p className="text-sm text-text-muted">
              You can also <Link href="/discover" className="font-semibold underline">browse with filters</Link> or{" "}
              <Link href="/what-can-i-cook" className="font-semibold underline">pick the ingredients you have</Link>.
            </p>
          )}
        </section>
      )}

      <p className="max-w-2xl border-t border-border pt-4 text-xs text-text-subtle">
        {askAssistant.attribution} General cooking guidance, not medical advice.
      </p>
    </div>
  );
}
