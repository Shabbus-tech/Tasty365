import type { ReactNode } from "react";

/** Layout for policy pages; shows a visible draft banner until legally reviewed. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-prose space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-sm text-text-muted">Last updated {updated}</p>
        <p role="note" className="rounded-md bg-danger-soft px-4 py-3 text-sm text-danger">
          Draft — not yet reviewed by a lawyer. Must be reviewed before public launch or app store submission.
        </p>
      </header>
      <div className="space-y-5 leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-5 [&_ul]:list-disc [&_ul]:space-y-1">
        {children}
      </div>
    </article>
  );
}
