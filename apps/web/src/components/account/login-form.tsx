"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getMyProfile, sendEmailCode, verifyEmailCode } from "@tasty365/api";
import { brand, needsOnboarding } from "@tasty365/core";
import { Button, Notice, NotConfigured } from "@/components/ui";
import { nextPath } from "@/lib/use-account";
import { getSupabase } from "@/lib/supabase";

export function LoginForm() {
  const supabase = getSupabase();
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!supabase) return <NotConfigured />;

  async function onSendCode(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    // The default Supabase email contains a link; it returns to /auth/callback on this browser.
    const redirect = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath("/"))}`;
    const r = await sendEmailCode(supabase!, email, redirect);
    setBusy(false);
    if (r.ok) setStep("code");
    else setError(r.error);
  }

  async function onVerify(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await verifyEmailCode(supabase!, email, code);
    if (!r.ok) {
      setBusy(false);
      return setError(r.error);
    }
    const profile = await getMyProfile(supabase!).catch(() => null);
    router.replace(needsOnboarding(profile) ? "/onboarding" : nextPath("/"));
  }

  return (
    <div className="space-y-6 rounded-xl bg-surface p-6 ring-1 ring-border md:p-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Sign in to {brand.name}</h1>
        <p className="text-text-muted">
          {step === "email"
            ? "We’ll email you a one-time code. No password needed — new here? This creates your account."
            : `Check ${email.trim()}. Tap the sign-in link in the email on this device, or type the code if the email shows one.`}
        </p>
      </header>

      {error && <Notice tone="error">{error}</Notice>}

      {step === "email" ? (
        <form onSubmit={onSendCode} className="space-y-4">
          <label className="block space-y-2">
            <span className="text-sm font-medium">Email address</span>
            <input
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-4 py-3 outline-none focus:border-primary"
              placeholder="you@example.com"
            />
          </label>
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? "Sending…" : "Email me a code"}
          </Button>
        </form>
      ) : (
        <form onSubmit={onVerify} className="space-y-4">
          <label className="block space-y-2">
            <span className="text-sm font-medium">One-time code</span>
            <input
              required
              autoComplete="one-time-code"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={10}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-4 py-3 text-center text-2xl tracking-[0.4em] outline-none focus:border-primary"
            />
          </label>
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? "Checking…" : "Sign in"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={() => {
              setStep("email");
              setCode("");
              setError(null);
            }}
          >
            Use a different email
          </Button>
        </form>
      )}

      <p className="text-xs text-text-subtle">
        By continuing you agree to our <a className="underline" href="/terms">Terms</a> and{" "}
        <a className="underline" href="/privacy">Privacy Policy</a>.
      </p>
    </div>
  );
}
