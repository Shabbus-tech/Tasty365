import { brand } from "@tasty365/core";

/**
 * Text wordmark in the logo's colours: "Tasty" in royal blue, "365" in the amber →
 * orange gradient. (Logotypes are exempt from WCAG text-contrast rules.)
 */
export function Wordmark({ className = "" }: { className?: string }) {
  const [, word = brand.name, digits = ""] = brand.name.match(/^(.*?)(\d+)$/) ?? [];
  return (
    <span className={`font-extrabold tracking-tight ${className}`} aria-label={brand.name}>
      <span className="text-primary" aria-hidden>{word}</span>
      <span className="bg-clip-text text-transparent [background-image:linear-gradient(180deg,var(--t-color-accent-light),var(--t-color-accent))]" aria-hidden>
        {digits}
      </span>
    </span>
  );
}
