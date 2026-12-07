"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { NotConfigured, Notice, Spinner } from "@/components/ui";
import { getSupabase } from "@/lib/supabase";
import { afterSignIn } from "@/lib/after-sign-in";

/** Finishes sign-in when the user taps the link in the sign-in email. */
export function AuthCallback() {
  const router = useRouter();
  const supabase = getSupabase();
  const [error, setError] = useState<string | null>(null);
  // Read before the Supabase client strips ?code= from the address bar.
  const [params] = useState(() => (typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams()));
  const [hashParams] = useState(() => (typeof window !== "undefined" ? new URLSearchParams(window.location.hash.replace(/^#/, "")) : new URLSearchParams()));
  const linkError = params.get("error_description") ?? params.get("error") ?? hashParams.get("error_description") ?? hashParams.get("error");
  const method = params.get("method") === "google" ? "google" : "email";

  useEffect(() => {
    if (!supabase) return;
    let live = true;
    (async () => {
      // Links created outside the app (e.g. "Send magic link" / "Invite user" in the
      // Supabase dashboard) return tokens in the #fragment instead of a ?code=.
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const accessToken = hash.get("access_token");
      const refreshToken = hash.get("refresh_token");
      if (accessToken && refreshToken) {
        // Remove the tokens from the address bar and browser history straight away.
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
        await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
      }
      // The browser client exchanges ?code= itself on start-up (detectSessionInUrl);
      // getSession() waits for that to finish.
      const { data } = await supabase.auth.getSession();
      if (!live) return;
      if (linkError) {
        if (/cancel|denied/i.test(linkError)) return setError("Sign-in was cancelled.");
        return setError(
          method === "google" ? "Google sign-in didn’t complete. Please try again." : "This sign-in link has expired or was already used. Request a new one.",
        );
      }
      if (!data.session)
        return setError("This link didn’t work. Open it on the same device and browser where you asked to sign in, or type the code instead.");
      router.replace(await afterSignIn(supabase, method));
    })();
    return () => {
      live = false;
    };
  }, [supabase, router, linkError, method]);

  if (!supabase) return <NotConfigured />;
  return (
    <div className="mx-auto max-w-md space-y-4 py-10">
      {error ? (
        <>
          <Notice tone="error">{error}</Notice>
          <Link href="/login" className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary press-3d shadow-sm hover:shadow-md active:shadow-pressed">
            Back to sign in
          </Link>
        </>
      ) : (
        <Spinner label="Signing you in" />
      )}
    </div>
  );
}
