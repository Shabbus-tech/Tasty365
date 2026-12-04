import type { ReactNode } from "react";

/**
 * Honest placeholder for a section that is not built yet. Always names the phase
 * that delivers it, so nothing looks finished when it is not (blueprint §22).
 */
export function ComingSoon({
  title,
  description,
  phase,
  children,
}: {
  title: string;
  description: string;
  phase: string;
  children?: ReactNode;
}) {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-4xl text-text md:text-5xl">{title}</h1>
        <p className="max-w-prose text-text-muted">{description}</p>
      </header>
      <div className="rounded-2xl border border-dashed border-secondary bg-surface p-6">
        <span className="inline-block rounded-full bg-secondary-soft px-3 py-1 text-xs font-semibold text-primary">
          Coming in {phase}
        </span>
        {children && <div className="mt-4 text-sm text-text-muted">{children}</div>}
      </div>
    </section>
  );
}
