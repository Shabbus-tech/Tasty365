import { expect, test } from "@playwright/test";
import { mockSupabase, signIn } from "./mock-supabase";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-02T06:00:00Z"));
});

const vegGujarati = {
  onboarding_completed_at: "2026-01-01T00:00:00Z",
  diet: "vegetarian",
  cuisines: ["gujarati"],
  goals: ["higher_protein"],
  cooking_time: "under_30",
  budget: "low",
  household_size: 3,
};

test("signed-out visitors get the shared daily picks and a nudge to personalise", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/");
  await expect(page.getByText("Non-veg pick", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Set your preferences" })).toBeVisible();
  await expect(page.getByText("Why this recipe?")).toHaveCount(0);
});

test("personal picks explain themselves, refresh, and stay pinned for the day", async ({ page }) => {
  await mockSupabase(page, { profile: vegGujarati });
  await signIn(page, "/");
  await expect(page).toHaveURL("/");
  await expect(page.getByText("Veg pick", { exact: true })).toBeVisible();
  await expect(page.getByText("Non-veg pick", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Why this recipe?")).toBeVisible();

  const vegCard = page.locator("article, li").filter({ has: page.getByText("Veg pick", { exact: true }) });
  const first = (await vegCard.getByRole("heading").textContent())!;
  await vegCard.getByRole("button", { name: /Show something else/ }).click();
  await expect(vegCard.getByRole("heading")).not.toHaveText(first);
  const second = (await vegCard.getByRole("heading").textContent())!;

  await page.reload();
  await expect(page.locator("article, li").filter({ has: page.getByText("Veg pick", { exact: true }) }).getByRole("heading")).toHaveText(second);
});

test("personalised fill keeps a vegetarian week vegetarian", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: vegGujarati, premium: true });
  await signIn(page, "/planner");
  await page.getByRole("button", { name: "Generate my weekly plan" }).click();
  await expect.poll(() => sb.plan.length).toBe(15); // Wed–Sun × 3 meals
  const nonVeg = ["chicken-curry", "kerala-fish-curry", "egg-bhurji"];
  expect(sb.plan.some((e) => nonVeg.includes(e.recipe_slug))).toBe(false);
  expect(sb.plan.every((e) => e.servings === 3)).toBe(true);
});
