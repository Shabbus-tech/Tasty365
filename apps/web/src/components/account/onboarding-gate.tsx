"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { NotConfigured, Notice, Spinner } from "@/components/ui";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/use-account";
import { OnboardingFlow } from "./onboarding-flow";

/** Loads the account, sends signed-out visitors to sign-in, then shows the flow. */
export function OnboardingGate() {
  const { state } = useAccount();
  const router = useRouter();
  const step = useSearchParams().get("step");

  useEffect(() => {
    if (state.status !== "signed_out") return;
    // Next.js keeps hidden pages mounted (Activity), so `state` may be stale when this
    // page reappears. Confirm with the live session before redirecting.
    let live = true;
    getSupabase()
      ?.auth.getSession()
      .then(({ data }) => {
        if (live && !data.session) router.replace("/login?next=/onboarding");
      });
    return () => {
      live = false;
    };
  }, [state.status, router]);

  if (state.status === "unconfigured") return <NotConfigured />;
  if (state.status === "error") return <Notice tone="error">{state.message}</Notice>;
  if (state.status !== "signed_in") return <Spinner />;
  const mode = state.profile?.onboarding_completed_at ? "edit" : "onboarding";
  return <OnboardingFlow key={step ?? ""} existing={state.profile} mode={mode} startStep={step} />;
}
