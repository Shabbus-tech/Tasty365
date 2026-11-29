import { expect, test } from "@playwright/test";
import { mockSupabase, signIn } from "./mock-supabase";

const events = (page: import("@playwright/test").Page) => page.evaluate(() => (window.__t365Events ?? []).map((e) => `${e.name}${"method" in e ? `:${e.method}` : ""}`));

test("one entry point for new and returning users; Google hidden until enabled", async ({ page }) => {
  await mockSupabase(page, { google: false });
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Sign in or create an account" })).toBeVisible();
  await expect(page.getByText(/Your account is created the first time you continue/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue with email" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue with Google" })).toHaveCount(0);
});

test("Continue with Google: round trip, new account goes to onboarding with a welcome", async ({ page }) => {
  const sb = await mockSupabase(page, { google: true });
  await page.goto("/login");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
  expect(sb.oauthProvider).toBe("google");
  await expect(page.getByText("Welcome to Tasty365! 🎉")).toBeVisible();
  expect(await events(page)).toContain("sign_up_completed:google");
});

test("returning users are welcomed back by name and tracked as sign-ins", async ({ page }) => {
  await mockSupabase(page, {
    userCreatedAt: "2026-01-01T00:00:00Z",
    profile: { onboarding_completed_at: "2026-01-01T00:00:00Z", diet: "no_preference", display_name: "Asha" },
  });
  await signIn(page, "/");
  await expect(page).toHaveURL("/");
  await expect(page.getByText("Welcome back, Asha 👋")).toBeVisible();
  expect(await events(page)).toContain("sign_in_completed:email");
});

test("onboarding saves the optional first name", async ({ page }) => {
  const sb = await mockSupabase(page);
  await signIn(page, "/");
  await expect(page.getByText("Welcome to Tasty365! 🎉")).toBeVisible();
  await page.getByLabel("What should we call you? (optional)").fill("Asha");
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page).toHaveURL("/");
  expect(sb.patch).toMatchObject({ display_name: "Asha" });
  expect(await events(page)).toContain("onboarding_completed");
});
