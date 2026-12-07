"use client";

import { Printer, Share2 } from "lucide-react";
import { useState } from "react";

/** Share (the phone's share sheet, or copy the link) and Print, for a recipe page. */
export function SharePrint({ title, text }: { title: string; text: string }) {
  const [status, setStatus] = useState<string | null>(null);
  const button = "inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm font-semibold text-primary ring-1 ring-border hover:bg-surface-muted";

  async function share() {
    const url = window.location.href.split("?")[0]!.split("#")[0]!;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {
        /* the person closed the share sheet */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link copied");
    } catch {
      setStatus(url);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 print:hidden">
      <button type="button" onClick={share} className={button}>
        <Share2 size={18} aria-hidden /> Share
      </button>
      <button type="button" onClick={() => window.print()} className={button}>
        <Printer size={18} aria-hidden /> Print
      </button>
      <span role="status" className="text-sm text-text-muted">
        {status}
      </span>
    </div>
  );
}
