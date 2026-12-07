import type { Page } from "@playwright/test";

const SB = "https://fake-project.supabase.co";
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");

export type ProfileRow = Record<string, unknown>;

/** In-memory fake of the Supabase endpoints the app uses. */
export async function mockSupabase(
  page: Page,
  opts: { profile?: Partial<ProfileRow>; google?: boolean; userCreatedAt?: string; premium?: boolean; today?: string; testingPeriod?: boolean } = {},
) {
  const uid = "11111111-1111-1111-1111-111111111111";
  const now = Math.floor(Date.now() / 1000);
  const user = { id: uid, aud: "authenticated", role: "authenticated", email: "asha@example.com", app_metadata: {}, user_metadata: {}, created_at: opts.userCreatedAt ?? new Date().toISOString() };
  const jwt = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: uid, role: "authenticated", aud: "authenticated", exp: now + 60 * 86400, iat: now, email: user.email, session_id: "s1" })}.sig`;
  const session = { access_token: jwt, token_type: "bearer", expires_in: 60 * 86400, expires_at: now + 60 * 86400, refresh_token: "r1", user };
  const state = {
    profile: {
      id: uid, display_name: null, diet: null, cuisines: [], goals: [], allergies: [], custom_allergies: [], disliked_ingredients: [],
      cooking_time: null, budget: null, household_size: null, food_focus: null, diets: [], food_focuses: [], allergy_data_consent_at: null, onboarding_completed_at: null,
      created_at: "", updated_at: "", ...opts.profile,
    } as ProfileRow,
    saved: [] as string[],
    cooked: [] as { recipe_slug: string; rating: number | null }[],
    plan: [] as { id: number; plan_date: string; meal_type: string; recipe_slug: string; servings: number }[],
    waitlist: null as { plan: string; source: string } | null,
    family: [] as { id: number; name: string; diets: string[]; allergies: string[]; custom_allergies: string[]; disliked_ingredients: string[]; included: boolean; allergy_data_consent_at: string | null }[],
    collections: [] as { id: number; name: string; created_at: string }[],
    collectionItems: [] as { collection_id: number; recipe_slug: string; created_at: string }[],
    diary: [] as { id: number; entry_date: string; meal_type: string; recipe_slug: string | null; custom_label: string | null; servings: string }[],
    grocery: [] as { item_key: string; custom_label: string | null; checked: boolean; amount?: string | null }[],
    calls: [] as string[],
    otpEmail: "",
    otpRedirect: "" as string | null,
    oauthProvider: null as string | null,
    otpChallenge: "" as string | undefined,
    patch: null as ProfileRow | null,
    contact: null as Record<string, string> | null,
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
      // Like Supabase: one email per address per 60 seconds.
      if (state.otpEmail === body.email)
        return json(429, { code: "over_email_send_rate_limit", error_code: "over_email_send_rate_limit", msg: "For security purposes, you can only request this after 52 seconds." });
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
    if (p === "/auth/v1/user") {
      const auth = req.headers()["authorization"] ?? "";
      return auth.includes("expired") ? json(401, { msg: "invalid JWT" }) : json(200, user);
    }
    if (p === "/rest/v1/contact_messages" && m === "POST") { state.contact = req.postDataJSON(); return json(201); }
    if (p === "/rest/v1/app_settings" && m === "GET") return json(200, opts.testingPeriod ? [{ everyone_premium: true }] : []);
    if (p === "/auth/v1/settings") return json(200, { external: { email: true, google: !!opts.google, apple: false }, disable_signup: false });
    if (p === "/auth/v1/authorize") {
      // Pretend Google approved and Supabase sent the user back with a code.
      state.oauthProvider = url.searchParams.get("provider");
      const back = new URL(url.searchParams.get("redirect_to")!);
      back.searchParams.set("code", "link-code-123");
      return route.fulfill({ status: 302, headers: { location: back.toString() } });
    }
    if (p === "/auth/v1/logout") return json(204);
    // maybeSingle() asks for one object; a plain select (data export) gets a list.
    if (p === "/rest/v1/profiles" && m === "GET") return json(200, req.headers()["accept"]?.includes("pgrst.object") ? state.profile : [state.profile]);
    if (p === "/rest/v1/household_members") {
      const id = Number(url.searchParams.get("id")?.replace(/^eq\./, ""));
      if (m === "GET") return json(200, state.family);
      if (m === "POST" || m === "PATCH") {
        const b = req.postDataJSON();
        if (b.name && state.family.some((f) => f.id !== id && f.name.toLowerCase() === b.name.toLowerCase())) return json(409, { code: "23505", message: "duplicate key" });
        if ((b.allergies?.length || b.custom_allergies?.length) && !b.allergy_data_consent_at) return json(400, { code: "23514", message: "check violation" });
        if (m === "POST") {
          const row = { id: (state.family.at(-1)?.id ?? 0) + 1, ...b };
          state.family.push(row);
          return json(201, row);
        }
        const row = state.family.find((f) => f.id === id);
        if (row) Object.assign(row, b);
        return json(200, row ?? null);
      }
      if (m === "DELETE") { state.family = state.family.filter((f) => f.id !== id); return json(204); }
    }
    if (p === "/rest/v1/profiles" && m === "PATCH") { state.patch = req.postDataJSON(); state.profile = { ...state.profile, ...state.patch }; return json(204); }
    if (p === "/rest/v1/rpc/delete_my_account") { state.deleted = true; return json(204); }
    if (p === "/rest/v1/saved_recipes" && m === "GET") return json(200, state.saved.map((s) => ({ recipe_slug: s })));
    const denied = () => json(401, { code: "42501", message: "new row violates row-level security policy" });
    if (p === "/rest/v1/subscriptions" && m === "GET")
      return json(200, opts.premium ? [{ plan: "annual", status: "active", store: "play_store", expires_at: "2099-01-01T00:00:00Z", will_renew: true }] : []);
    if (p === "/rest/v1/premium_waitlist" && m === "GET") return json(200, state.waitlist ? [state.waitlist] : []);
    if (p === "/rest/v1/premium_waitlist" && m === "POST") {
      // Mirrors the column grants: only plan and source may be written.
      const body = req.postDataJSON();
      if (Object.keys(body).some((k) => k !== "plan" && k !== "source")) return json(401, { code: "42501", message: "permission denied for table premium_waitlist" });
      state.waitlist = body;
      return json(201);
    }
    // Free-plan limits, as enforced by the database policies.
    if (p === "/rest/v1/saved_recipes" && m === "POST" && !opts.premium && !opts.testingPeriod && state.saved.length >= 10) return denied();
    if (p === "/rest/v1/meal_plan_entries" && m === "POST" && !opts.premium && !opts.testingPeriod && opts.today) {
      const last = new Date(`${opts.today}T00:00:00Z`); last.setUTCDate(last.getUTCDate() + 2);
      if ([req.postDataJSON()].flat().some((r: { plan_date: string }) => r.plan_date > last.toISOString().slice(0, 10))) return denied();
    }
    if (p === "/rest/v1/saved_recipes" && m === "POST") { const b = req.postDataJSON(); state.saved.unshift((Array.isArray(b) ? b[0] : b).recipe_slug); return json(201); }
    if (p === "/rest/v1/saved_recipes" && m === "DELETE") {
      const slug = url.searchParams.get("recipe_slug")?.replace(/^eq\./, "");
      state.saved = state.saved.filter((s) => s !== slug);
      // Like the database: unsaving removes the recipe from every collection.
      state.collectionItems = state.collectionItems.filter((i) => i.recipe_slug !== slug);
      return json(204);
    }
    if (p === "/rest/v1/recipe_collections") {
      const id = Number(url.searchParams.get("id")?.replace(/^eq\./, ""));
      if (m === "GET") return json(200, state.collections);
      if (m === "POST") {
        const { name } = req.postDataJSON();
        if (state.collections.some((c) => c.name.toLowerCase() === name.toLowerCase())) return json(409, { code: "23505", message: "duplicate key" });
        const row = { id: (state.collections.at(-1)?.id ?? 0) + 1, name, created_at: new Date().toISOString() };
        state.collections.push(row);
        return json(201, row);
      }
      if (m === "PATCH") { Object.assign(state.collections.find((c) => c.id === id) ?? {}, req.postDataJSON()); return json(204); }
      if (m === "DELETE") {
        state.collections = state.collections.filter((c) => c.id !== id);
        state.collectionItems = state.collectionItems.filter((i) => i.collection_id !== id);
        return json(204);
      }
    }
    if (p === "/rest/v1/recipe_collection_items") {
      if (m === "GET") return json(200, state.collectionItems);
      if (m === "POST") {
        const b = req.postDataJSON();
        if (!state.saved.includes(b.recipe_slug)) return json(409, { code: "23503", message: "foreign key" });
        state.collectionItems.unshift({ ...b, created_at: new Date().toISOString() });
        return json(201);
      }
      if (m === "DELETE") {
        const id = Number(url.searchParams.get("collection_id")?.replace(/^eq\./, ""));
        const slug = url.searchParams.get("recipe_slug")?.replace(/^eq\./, "");
        state.collectionItems = state.collectionItems.filter((i) => !(i.collection_id === id && i.recipe_slug === slug));
        return json(204);
      }
    }
    if (p === "/rest/v1/cooked_log" && m === "GET") return json(200, state.cooked.map((c) => ({ cooked_on: "2026-11-20", ...c })));
    if (p === "/rest/v1/cooked_log" && m === "POST") { const b = req.postDataJSON(); state.cooked.push(Array.isArray(b) ? b[0] : b); return json(201); }
    const idEq = () => Number(url.searchParams.get("id")?.replace(/^eq\./, ""));
    const keyEq = () => url.searchParams.get("item_key")?.replace(/^eq\./, "");
    if (p === "/rest/v1/meal_plan_entries") {
      if (m === "GET") return json(200, state.plan);
      if (m === "POST") {
        for (const r of [req.postDataJSON()].flat()) {
          if (!state.plan.some((e) => e.plan_date === r.plan_date && e.meal_type === r.meal_type && e.recipe_slug === r.recipe_slug))
            state.plan.push({ id: state.plan.length + 1 + Math.floor(Math.random() * 1e6), ...r });
        }
        return json(201);
      }
      if (m === "PATCH") { const e = state.plan.find((x) => x.id === idEq()); if (e) Object.assign(e, req.postDataJSON()); return json(204); }
      if (m === "DELETE") {
        const raw = url.searchParams.get("id") ?? "";
        const ids = raw.startsWith("in.") ? raw.slice(4, -1).split(",").map(Number) : [idEq()];
        state.plan = state.plan.filter((x) => !ids.includes(x.id));
        return json(204);
      }
    }
    if (p === "/rest/v1/food_diary_entries") {
      if (m === "GET") {
        const from = url.searchParams.getAll("entry_date").find((v) => v.startsWith("gte."))?.slice(4) ?? "";
        const to = url.searchParams.getAll("entry_date").find((v) => v.startsWith("lte."))?.slice(4) ?? "9999";
        return json(200, state.diary.filter((d) => d.entry_date >= from && d.entry_date <= to));
      }
      if (m === "POST") {
        for (const r of [req.postDataJSON()].flat())
          state.diary.push({ id: (state.diary.at(-1)?.id ?? 0) + 1, recipe_slug: null, custom_label: null, ...r, servings: String(r.servings ?? 1) });
        return json(201);
      }
      // numeric columns come back as strings, like PostgREST.
      if (m === "PATCH") { const e = state.diary.find((x) => x.id === idEq()); if (e) e.servings = String(req.postDataJSON().servings); return json(204); }
      if (m === "DELETE") { state.diary = state.diary.filter((x) => x.id !== idEq()); return json(204); }
    }
    if (p === "/rest/v1/grocery_items") {
      if (m === "GET") return json(200, state.grocery);
      if (m === "POST") {
        const body = req.postDataJSON();
        for (const r of Array.isArray(body) ? body : [body]) {
          const existing = state.grocery.find((g) => g.item_key === r.item_key);
          if (existing) Object.assign(existing, r);
          else state.grocery.push({ custom_label: null, checked: false, ...r });
        }
        return json(201);
      }
      if (m === "PATCH") {
        // Like the real API with .select(): reply with the rows that were changed.
        const g = state.grocery.find((x) => x.item_key === keyEq());
        if (g) Object.assign(g, req.postDataJSON());
        return json(200, g ? [{ item_key: g.item_key }] : []);
      }
      if (m === "DELETE") { state.grocery = state.grocery.filter((x) => x.item_key !== keyEq()); return json(204); }
    }
    return json(404, { message: `unmocked ${m} ${p}` });
  });
  return Object.assign(state, { jwt, refreshToken: "r1" });
}

/** Signs in through the real UI with the fake backend. */
export async function signIn(page: Page, next = "/") {
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email address").fill("asha@example.com");
  await page.getByRole("button", { name: "Continue with email" }).click();
  await page.getByText("Have a code instead?").click();
  await page.getByLabel("One-time code").fill("123456");
  await page.getByRole("button", { name: "Sign in with code" }).click();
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
