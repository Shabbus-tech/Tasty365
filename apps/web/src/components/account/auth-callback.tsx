"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getMyProfile } from "@tasty365/api";
import { needsOnboarding } from "@tasty365/core";
import { NotConfigured, Notice, Spinner } from "@/components/ui";
import { getSupabase } from "@/lib/supabase";
import { nextPath } from "@/lib/use-account";

/** Finishes sign-in when the user taps the link in the sign-in email. */
export function AuthCallback() {
  const router = useRouter();
  const supabase = getSupabase();
  const [error, setError] = useState<string | null>(null);
  // Read before the Supabase client strips ?code= from the address bar.
  const [linkError] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("error_description"));

  useEffect(() => {
    if (!supabase) return;
    let live = true;
    (async () => {
      // The browser client exchanges ?code= itself on start-up (detectSessionInUrl);
      // getSession() waits for that to finish.
      const { data } = await supabase.auth.getSession();
      if (!live) return;
      if (linkError) return setError("This sign-in link has expired or was already used. Request a new one.");
      if (!data.session)
        return setError("This link didn’t work. Open it on the same device and browser where you asked to sign in, or type the code instead.");
      const profile = await getMyProfile(supabase).catch(() => null);
      router.replace(needsOnboarding(profile) ? "/onboarding" : nextPath("/"));
    })();
    return () => {
      live = false;
    };
  }, [supabase, router, linkError]);

  if (!supabase) return <NotConfigured />;
  return (
    <div className="mx-auto max-w-md space-y-4 py-10">
      {error ? (
        <>
          <Notice tone="error">{error}</Notice>
          <Link href="/login" className="inline-flex min-h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-on-primary">
            Back to sign in
          </Link>
        </>
      ) : (
        <Spinner label="Signing you in" />
      )}
    </div>
  );
}
