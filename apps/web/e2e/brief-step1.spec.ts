import { expect, test } from "@playwright/test";
import { ONBOARDED, mockSupabase, signIn } from "./mock-supabase";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-02T08:00:00Z")); // 1:30 pm India time
});

test("Today's plate: one hero recipe with details and alternatives @phone", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/");
  const plate = page.getByRole("article").filter({ has: page.getByRole("heading", { level: 3 }) }).first();
  await expect(plate.getByText("Veg pick", { exact: true })).toBeVisible(); // afternoon → a main, not breakfast
  await expect(plate.getByText(/^\d+ min$/)).toBeVisible();
  await expect(plate.getByText(/^Serves \d+$/)).toBeVisible();
  await expect(plate.getByText("Calories")).toBeVisible();
  await expect(plate.getByRole("link", { name: "Start cooking" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Or try" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Cook with what I have →" })).toBeVisible();
});

test("onboarding can be skipped, keeping answers so far; cuisines to avoid are saved", async ({ page }) => {
  const sb = await mockSupabase(page);
  await signIn(page, "/onboarding");
  await page.getByRole("checkbox", { name: /^Vegetarian/ }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByText(/Any cuisines you’d rather skip/).click();
  await page.getByRole("group", { name: "Cuisines to skip" }).getByRole("checkbox", { name: "Mexican" }).click();
  await page.getByRole("button", { name: "Skip for now" }).click();
  await expect(page).toHaveURL("/");
  expect(sb.patch).toMatchObject({ diet: "vegetarian", avoid_cuisines: ["mexican"] });
  expect(sb.patch!.onboarding_completed_at).toBeTruthy();
});

test("Discover: smart collections and difficulty filter, kept in the URL", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/discover");
  await page.getByRole("button", { name: "Filters" }).click();
  await page.getByRole("group", { name: "Collections" }).getByRole("button", { name: "One-pot" }).click();
  await expect(page).toHaveURL(/col=one_pot/);
  await page.getByLabel("Difficulty").selectOption("easy");
  await expect(page).toHaveURL(/level=easy/);
  await expect(page.getByText(/^\d+ recipes?/)).toBeVisible();
  await page.goto("/explore");
  await expect(page.getByRole("link", { name: /^Budget-friendly \d+ recipes$/ })).toBeVisible();
});

test("recipe page: add to planner and mark as cooked", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: ONBOARDED });
  await signIn(page, "/recipes/rajma");
  await page.getByRole("button", { name: "Add to planner" }).click();
  await page.getByLabel("Day").selectOption({ label: "Tomorrow" });
  await page.getByLabel("Meal").selectOption("lunch");
  await page.getByRole("button", { name: "Add to plan", exact: true }).click();
  await expect(page.getByText(/Added to lunch on/)).toBeVisible();
  expect(sb.plan.at(-1)).toMatchObject({ meal_type: "lunch", recipe_slug: "rajma" });
  await page.getByRole("button", { name: "I cooked this" }).click();
  await expect(page.getByText("Cooked today")).toBeVisible();
  expect(sb.cooked.at(-1)).toMatchObject({ recipe_slug: "rajma" });
});
