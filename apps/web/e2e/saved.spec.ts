import { expect, test } from "@playwright/test";
import { mockSupabase, signIn } from "./mock-supabase";

const onboarded = { onboarding_completed_at: "2026-01-01T00:00:00Z", diet: "no_preference" };

test("saved recipes: search, sort and collections", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: onboarded });
  sb.saved.push("rajma", "jeera-rice", "chana-masala"); // newest first
  await signIn(page, "/saved");
  await expect(page).toHaveURL("/saved");
  const titles = page.getByRole("region", { name: "Your saved recipes" }).getByRole("heading", { level: 3 });
  await expect(page.getByText("3 recipes", { exact: true })).toBeVisible();
  await expect(titles).toHaveText([/Rajma/, /Jeera Rice/, /Chana Masala/]);

  await page.getByRole("combobox", { name: "Sort" }).selectOption({ label: "A–Z" });
  await expect(titles).toHaveText([/Chana Masala/, /Jeera Rice/, /Rajma/]);
  await page.getByRole("searchbox", { name: "Search saved recipes" }).fill("chana");
  await expect(page.getByText("1 recipe", { exact: true })).toBeVisible();
  await expect(titles).toHaveText([/Chana Masala/]);
  await page.getByRole("searchbox", { name: "Search saved recipes" }).fill("biryani");
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(page.getByText("3 recipes", { exact: true })).toBeVisible();

  // Create a collection and put a recipe in it.
  await page.getByRole("button", { name: "New collection" }).click();
  await page.getByRole("textbox", { name: "Collection name" }).fill("  Weeknight   dinners ");
  await page.getByRole("button", { name: "Create" }).click();
  await expect(page.getByRole("button", { name: /^Weeknight dinners 0$/ })).toHaveAttribute("aria-pressed", "true");
  expect(sb.collections.map((c) => c.name)).toEqual(["Weeknight dinners"]);
  await expect(page.getByText(/No recipes in “Weeknight dinners” yet/)).toBeVisible();

  await page.getByRole("button", { name: /^All saved/ }).click();
  await page.getByRole("button", { name: "Collections for Rajma" }).click();
  await page.getByRole("checkbox", { name: "Weeknight dinners" }).check();
  await expect.poll(() => sb.collectionItems.map((i) => i.recipe_slug)).toEqual(["rajma"]);
  await expect(page.getByRole("button", { name: "Collections for Rajma" })).toHaveText("In 1 collection");
  // A second collection made straight from the picker gets the recipe too.
  await page.getByRole("textbox", { name: "New collection name" }).fill("Protein");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("checkbox", { name: "Protein" })).toBeChecked();
  await page.getByRole("button", { name: "Done" }).click();
  // Names are unique per person, whatever the case.
  await page.getByRole("button", { name: "New collection" }).click();
  await page.getByRole("textbox", { name: "Collection name" }).fill("protein");
  await page.getByRole("button", { name: "Create" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "You already have a collection called “protein”." })).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();

  await page.getByRole("button", { name: /^Weeknight dinners 1$/ }).click();
  await expect(page.getByText("1 recipe", { exact: true })).toBeVisible();
  await expect(titles).toHaveText([/Rajma/]);

  await page.getByRole("button", { name: "Rename Weeknight dinners" }).click();
  await page.getByRole("textbox", { name: "New name" }).fill("Dinners");
  await page.getByRole("button", { name: "Rename", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Dinners", level: 2 })).toBeVisible();
  expect(sb.collections.map((c) => c.name)).toEqual(["Dinners", "Protein"]);

  await page.getByRole("button", { name: "Delete Dinners" }).click();
  await page.getByRole("button", { name: "Keep it" }).click();
  await page.getByRole("button", { name: "Delete Dinners" }).click();
  await page.getByRole("button", { name: "Delete collection" }).click();
  await expect(page.getByRole("button", { name: /^All saved 3$/ })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => sb.collections.map((c) => c.name)).toEqual(["Protein"]);
  expect(sb.saved).toHaveLength(3); // recipes stay saved

  // Unsaving takes the recipe out of its collections.
  await page.getByRole("button", { name: "Remove from saved: Rajma" }).click();
  await expect(page.getByRole("button", { name: /^Protein 0$/ })).toBeVisible();
});

test("recently viewed recipes are kept on the device, even when signed out", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/recipes/rajma");
  const viewed = (slug: string) => page.waitForFunction((s) => localStorage.getItem("recently-viewed")?.includes(s), slug);
  await viewed("rajma");
  await page.goto("/recipes/jeera-rice");
  await viewed("jeera-rice");
  await page.goto("/saved");
  const recent = page.getByRole("region", { name: "Recently viewed" });
  await expect(recent.getByRole("heading", { level: 3 })).toHaveText([/Jeera Rice/, /Rajma/]);
  await recent.getByRole("button", { name: "Clear" }).click();
  await expect(recent).toHaveCount(0);
});

test("recently cooked shows what you logged", async ({ page }) => {
  const sb = await mockSupabase(page, { profile: onboarded });
  sb.cooked.push({ recipe_slug: "chana-masala", rating: 5 });
  await signIn(page, "/saved");
  await expect(page.getByText("Nothing saved yet")).toBeVisible();
  await expect(page.getByRole("region", { name: "Recently cooked" }).getByRole("link", { name: /Chana Masala/ })).toBeVisible();
});
