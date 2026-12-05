import { expect, test } from "@playwright/test";
import { ONBOARDED, mockSupabase, signIn } from "./mock-supabase";

test("recipe page: balance score, all nutrients with % Daily Value, metric units", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/recipes/palak-dal");
  const balance = page.getByRole("region", { name: "Balance score" });
  await expect(balance.getByRole("img", { name: /Balance score \d+(\.\d)? out of 10/ })).toBeVisible();
  await expect(balance.getByText(/Well balanced|Moderately balanced|Less balanced/)).toBeVisible();
  await expect(balance.getByText("Helps balance")).toBeVisible();
  await expect(balance.getByText(/^Added sugar \d/)).toBeVisible();

  const nutrition = page.getByRole("region", { name: /^Nutrition/ });
  await expect(nutrition.getByRole("row", { name: /Sodium .* mg \d+%/ })).toBeVisible();
  await nutrition.getByText("View all nutrients").click();
  await expect(nutrition.getByRole("row", { name: /Iron .* mg \d+%/ })).toBeVisible();
  await expect(nutrition.getByRole("row", { name: /Vitamin C/ })).toBeVisible();

  const dal = page.getByRole("region", { name: "Ingredients" }).getByRole("listitem").filter({ hasText: "Toor dal" });
  await page.getByRole("radio", { name: "Grams (metric)" }).click();
  await expect(page.getByText(/Gram weights are converted/)).toBeVisible();
  const spinach = page.getByRole("listitem").filter({ hasText: /^.*Spinach/ }).first();
  await expect(spinach).toContainText(/\d+ g/);
  await expect(dal).toContainText("150 g");
});

test("add a recipe's ingredients to this week's grocery list", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: ONBOARDED });
  await signIn(page, "/recipes/jeera-rice");
  await page.getByRole("button", { name: "Add to grocery list" }).click();
  await expect(page.getByText(/Added \d+ items to this week’s grocery list/)).toBeVisible();
  expect(sb.grocery.length).toBeGreaterThan(2);
  expect(sb.grocery.every((g) => /\(Jeera Rice\)$/.test(String(g.custom_label)))).toBe(true);
  expect(sb.grocery.some((g) => /Water/.test(String(g.custom_label)))).toBe(false);
});

test("cooking mode offers a timer for timed steps", async ({ page }) => {
  await page.clock.install();
  await mockSupabase(page);
  await page.goto("/recipes/jeera-rice/cook");
  await page.getByRole("button", { name: "Start" }).click();
  let found = false;
  for (let i = 0; i < 4 && !found; i++) {
    const timer = page.getByRole("button", { name: /Start \d+-minute timer/ });
    if (await timer.count()) {
      await timer.click();
      await expect(page.getByRole("timer")).toBeVisible();
      await page.clock.runFor(20_000);
      await expect(page.getByRole("timer")).not.toHaveText(/^\d+:00$/);
      await page.getByRole("button", { name: "Pause timer" }).click();
      await expect(page.getByRole("button", { name: "Resume timer" })).toBeVisible();
      found = true;
    } else await page.getByRole("button", { name: "Next step" }).click();
  }
  expect(found).toBe(true);
});

test("what can I cook: pick ingredients, get ranked recipes @phone", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/what-can-i-cook");
  await expect(page.getByRole("heading", { name: "Pick a few ingredients to start" })).toBeVisible();
  await page.getByRole("button", { name: "Egg", exact: true }).click();
  await page.getByRole("button", { name: "Onion", exact: true }).click();
  await page.getByLabel("Search ingredients").fill("tomat");
  await page.getByRole("button", { name: "Tomato", exact: true }).click();
  await expect(page).toHaveURL(/have=egg,onion,tomato/);
  await expect(page.getByRole("heading", { name: /\d+ recipes you can make/ })).toBeVisible();
  await expect(page.getByText(/You have \d+ of \d+/).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Egg Bhurji/ })).toBeVisible();
});

test("explore categories links into Discover with filters", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/explore");
  await expect(page.getByRole("heading", { name: "Explore categories" })).toBeVisible();
  await page.getByRole("link", { name: /^Mutton \d+ recipes$/ }).click();
  await expect(page).toHaveURL(/diet=non_veg&meat=mutton/);
  await expect(page.getByRole("link", { name: /Rogan Josh/ })).toBeVisible();
});

test("method steps show their ingredients and amounts, follow servings, and explain cooking words", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/recipes/chicken-burrito-bowl");
  const method = page.getByRole("region", { name: "Method" });
  const first = method.getByRole("listitem").first();
  await expect(first.getByText("150 g", { exact: true })).toBeVisible();
  await expect(first.getByText(/Brown rice/).last()).toBeVisible();
  await page.getByRole("button", { name: "Fewer servings" }).click();
  await page.getByRole("button", { name: "Fewer servings" }).click();
  await expect(first.getByText("75 g", { exact: true })).toBeVisible();
  await expect(method.getByText(/Simmer:/)).toBeVisible();
});

test("cook step-by-step: prepare screen, step bar, arrow keys and each step's ingredients", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/recipes/andhra-chicken-biryani/cook");
  await expect(page.getByRole("heading", { name: "Prepare to cook" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Equipment" })).toBeVisible();
  await expect(page.getByText("Stove", { exact: true })).toBeVisible();
  const steps = page.getByRole("navigation", { name: "Steps" });
  await expect(steps.getByRole("button", { name: "Go to: Prepare to cook" })).toHaveAttribute("aria-current", "step");
  // Jumping by the step bar is safe to retry while the page finishes loading.
  await expect(async () => {
    await steps.getByRole("button", { name: "Go to: Step 2" }).click();
    await expect(page.getByText("Step 2 of 8")).toBeVisible({ timeout: 500 });
  }).toPass();
  const side = page.getByRole("complementary", { name: "For this step" });
  await expect(side.getByText(/Chicken/)).toBeVisible();
  await expect(side.getByText(/Curd/)).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByText("Step 1 of 8")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Step 2 of 8")).toBeVisible();
});
