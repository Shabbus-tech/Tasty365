import Image from "next/image";
import { brand } from "@tasty365/core";

/** The logo's own "Tasty365" lettering (cut from the brand logo, see scripts/build-brand-assets.py). */
export function Wordmark({ className = "" }: { className?: string }) {
  return <Image src="/brand/wordmark.png" alt={brand.name} width={375} height={96} priority className={`h-7 w-auto md:h-8 ${className}`} />;
}
