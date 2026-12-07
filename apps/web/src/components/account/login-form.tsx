"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { MailCheck } from "lucide-react";
import { getEnabledProviders, readSupabaseConfig, sendEmailCode, startOAuth, verifyEmailCode } from "@tasty365/api";
import { brand } from "@tasty365/core";
import { afterSignIn } from "@/lib/after-sign-in";
import { Button, Notice, NotConfigured } from "@/components/ui";
import { nextPath } from "@/lib/use-account";

const config = readSupabaseConfig(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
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
  const [google, setGoogle] = useState(false);

  // Show "Continue with Google" only once Google sign-in is switched on in Supabase.
  useEffect(() => {
    if (!config) return;
    let live = true;
    getEnabledProviders(config).then((p) => live && setGoogle(p.google));
    return () => {
      live = false;
    };
  }, []);

  // Signing in can finish two ways (the code form, or the background check below). Only the first
  // may navigate: a second one would read the new address, find no ?next= and send the user home.
  const finished = useRef(false);
  const finish = async (method: "email" | "google") => {
    if (finished.current) return;
    finished.current = true;
    router.replace(await afterSignIn(supabase!, method));
  };

  // While waiting, notice when the user signs in by tapping the link in another tab.
  useEffect(() => {
    if (step !== "sent" || !supabase) return;
    let done = false;
    const check = async () => {
      if (done) return;
      const { data } = await supabase.auth.getSession();
      if (data.session && !done && !finished.current) {
        done = true;
        finished.current = true;
        router.replace(await afterSignIn(supabase, "email"));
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
    await finish("email");
  }

  async function onGoogle() {
    setBusy(true);
    setError(null);
    const r = await startOAuth(supabase!, "google", `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath("/"))}&method=google`);
    // On success the browser is already leaving for Google.
    if (!r.ok) {
      setBusy(false);
      setError(r.error);
    }
  }

  if (step === "sent") {
    return (
      <div className="space-y-6 rounded-3xl bg-surface-muted p-6 md:p-8">
        <header className="space-y-3 text-center">
          <MailCheck size={40} className="mx-auto text-primary" aria-hidden />
          <h1 className="text-3xl text-text md:text-4xl">Check your email</h1>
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

        <details className="rounded-2xl bg-surface-muted p-4">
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
                className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-center text-2xl tracking-[0.4em] outline-none focus:border-text"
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
    <div className="space-y-6 rounded-3xl bg-surface-muted p-6 md:p-8">
      <header className="space-y-2">
        <h1 className="text-3xl text-text md:text-4xl">Sign in or create an account</h1>
        <p className="text-text-muted">
          New to {brand.name}? Your account is created the first time you continue — no password needed.
        </p>
      </header>

      {error && <Notice tone="error">{error}</Notice>}

      {google && (
        <>
          <Button type="button" variant="secondary" className="w-full" disabled={busy} onClick={onGoogle}>
            <GoogleMark /> Continue with Google
          </Button>
          <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-text-subtle" aria-hidden>
            <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
          </div>
        </>
      )}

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
            className="w-full rounded-xl border border-border bg-surface px-4 py-3 outline-none focus:border-text"
            placeholder="you@example.com"
          />
        </label>
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? "Sending…" : "Continue with email"}
        </Button>
      </form>

      <p className="text-xs text-text-subtle">
        By continuing you agree to our <a className="underline" href="/terms">Terms</a> and{" "}
        <a className="underline" href="/privacy">Privacy Policy</a>.
      </p>
    </div>
  );
}

/** Google "G" mark (brand asset colours are Google's, required by their branding guidelines). */
function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
