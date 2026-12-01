import { expect, test } from "@playwright/test";
import { ONBOARDED, mockSupabase, signIn } from "./mock-supabase";

// Regression: users who chose allergies during onboarding saw no recipes at all.
test("users with allergies still see recipes, with a clear allergen note @phone", async ({ page }) => {
  await mockSupabase(page, { profile: ONBOARDED }); // vegetarian, dairy allergy, custom "mustard"
  await signIn(page, "/discover");
  const count = page.getByText(/^\d+ recipes?/);
  await expect(count).toBeVisible();
  expect(Number((await count.textContent())!.split(" ")[0])).toBeGreaterThan(10);
  await expect(page.getByText(/Recipes containing your allergens are hidden/)).toBeVisible();

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Today’s plate" })).toBeVisible();
  await expect(page.getByText("No recipes match your preferences yet.")).toHaveCount(0);
  await page.locator("#plate-title").getByRole("link").click();
  await expect(page.getByText(/haven’t been checked by our team yet/)).toBeVisible();
});
