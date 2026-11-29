import type { Page } from "@playwright/test";

const SB = "https://fake-project.supabase.co";
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");

export type ProfileRow = Record<string, unknown>;

/** In-memory fake of the Supabase endpoints the app uses. */
export async function mockSupabase(page: Page, opts: { profile?: Partial<ProfileRow> } = {}) {
  const uid = "11111111-1111-1111-1111-111111111111";
  const now = Math.floor(Date.now() / 1000);
  const user = { id: uid, aud: "authenticated", role: "authenticated", email: "asha@example.com", app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() };
  const jwt = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: uid, role: "authenticated", aud: "authenticated", exp: now + 3600, iat: now, email: user.email, session_id: "s1" })}.sig`;
  const session = { access_token: jwt, token_type: "bearer", expires_in: 3600, expires_at: now + 3600, refresh_token: "r1", user };
  const state = {
    profile: {
      id: uid, display_name: null, diet: null, cuisines: [], goals: [], allergies: [], custom_allergies: [], disliked_ingredients: [],
      cooking_time: null, budget: null, household_size: null, allergy_data_consent_at: null, onboarding_completed_at: null,
      created_at: "", updated_at: "", ...opts.profile,
    } as ProfileRow,
    saved: [] as string[],
    cooked: [] as { recipe_slug: string; rating: number | null }[],
    calls: [] as string[],
    otpEmail: "",
    otpRedirect: "" as string | null,
    otpChallenge: "" as string | undefined,
    patch: null as ProfileRow | null,
    deleted: false,
  };

  await page.route(`${SB}/**`, async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const m = req.method();
    const json = (status: number, body?: unknown) =>
      route.fulfill({
        status,
        contentType: "application/json",
        headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" },
        body: body === undefined ? "" : JSON.stringify(body),
      });
    if (m === "OPTIONS") return json(200, {});
    state.calls.push(`${m} ${url.pathname}`);
    const p = url.pathname;
    if (p === "/auth/v1/otp") {
      const body = req.postDataJSON();
      state.otpEmail = body.email;
      state.otpChallenge = body.code_challenge;
      state.otpRedirect = url.searchParams.get("redirect_to");
      return json(200, {});
    }
    if (p === "/auth/v1/token" && url.searchParams.get("grant_type") === "pkce") {
      const body = req.postDataJSON();
      return body.auth_code === "link-code-123" && body.code_verifier ? json(200, session) : json(400, { msg: "invalid code" });
    }
    if (p === "/auth/v1/verify") return req.postDataJSON().token === "123456" ? json(200, session) : json(403, { code: 403, error_code: "otp_expired", msg: "Token has expired or is invalid" });
    if (p === "/auth/v1/user") return json(200, user);
    if (p === "/auth/v1/logout") return json(204);
    if (p === "/rest/v1/profiles" && m === "GET") return json(200, state.profile);
    if (p === "/rest/v1/profiles" && m === "PATCH") { state.patch = req.postDataJSON(); state.profile = { ...state.profile, ...state.patch }; return json(204); }
    if (p === "/rest/v1/rpc/delete_my_account") { state.deleted = true; return json(204); }
    if (p === "/rest/v1/saved_recipes" && m === "GET") return json(200, state.saved.map((s) => ({ recipe_slug: s })));
    if (p === "/rest/v1/saved_recipes" && m === "POST") { const b = req.postDataJSON(); state.saved.unshift((Array.isArray(b) ? b[0] : b).recipe_slug); return json(201); }
    if (p === "/rest/v1/saved_recipes" && m === "DELETE") { const slug = url.searchParams.get("recipe_slug")?.replace(/^eq\./, ""); state.saved = state.saved.filter((s) => s !== slug); return json(204); }
    if (p === "/rest/v1/cooked_log" && m === "POST") { const b = req.postDataJSON(); state.cooked.push(Array.isArray(b) ? b[0] : b); return json(201); }
    return json(404, { message: `unmocked ${m} ${p}` });
  });
  return state;
}

/** Signs in through the real UI with the fake backend. */
export async function signIn(page: Page, next = "/") {
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email address").fill("asha@example.com");
  await page.getByRole("button", { name: "Email me a code" }).click();
  await page.getByLabel("One-time code").fill("123456");
  await page.getByRole("button", { name: "Sign in" }).click();
}

export const ONBOARDED = {
  diet: "vegetarian",
  cuisines: ["gujarati"],
  goals: [],
  allergies: ["dairy"],
  custom_allergies: ["mustard"],
  disliked_ingredients: ["karela"],
  cooking_time: "under_30",
  budget: "medium",
  household_size: 2,
  allergy_data_consent_at: "2026-01-01T00:00:00Z",
  onboarding_completed_at: "2026-01-01T00:00:00Z",
};
