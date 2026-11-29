"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { MailCheck } from "lucide-react";
import { getMyProfile, sendEmailCode, verifyEmailCode } from "@tasty365/api";
import { brand, needsOnboarding } from "@tasty365/core";
import { Button, Notice, NotConfigured } from "@/components/ui";
import { nextPath } from "@/lib/use-account";
import { getSupabase } from "@/lib/supabase";

const RESEND_SECONDS = 60;

export function LoginForm() {
  const supabase = getSupabase();
  const router = useRouter();
  const [step, setStep] = useState<"email" | "sent">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);

  const finish = async () => {
    const profile = await getMyProfile(supabase!).catch(() => null);
    router.replace(needsOnboarding(profile) ? "/onboarding" : nextPath("/"));
  };

  // While waiting, notice when the user signs in by tapping the link in another tab.
  useEffect(() => {
    if (step !== "sent" || !supabase) return;
    let done = false;
    const check = async () => {
      if (done) return;
      const { data } = await supabase.auth.getSession();
      if (data.session && !done) {
        done = true;
        const profile = await getMyProfile(supabase).catch(() => null);
        router.replace(needsOnboarding(profile) ? "/onboarding" : nextPath("/"));
      }
    };
    const timer = setInterval(check, 2500);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      done = true;
      clearInterval(timer);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [step, supabase, router]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  if (!supabase) return <NotConfigured />;

  async function send() {
    setBusy(true);
    setError(null);
    // The email's link returns to /auth/callback in this browser.
    const redirect = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath("/"))}`;
    const r = await sendEmailCode(supabase!, email, redirect);
    setBusy(false);
    setInfo(null);
    if (!r.ok && r.retryAfterSeconds !== undefined) {
      // A link was sent to this address moments ago: that one still works.
      setStep("sent");
      setResendIn(r.retryAfterSeconds);
      return setInfo("We sent a link to this address a moment ago — use the latest email.");
    }
    if (!r.ok) return setError(r.error);
    setStep("sent");
    setResendIn(RESEND_SECONDS);
  }

  async function onSend(e: FormEvent) {
    e.preventDefault();
    await send();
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
    await finish();
  }

  if (step === "sent") {
    return (
      <div className="space-y-6 rounded-xl bg-surface p-6 ring-1 ring-border md:p-8">
        <header className="space-y-3 text-center">
          <MailCheck size={40} className="mx-auto text-primary" aria-hidden />
          <h1 className="text-2xl font-bold tracking-tight">Check your email</h1>
          <p className="text-text-muted">
            We sent a sign-in link to <strong className="text-text">{email.trim()}</strong>. Open the email{" "}
            <strong className="text-text">in this browser</strong> and tap <strong className="text-text">Sign in</strong>.
          </p>
          <p className="text-sm text-text-subtle" role="status">
            This page continues automatically once you&rsquo;ve signed in.
          </p>
        </header>

        {info && <Notice>{info}</Notice>}
        {error && <Notice tone="error">{error}</Notice>}

        <div className="space-y-2 text-center text-sm text-text-muted">
          <p>Can&rsquo;t find it? Check your spam or promotions folder.</p>
          <Button variant="ghost" disabled={busy || resendIn > 0} onClick={send}>
            {resendIn > 0 ? `Send again in ${resendIn}s` : busy ? "Sending…" : "Send again"}
          </Button>
        </div>

        <details className="rounded-lg bg-surface-muted p-4">
          <summary className="cursor-pointer text-sm font-semibold text-primary">Have a code instead?</summary>
          <form onSubmit={onVerify} className="mt-4 space-y-3">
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
              {busy ? "Checking…" : "Sign in with code"}
            </Button>
          </form>
        </details>

        <Button
          variant="ghost"
          className="w-full"
          onClick={() => {
            setStep("email");
            setCode("");
            setError(null);
            setInfo(null);
          }}
        >
          Use a different email
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 rounded-xl bg-surface p-6 ring-1 ring-border md:p-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Sign in to {brand.name}</h1>
        <p className="text-text-muted">We&rsquo;ll email you a sign-in link. No password needed — new here? This creates your account.</p>
      </header>

      {error && <Notice tone="error">{error}</Notice>}

      <form onSubmit={onSend} className="space-y-4">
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
          {busy ? "Sending…" : "Email me a sign-in link"}
        </Button>
      </form>

      <p className="text-xs text-text-subtle">
        By continuing you agree to our <a className="underline" href="/terms">Terms</a> and{" "}
        <a className="underline" href="/privacy">Privacy Policy</a>.
      </p>
    </div>
  );
}
