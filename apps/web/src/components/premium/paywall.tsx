"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Crown, X } from "lucide-react";
import { PAYWALL_HEADLINES, PREMIUM_BENEFITS, priceSummary, type PaywallReason } from "@tasty365/core";

/** Upgrade prompt shown when a free user reaches a Premium feature or limit. */
export function Paywall({ reason, onClose }: { reason: PaywallReason; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="paywall-title"
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl bg-surface p-0 text-text shadow-xl backdrop:bg-black/40"
    >
      <div className="space-y-5 p-6">
        <div className="flex items-start justify-between gap-4">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent-text">
            <Crown size={22} aria-hidden />
          </span>
          <button onClick={() => ref.current?.close()} aria-label="Close" className="rounded-xl p-1 text-text-muted hover:bg-surface-muted">
            <X size={20} aria-hidden />
          </button>
        </div>
        <h2 id="paywall-title" className="text-xl font-bold">
          {PAYWALL_HEADLINES[reason]}
        </h2>
        <ul className="space-y-2 text-sm">
          {PREMIUM_BENEFITS.slice(0, 4).map((b) => (
            <li key={b.feature} className="flex gap-2">
              <span aria-hidden className="text-fresh">
                ✓
              </span>{" "}
              {b.title}
            </li>
          ))}
        </ul>
        <Link
          href={`/premium?from=${reason}`}
          className="flex min-h-11 w-full items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-pressed press-3d shadow-sm hover:shadow-md active:shadow-pressed"
        >
          See Premium — {priceSummary()}
        </Link>
        <button onClick={() => ref.current?.close()} className="w-full text-sm font-semibold text-text-muted hover:text-text">
          Not now
        </button>
      </div>
    </dialog>
  );
}
