"use client";

import { useState } from "react";
import { Copy, MessageCircle } from "lucide-react";
import { whatsappShareUrl } from "@tasty365/core";

/** WhatsApp share (opens the app or WhatsApp Web) plus copy-to-clipboard. */
export function ShareButtons({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={whatsappShareUrl(text)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-pressed press-3d shadow-sm hover:shadow-md active:shadow-pressed"
      >
        <MessageCircle size={18} aria-hidden /> {label}
      </a>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            /* clipboard unavailable */
          }
        }}
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm font-semibold text-primary ring-1 ring-border hover:bg-surface-muted press-3d shadow-sm hover:shadow-md active:shadow-pressed"
      >
        <Copy size={18} aria-hidden /> {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
