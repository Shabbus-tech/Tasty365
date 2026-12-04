import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "danger-outline";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-pressed disabled:opacity-60",
  secondary: "bg-surface text-text ring-1 ring-border hover:bg-surface-muted disabled:opacity-60",
  ghost: "text-text hover:bg-surface-muted",
  danger: "bg-danger text-on-primary hover:opacity-90 disabled:opacity-60",
  "danger-outline": "bg-surface text-danger ring-1 ring-danger/40 hover:bg-danger-soft",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      {...props}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition-colors ${VARIANTS[variant]} ${className}`}
    />
  );
}

/** Selectable option, used for single choice (radio) or multi choice (checkbox). */
export function Choice({
  selected,
  onToggle,
  label,
  hint,
  multi,
}: {
  selected: boolean;
  onToggle: () => void;
  label: string;
  hint?: string;
  multi?: boolean;
}) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onToggle}
      className={`flex w-full flex-col items-start rounded-2xl px-4 py-3.5 text-left ring-1 transition-colors ${
        selected ? "bg-surface-muted ring-2 ring-primary" : "bg-surface ring-border hover:ring-text-subtle"
      }`}
    >
      <span className="font-medium">{label}</span>
      {hint && <span className="text-sm text-text-muted">{hint}</span>}
    </button>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "error"; children: ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-2xl px-4 py-3 text-sm ${tone === "error" ? "bg-danger-soft text-danger" : "bg-surface-muted text-text"}`}
    >
      {children}
    </p>
  );
}

/** Shown when the Supabase settings are missing from this build. */
export function NotConfigured() {
  return (
    <Notice>
      Accounts aren&rsquo;t available on this site yet. You can still browse recipes.
      {process.env.NODE_ENV !== "production" && (
        <>
          {" "}
          (Developers: set <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
          <code>apps/web/.env.local</code> or your hosting settings, then rebuild.)
        </>
      )}
    </Notice>
  );
}

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center gap-3 text-text-muted">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-text border-t-transparent" aria-hidden />
      {label}…
    </div>
  );
}

