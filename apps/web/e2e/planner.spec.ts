import { expect, test } from "@playwright/test";
import { mockSupabase, signIn } from "./mock-supabase";

// Wednesday 2 Dec 2026 in India → the week runs Mon 30 Nov – Sun 6 Dec.
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-02T06:00:00Z"));
});

const onboarded = { onboarding_completed_at: "2026-01-01T00:00:00Z", diet: "no_preference", household_size: 4 };
// "Fill empty slots" and planning beyond 2 days are Premium.
const premium = { premium: true, today: "2026-12-02" };

test("signed-out visitors are asked to sign in", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/planner");
  await expect(page.getByText(/Sign in to plan your week/)).toBeVisible();
});

test("plan meals, change servings, remove, fill the week and share with the cook", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: onboarded, ...premium });
  await signIn(page, "/planner");
  await expect(page).toHaveURL("/planner");
  await expect(page.getByText("30 Nov – 6 Dec").first()).toBeVisible();
  await expect(page.getByText("Today")).toBeVisible();

  await page.getByRole("button", { name: "Add lunch on Thu 3 Dec" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("searchbox", { name: "Search recipes" }).fill("rajma");
  await dialog.getByRole("button", { name: /Rajma \d+ min/ }).click();
  await expect.poll(() => sb.plan).toEqual([expect.objectContaining({ plan_date: "2026-12-03", meal_type: "lunch", recipe_slug: "rajma", servings: 4 })]);

  const thursday = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: /Thursday 3 Dec/ }) });
  await expect(thursday.getByRole("link", { name: "Rajma" })).toBeVisible();
  await thursday.getByRole("button", { name: "More servings" }).click();
  await expect.poll(() => sb.plan[0]?.servings).toBe(5);

  await page.getByRole("button", { name: "Fill empty slots" }).click();
  // Wed–Sun: 5 days × breakfast/lunch/dinner, minus Thursday lunch already planned.
  await expect.poll(() => sb.plan.length).toBe(15);
  expect(sb.plan.every((e) => e.plan_date >= "2026-12-02")).toBe(true);

  const share = page.getByRole("link", { name: "Share on WhatsApp" });
  const href = decodeURIComponent((await share.getAttribute("href"))!);
  expect(href).toMatch(/^https:\/\/wa\.me\/\?text=/);
  expect(href).toContain("*Thursday 3 Dec*");
  expect(href).toContain("Lunch: Rajma (राजमा) — for 5");

  await thursday.getByRole("button", { name: "Remove Rajma" }).click();
  await expect.poll(() => sb.plan.some((e) => e.recipe_slug === "rajma" && e.plan_date === "2026-12-03")).toBe(false);
});

test("the recipe picker never offers unsuitable recipes", async ({ page }) => {
  await mockSupabase(page, { profile: { ...onboarded, diet: "vegetarian" }, ...premium });
  await signIn(page, "/planner");
  await page.getByRole("button", { name: "Add dinner on Fri 4 Dec" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: /Rajma \d+ min/ })).toBeVisible();
  await expect(dialog.getByRole("button", { name: /Chicken/ })).toHaveCount(0);
  await expect(dialog.getByText(/hidden based on your diet/)).toBeVisible();
});

test("grocery list: combined amounts, ticks, custom items and sharing", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: onboarded });
  sb.plan.push(
    { id: 1, plan_date: "2026-12-03", meal_type: "lunch", recipe_slug: "rajma", servings: 4 },
    { id: 2, plan_date: "2026-12-04", meal_type: "dinner", recipe_slug: "chana-masala", servings: 4 },
  );
  await signIn(page, "/grocery");
  await expect(page).toHaveURL("/grocery");
  const onion = page.getByRole("listitem").filter({ hasText: /^Onion/ });
  await expect(onion).toContainText("4 medium"); // 2 + 2
  await expect(onion).toContainText("For Rajma, Chana Masala");
  await expect(page.getByText("Spices & pantry (check before buying)")).toBeVisible();

  // Change how much to buy; it's kept and used when sharing.
  await onion.getByRole("button", { name: "Change amount of Onion (now 4 medium)" }).click();
  await onion.getByRole("textbox", { name: "Amount of Onion" }).fill("1 kg");
  await onion.getByRole("button", { name: "Save" }).click();
  await expect(onion.getByRole("button", { name: /Change amount of Onion \(now 1 kg\)/ })).toContainText("(edited)");
  await expect.poll(() => sb.grocery).toEqual([expect.objectContaining({ item_key: "onion", amount: "1 kg" })]);
  let href = decodeURIComponent((await page.getByRole("link", { name: "Share on WhatsApp" }).getAttribute("href"))!);
  expect(href).toContain("• Onion (प्याज) — 1 kg");

  // Bought items move to their own section, and can be moved back.
  await onion.getByRole("checkbox", { name: "Bought Onion" }).click(); // the row moves to "Bought"
  await expect.poll(() => sb.grocery).toEqual([expect.objectContaining({ item_key: "onion", checked: true, amount: "1 kg" })]);
  const bought = page.getByRole("region", { name: "Bought (1)" });
  await expect(bought.getByText("Onion")).toBeVisible();
  await expect(page.getByText(/^1 of \d+ bought$/)).toBeVisible();

  await page.getByRole("textbox", { name: "Add an item" }).fill("Brown  bread");
  await page.getByRole("textbox", { name: "How much" }).fill("2 loaves");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Brown bread")).toBeVisible();
  expect(sb.grocery.some((g) => g.custom_label === "Brown bread" && g.amount === "2 loaves")).toBe(true);

  href = decodeURIComponent((await page.getByRole("link", { name: "Share on WhatsApp" }).getAttribute("href"))!);
  expect(href).toContain("Grocery list: 30 Nov – 6 Dec");
  expect(href).not.toContain("• Onion");
  expect(href).toContain("• Brown bread — 2 loaves");

  await bought.getByRole("checkbox", { name: "Not bought yet: Onion" }).click();
  await expect(page.getByRole("region", { name: /^Bought/ })).toHaveCount(0);
  await expect.poll(() => sb.grocery.find((g) => g.item_key === "onion")?.checked).toBe(false);

  await page.getByRole("button", { name: "Remove Brown bread" }).click();
  await expect(page.getByText("Brown bread")).toBeHidden();
});

test("grocery list with no plan points to the planner", async ({ page }) => {
  await mockSupabase(page, { profile: onboarded });
  await signIn(page, "/grocery");
  await expect(page.getByRole("heading", { name: "Your grocery list is waiting!" })).toBeVisible();
  await page.getByRole("link", { name: "Plan my meals" }).click();
  await expect(page).toHaveURL(/\/planner/);
});

test("generate the week, see nutrition per day and week, suggest another meal, regenerate", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: { ...onboarded, diet: "vegetarian" }, ...premium });
  await signIn(page, "/planner");
  await page.getByRole("button", { name: "Generate my weekly plan" }).click();
  await expect.poll(() => sb.plan.length).toBe(15); // Wed–Sun × breakfast, lunch, dinner

  const week = page.getByRole("region", { name: /This week per person · average of 5 planned days/ });
  await expect(week.getByText(/^[\d,]+ kcal$/)).toBeVisible();
  await expect(week.getByText(/Snacks and drinks you don’t plan aren’t counted/)).toBeVisible();
  const thursday = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: /Thursday 3 Dec/ }) });
  await expect(thursday.getByText(/^[\d,]+ kcal · [\d.]+ g protein\*?$/)).toBeVisible();

  // One tap swaps a single meal for another suitable one.
  const before = sb.plan.find((e) => e.plan_date === "2026-12-03" && e.meal_type === "lunch")!.recipe_slug;
  await thursday.getByRole("button", { name: /^Suggest another lunch instead of/ }).click();
  await expect.poll(() => sb.plan.find((e) => e.plan_date === "2026-12-03" && e.meal_type === "lunch")?.recipe_slug).not.toBe(before);
  expect(sb.plan).toHaveLength(15);

  // Regenerate asks first, then replaces the remaining days with a different, still-full week.
  const old = sb.plan.map((e) => `${e.plan_date}|${e.meal_type}|${e.recipe_slug}`).sort();
  await page.getByRole("button", { name: "Regenerate" }).click();
  await page.getByRole("button", { name: "Keep my plan" }).click();
  expect(sb.plan.map((e) => `${e.plan_date}|${e.meal_type}|${e.recipe_slug}`).sort()).toEqual(old);
  await page.getByRole("button", { name: "Regenerate" }).click();
  await page.getByRole("button", { name: "Replace meals" }).click();
  // New meals are added first and the old ones removed after, so wait for the second step.
  await expect.poll(() => sb.plan.length > 15 || sb.plan.every((e) => old.includes(`${e.plan_date}|${e.meal_type}|${e.recipe_slug}`))).toBe(false);
  expect(sb.plan).toHaveLength(15);
  expect(sb.plan.filter((e) => !old.includes(`${e.plan_date}|${e.meal_type}|${e.recipe_slug}`)).length).toBeGreaterThanOrEqual(8);
  expect(new Set(sb.plan.map((e) => `${e.plan_date}|${e.meal_type}`)).size).toBe(15);
});
