import { expect, test } from "@playwright/test";
import { mockSupabase, signIn } from "./mock-supabase";

const onboarded = { onboarding_completed_at: "2026-01-01T00:00:00Z", diet: "no_preference", diets: ["no_preference"] };

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-02T06:00:00Z"));
});

test("food diary: log a recipe, change servings, add a note, add planned meals, remove", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: onboarded });
  sb.plan.push({ id: 7, plan_date: "2026-12-02", meal_type: "dinner", recipe_slug: "rajma", servings: 4 });
  await signIn(page, "/profile");
  await page.getByRole("navigation", { name: "More" }).getByRole("link", { name: "Food diary" }).click();
  await expect(page.getByRole("heading", { name: "Food diary", level: 1 })).toBeVisible();
  await expect(page.getByText("Nothing logged yet.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Next day" })).toBeDisabled();

  // A recipe for lunch, from the safe recipe picker.
  await page.getByRole("button", { name: "Add a recipe to lunch" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("searchbox", { name: "Search recipes" }).fill("rajma");
  await dialog.getByRole("button", { name: /Rajma \d+ min/ }).click();
  await expect.poll(() => sb.diary).toEqual([expect.objectContaining({ entry_date: "2026-12-02", meal_type: "lunch", recipe_slug: "rajma" })]);
  const lunch = page.getByRole("region", { name: "Lunch" });
  await expect(lunch.getByRole("link", { name: /Rajma/ })).toBeVisible();
  const totals = page.getByRole("region", { name: "Logged today" });
  const kcal1 = Number((await totals.getByText(/kcal$/).textContent())!.replace(/\D/g, ""));
  expect(kcal1).toBeGreaterThan(0);

  await lunch.getByRole("button", { name: /More servings of Rajma/ }).click();
  await expect.poll(() => sb.diary[0]?.servings).toBe("1.5");
  await expect(lunch.getByText(/^1½ servings|^1\.5 servings/)).toBeVisible();

  // Typed items are kept but never counted.
  await page.getByRole("button", { name: "Type something else for breakfast" }).click();
  await page.getByRole("textbox", { name: /What else did you have for breakfast/ }).fill("  2 rotis and chai ");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  const breakfast = page.getByRole("region", { name: "Breakfast" });
  await expect(breakfast.getByText("2 rotis and chai")).toBeVisible();
  await expect(breakfast.getByText("Not counted")).toBeVisible();
  await expect(totals.getByText(/1 item isn’t counted/)).toBeVisible();

  // Today's planned dinner, once.
  await page.getByRole("button", { name: "Add today’s planned meals (1)" }).click();
  await expect(page.getByRole("region", { name: "Dinner" }).getByRole("link", { name: /Rajma/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /planned meals/ })).toHaveCount(0);
  expect(sb.diary).toHaveLength(3);

  await breakfast.getByRole("button", { name: "Remove 2 rotis and chai" }).click();
  await expect(breakfast.getByText("2 rotis and chai")).toHaveCount(0);
  expect(sb.diary).toHaveLength(2);

  // Earlier days and the weekly view.
  await page.getByRole("button", { name: "Previous day" }).click();
  await expect(page.getByText("Yesterday")).toBeVisible();
  await expect(page.getByText("Nothing logged yet.")).toBeVisible();
  const week = page.getByRole("region", { name: "Last 7 days" });
  await expect(week.getByRole("row")).toHaveCount(8);
  await page.getByRole("button", { name: "Back to today" }).click();
  await expect(page.getByRole("region", { name: "Dinner" }).getByRole("link", { name: /Rajma/ })).toBeVisible();
});

test("food diary asks visitors to sign in", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/diary");
  await expect(page.locator("#main").getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login?next=/diary");
});
