import { expect, test } from "@playwright/test";
import { ONBOARDED, mockSupabase, signIn } from "./mock-supabase";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-02T08:00:00Z")); // Wednesday
});

test("My 365 Journey shows progress, streaks and milestones from the cooking log @phone", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: ONBOARDED });
  sb.cooked.push(
    { recipe_slug: "rajma", rating: 5, cooked_on: "2026-12-02" } as never,
    { recipe_slug: "vegetable-upma", rating: null, cooked_on: "2026-12-01" } as never,
    { recipe_slug: "rajma", rating: null, cooked_on: "2026-11-30" } as never,
  );
  await signIn(page, "/journey");
  await expect(page.getByRole("heading", { name: "My 365 Journey" })).toBeVisible();
  await expect(page.getByText("of 365 home-cooked meals")).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Meals towards 365" })).toHaveAttribute("aria-valuenow", "3");
  await expect(page.getByText("3 days", { exact: true })).toBeVisible(); // current streak
  await expect(page.getByRole("img", { name: "Cooked on 3 of the last 84 days" })).toBeVisible();
  await expect(page.getByText("First dish(achieved)")).toBeVisible();
  await expect(page.getByRole("link", { name: "Rajma" }).first()).toBeVisible();
});

test("journey asks signed-out visitors to sign in", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/journey");
  await expect(page.getByRole("link", { name: "Sign in" }).last()).toBeVisible();
});

test("planner: swap a meal's recipe and move it to another day", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: { ...ONBOARDED, allergies: [], custom_allergies: [], disliked_ingredients: [] } });
  sb.plan.push({ id: 5, plan_date: "2026-12-02", meal_type: "lunch", recipe_slug: "rajma", servings: 3 });
  await signIn(page, "/planner");
  await page.getByRole("button", { name: "Swap Rajma for another recipe" }).click();
  await expect(page.getByRole("heading", { name: "Swap Rajma for…" })).toBeVisible();
  await page.getByLabel("Search recipes").fill("chana masala");
  await page.getByRole("dialog").getByRole("button", { name: /Chana Masala/ }).first().click();
  await expect(page.getByRole("link", { name: /Chana Masala/ })).toBeVisible();
  expect(sb.plan).toHaveLength(1);
  expect(sb.plan[0]).toMatchObject({ plan_date: "2026-12-02", meal_type: "lunch", servings: 3 });
  expect(sb.plan[0]!.recipe_slug).toMatch(/chana-masala/);

  const title = (await page.getByRole("link", { name: /Chana Masala/ }).first().textContent())!;
  await page.getByRole("button", { name: `Move ${title} to another day or meal` }).click();
  const move = page.getByRole("dialog", { name: `Move ${title}` });
  await move.getByLabel("Day").selectOption({ label: "Thu 3 Dec" });
  await move.getByLabel("Meal").selectOption("dinner");
  await move.getByRole("button", { name: "Move", exact: true }).click();
  await expect.poll(() => sb.plan.map((e) => `${e.plan_date} ${e.meal_type}`)).toEqual(["2026-12-03 dinner"]);
  await expect(page.getByRole("region", { name: "Dinner, Thu 3 Dec" }).getByRole("link", { name: title })).toBeVisible();
});

test("what can I cook: time and meal filters, kept in the URL", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/what-can-i-cook?have=onion,tomato");
  const count = async () => Number((await page.getByRole("heading", { name: /recipes? you can make/ }).textContent())!.split(" ")[0]);
  const all = await count();
  await page.getByLabel("Ready in").selectOption("20");
  await expect(page).toHaveURL(/time=20/);
  await expect.poll(count).toBeLessThan(all);
  await page.getByLabel("Meal").selectOption("breakfast");
  await expect(page).toHaveURL(/have=onion,tomato.*meal=breakfast|meal=breakfast.*have=onion,tomato/);
  await page.reload();
  await expect(page.getByLabel("Meal")).toHaveValue("breakfast");
  await expect(page.getByLabel("Ready in")).toHaveValue("20");
});
