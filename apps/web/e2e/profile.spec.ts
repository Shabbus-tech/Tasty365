import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { mockSupabase, signIn } from "./mock-supabase";

const onboarded = { onboarding_completed_at: "2026-01-01T00:00:00Z", diet: "no_preference", diets: ["no_preference"], household_size: 3 };

test("profile sections: plan, preferences with direct edit links", async ({ page }) => {
  await mockSupabase(page, { profile: { ...onboarded, display_name: "Asha" } });
  await signIn(page, "/profile");
  await expect(page).toHaveURL("/profile");
  const nav = page.getByRole("navigation", { name: "Profile sections" });
  await expect(nav.getByRole("link")).toHaveText(["Account", "Plan", "Food preferences", "Family", "Your data"]);
  await expect(page.getByText("We call you Asha")).toBeVisible();

  const plan = page.getByRole("region", { name: "Your plan" });
  await expect(plan.getByText("Free", { exact: true })).toBeVisible();
  await expect(plan.getByText("Save up to 10 recipes")).toBeVisible();

  const prefs = page.getByRole("region", { name: "Food preferences" });
  await expect(prefs.getByRole("heading", { level: 3 })).toHaveText(["Diet & allergies", "Cuisines", "Goals", "Your kitchen"]);
  await expect(prefs.getByText("3 people")).toBeVisible();
  await prefs.getByRole("link", { name: "Edit kitchen" }).click();
  await expect(page).toHaveURL("/onboarding?step=household");
  await expect(page.getByRole("heading", { name: "Your kitchen", level: 1 })).toBeVisible();
});

test("family members: add with allergy consent, recipes respect them, switch off, edit and remove", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: onboarded });
  await signIn(page, "/profile");
  const family = page.getByRole("region", { name: "Family" });
  await family.getByRole("button", { name: "Add a family member" }).click();
  const form = page.getByRole("form", { name: "Add a family member" });
  await form.getByRole("textbox", { name: "Name or nickname" }).fill("  Aarav ");
  await form.getByRole("checkbox", { name: "Peanuts" }).click();
  await form.getByRole("button", { name: "Save" }).click();
  await expect(form.getByRole("alert")).toHaveText(/confirm we may store their allergy information/);
  expect(sb.family).toEqual([]);
  await form.getByRole("checkbox", { name: /storing their allergy information/ }).check();
  await form.getByRole("button", { name: "Save" }).click();
  await expect(family.getByText("Suggestions suit you and Aarav.")).toBeVisible();
  await expect(family.getByText(/Allergic to Peanuts/)).toBeVisible();
  expect(sb.family).toEqual([expect.objectContaining({ name: "Aarav", allergies: ["peanuts"], included: true, allergy_data_consent_at: expect.any(String) })]);

  // Names are unique per account.
  await family.getByRole("button", { name: "Add a family member" }).click();
  await page.getByRole("textbox", { name: "Name or nickname" }).fill("aarav");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "You already have someone called “aarav”." })).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();

  // A recipe with peanuts names who it doesn't suit, and Discover hides it.
  await page.goto("/recipes/sabudana-khichdi");
  await expect(page.getByText("Contains Peanuts — Aarav is allergic.")).toBeVisible();
  await page.goto("/discover?q=sabudana");
  await expect(page.getByText(/hidden based on your family’s and your diet and allergies/)).toBeVisible();

  // Switched off: kept, but not applied.
  await page.goto("/profile");
  await family.getByRole("switch", { name: "Include Aarav" }).uncheck();
  await expect.poll(() => sb.family[0]?.included).toBe(false);
  await expect(family.getByText("Suggestions suit you and Aarav.")).toHaveCount(0);
  await page.goto("/recipes/sabudana-khichdi");
  await expect(page.getByText(/Aarav is allergic/)).toHaveCount(0);

  await page.goto("/profile");
  await family.getByRole("button", { name: "Edit Aarav" }).click();
  await page.getByRole("checkbox", { name: "Vegetarian", exact: true }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(family.getByText(/^Vegetarian/)).toBeVisible();
  expect(sb.family[0]).toMatchObject({ diets: ["vegetarian"], allergies: ["peanuts"] });

  await family.getByRole("button", { name: "Remove Aarav" }).click();
  await family.getByRole("button", { name: "Keep" }).click();
  await family.getByRole("button", { name: "Remove Aarav" }).click();
  await family.getByRole("button", { name: "Remove", exact: true }).click();
  await expect.poll(() => sb.family).toEqual([]);
  await expect(family.getByText("Aarav")).toHaveCount(0);
});

test("download my data gives a JSON copy of everything stored", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: onboarded });
  sb.saved.push("rajma");
  sb.family.push({ id: 1, name: "Dadi", diets: ["vegetarian"], allergies: [], custom_allergies: [], disliked_ingredients: [], included: true, allergy_data_consent_at: null });
  await signIn(page, "/profile");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download my data" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^my-data-\d{4}-\d{2}-\d{2}\.json$/);
  const data = JSON.parse(readFileSync((await file.path())!, "utf8"));
  expect(data.account.email).toBe("asha@example.com");
  expect(data.tables.saved_recipes).toEqual([{ recipe_slug: "rajma" }]);
  expect(data.tables.household_members).toEqual([expect.objectContaining({ name: "Dadi" })]);
  expect(data.tables.profiles[0]).toMatchObject({ household_size: 3 });
  await expect(page.getByText("Your data has been downloaded.")).toBeVisible();
});
