import { expect, test } from "@playwright/test";
import { mockSupabase, signIn } from "./mock-supabase";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-02T06:00:00Z"));
});
const onboarded = { onboarding_completed_at: "2026-01-01T00:00:00Z", diet: "no_preference", household_size: 2 };

test("Premium page: plans with prices, comparison, and the waitlist", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: onboarded });
  await page.goto("/premium");
  await expect(page.getByRole("radio", { name: /Annual.*₹799.*₹67\/month, billed yearly · save 33%/ })).toBeVisible();
  await expect(page.getByRole("radio", { name: /Monthly.*₹99/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign in to join the Premium waitlist" })).toBeVisible();
  await expect(page.getByRole("row", { name: /Save unlimited recipes Up to 10/ })).toBeVisible();

  await signIn(page, "/premium");
  await expect(page).toHaveURL("/premium");
  await page.getByRole("radio", { name: /Quarterly/ }).click();
  await page.getByRole("button", { name: "Join the Premium waitlist" }).click();
  await expect(page.getByText(/You’re on the waitlist for the quarterly plan/)).toBeVisible();
  expect(sb.waitlist).toMatchObject({ plan: "quarterly" });
});

test("free plan: the 11th save opens the paywall instead of an error", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: onboarded });
  sb.saved.push(...Array.from({ length: 10 }, (_, i) => `recipe-${i}`));
  await signIn(page, "/recipes/rajma");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: /saved 10 recipes — the free limit/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /See Premium — ₹99\/month or ₹799\/year/ })).toBeVisible();
  expect(sb.saved).not.toContain("rajma");
});

test("free plan: planner locks days beyond the window and the fill button", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: onboarded, today: "2026-12-02" });
  await signIn(page, "/planner");
  await expect(page.getByRole("button", { name: "Add lunch on Fri 4 Dec" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add lunch on Sat 5 Dec" })).toHaveCount(0);
  await page.getByRole("button", { name: "Planning Sat 5 Dec needs Premium" }).first().click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "Plan your whole week with Premium" })).toBeVisible();
  await page.getByRole("button", { name: "Not now" }).click();
  await page.getByRole("button", { name: "Generate my weekly plan" }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "Let us fill your week with Premium" })).toBeVisible();
  expect(sb.plan).toHaveLength(0);
});

test("free plan: nutrition filters are locked and explained; Premium users can use them", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/discover?tag=high_protein");
  await expect(page.getByText(/Filtering by “High protein” is a Premium feature/)).toBeVisible();
  await expect(page.getByText(/^373 recipes/)).toBeVisible();
  await page.getByRole("button", { name: /High fibre/ }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "Nutrition filters are a Premium feature" })).toBeVisible();
});

test("Premium users: no locks, profile shows the plan", async ({ page }) => {
  await mockSupabase(page, { profile: onboarded, premium: true });
  await signIn(page, "/discover?tag=high_protein");
  await expect(page.getByText(/is a Premium feature/)).toHaveCount(0);
  await expect(page.getByText(/^[1-9]\d* recipes?/)).toBeVisible();
  await page.goto("/profile");
  await expect(page.getByText("Premium · Annual")).toBeVisible();
  await expect(page.getByText("Renews on 1 January 2099")).toBeVisible();
  await expect(page.getByRole("link", { name: "Manage in Google Play" })).toHaveAttribute("href", "https://play.google.com/store/account/subscriptions");
  await page.goto("/premium");
  await expect(page.getByText("You’re on Premium 🎉")).toBeVisible();
  await expect(page.getByText(/Manage your subscription in Google Play/)).toBeVisible();
});

test("free testing period: everything unlocked for everyone, Premium page explains it", async ({ page }) => {
  await mockSupabase(page, { profile: onboarded, testingPeriod: true });
  await page.goto("/discover?tag=high_protein");
  await expect(page.getByText(/is a Premium feature/)).toHaveCount(0);
  await expect(page.getByText(/^[1-9]\d* recipes?/)).toBeVisible();
  await page.goto("/premium");
  await expect(page.getByText(/Everything is free while .* is in testing/)).toBeVisible();
  await signIn(page, "/profile");
  await expect(page.getByText("Premium — free during testing", { exact: true })).toBeVisible();
});
