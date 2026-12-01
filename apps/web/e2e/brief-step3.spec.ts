import { expect, test } from "@playwright/test";
import { ONBOARDED, mockSupabase, signIn } from "./mock-supabase";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-02T08:00:00Z"));
});

test("festivals & seasons: winter produce and upcoming festivals @phone", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/seasonal");
  await expect(page.getByRole("heading", { name: /In season now: Winter/ })).toBeVisible();
  await expect(page.getByText(/^In season: /).first()).toBeVisible();
  const christmas = page.getByRole("article", { name: "Christmas" });
  await expect(christmas.getByText(/25 Dec/)).toBeVisible();
  await expect(christmas.getByRole("link").first()).toBeVisible();
  await expect(page.getByRole("article", { name: "Lohri" })).toBeVisible();
  await expect(page.getByRole("article", { name: "Holi" })).toBeVisible(); // 22 Mar, within 120 days
  await expect(page.getByRole("article", { name: "Ugadi & Gudi Padwa" })).toHaveCount(0); // 7 Apr, beyond
});

test("home links to the festival calendar with the next festival", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/");
  await page.getByRole("link", { name: /Christmas — Fri 25 Dec/ }).click();
  await expect(page).toHaveURL("/seasonal");
});

test("cook's menu can be shared in Hindi and remembers the choice", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: ONBOARDED });
  sb.plan.push({ id: 5, plan_date: "2026-12-02", meal_type: "lunch", recipe_slug: "rajma", servings: 3 });
  await signIn(page, "/planner");
  await page.getByLabel("Menu language").selectOption("hi");
  await page.getByText("Preview message").click();
  const preview = page.locator("pre");
  await expect(preview).toContainText("इस हफ़्ते का मेन्यू");
  await expect(preview).toContainText("दोपहर का खाना: राजमा (Rajma) — 3 लोगों के लिए");
  await expect(page.getByRole("link", { name: "Share on WhatsApp" })).toHaveAttribute("href", /%E0%A4/);
  await page.reload();
  await expect(page.getByLabel("Menu language")).toHaveValue("hi");
});
