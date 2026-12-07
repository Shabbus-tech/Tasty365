import { expect, test, type Page } from "@playwright/test";
import { ONBOARDED, mockSupabase, signIn } from "./mock-supabase";

/** Discover shows 24 recipes at a time; tap "Load more" until the whole list is on the page. */
async function showAll(page: Page) {
  // Wait for the results first, or the loop could finish before the list has rendered.
  await expect(page.getByText(/^\d+ recipes?\b/)).toBeVisible();
  const more = page.getByRole("button", { name: "Load more recipes" });
  while (await more.isVisible()) await more.click();
}

test.describe("signed out", () => {
  test.beforeEach(async ({ page }) => {
    await mockSupabase(page);
  });

  test("home shows today's picks that open recipe pages @phone", async ({ page }) => {
    await page.goto("/");
    const picks = page.getByRole("heading", { name: "Today’s plate" }).locator("xpath=ancestor::section").getByRole("heading", { level: 3 }).getByRole("link");
    await expect(picks).toHaveCount(1);
    await picks.first().click();
    await expect(page).toHaveURL(/\/recipes\//);
    await expect(page.getByRole("heading", { name: /Nutrition/ })).toBeVisible();
  });

  test("discover filters and search, kept in the URL", async ({ page }) => {
    await page.goto("/discover");
    await expect(page.getByText(/^381 recipes/)).toBeVisible();
    await page.getByRole("button", { name: "Non-veg" }).click();
    await expect(page).toHaveURL(/diet=non_veg/);
    await expect(page.getByText(/^123 recipes/)).toBeVisible();
    await page.getByRole("button", { name: "All", exact: true }).click();
    await page.getByRole("searchbox", { name: "Search recipes" }).fill("rajma");
    await expect(page.getByText(/^3 recipes$/)).toBeVisible(); // Rajma, Rajma Chawal Bowl, and Dal Makhani (contains rajma)
    await page.goto("/discover?tag=high_protein&diet=veg");
    await showAll(page);
    await expect(page.getByRole("link", { name: /Moong Dal Chilla/ })).toBeVisible();
  });

  test("discover: sort, removable filter chips, load more and a helpful no-results state", async ({ page }) => {
    await page.goto("/discover");
    const cards = page.getByRole("main").getByRole("article");
    await expect(cards).toHaveCount(24);
    await expect(page.getByText("Showing 24 of 381")).toBeVisible();
    await page.getByRole("button", { name: "Load more recipes" }).click();
    await expect(cards).toHaveCount(48);

    await page.getByRole("combobox", { name: "Sort" }).selectOption("protein");
    await expect(page).toHaveURL(/sort=protein/);
    await expect(cards).toHaveCount(24); // back to the first page
    const protein = async (i: number) => Number((await cards.nth(i).getByText(/g protein/).innerText()).match(/[\d.]+/)![0]);
    expect(await protein(0)).toBeGreaterThanOrEqual(await protein(1));
    expect(await protein(1)).toBeGreaterThanOrEqual(await protein(23));

    await page.getByRole("button", { name: "Veg", exact: true }).click();
    await page.getByRole("searchbox", { name: "Search recipes" }).fill("zzzz");
    await expect(page.getByRole("heading", { name: "No recipes match" })).toBeVisible();
    await page.getByRole("button", { name: "Remove filter: “zzzz”" }).first().click();
    await expect(page).not.toHaveURL(/q=/);
    await expect(page).toHaveURL(/sort=protein/);
    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page).toHaveURL(/\/discover\?sort=protein$/);
    await expect(page.getByText(/^381 recipes/)).toBeVisible();
  });

  test("recipe page: nutrition, scaling, allergens, structured data", async ({ page }) => {
    await page.goto("/recipes/masoor-dal-tadka");
    await expect(page.getByRole("heading", { level: 1, name: "Masoor Dal Tadka" })).toBeVisible();
    await expect(page.getByText("Draft recipe:")).toBeVisible();
    await expect(page.getByText("Contains: Dairy / Milk.")).toBeVisible();
    const dal = page.getByRole("listitem").filter({ hasText: "Masoor dal (red lentils)" });
    await expect(dal).toContainText("150 g");
    await page.getByRole("button", { name: "More servings" }).click();
    await expect(page.getByText("5 servings")).toBeVisible();
    await expect(dal).toContainText("190 g");
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    expect(ld["@type"]).toBe("Recipe");
    expect(ld.nutrition.calories).toMatch(/kcal$/);
    await expect(page.getByRole("link", { name: "Sign in to save" })).toBeVisible();
  });

  test("cooking mode walks through steps", async ({ page }) => {
    await page.goto("/recipes/jeera-rice/cook");
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByText("Step 1 of 4")).toBeVisible();
    for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Next step" }).click();
    await page.getByRole("button", { name: "Finish" }).click();
    await expect(page.getByRole("heading", { name: "Enjoy your meal!" })).toBeVisible();
    await expect(page.getByRole("main").getByRole("link", { name: "Sign in" })).toBeVisible();
  });

  test("sitemap lists recipes", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toContain("https://tasty365.example/recipes/rajma");
  });
});

test.describe("signed in", () => {
  test("recipe cards show cuisine, diet, time, calories and protein, and the heart saves (one saved-list request)", async ({ page }) => {
    const sb = await mockSupabase(page, { profile: { onboarding_completed_at: "2026-01-01T00:00:00Z", diet: "no_preference" } });
    let savedListRequests = 0;
    page.on("request", (r) => r.method() === "GET" && r.url().includes("/rest/v1/saved_recipes") && savedListRequests++);
    await signIn(page, "/discover?q=rajma");
    const card = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Vegetarian Rajma", exact: true }) });
    await expect(card.getByText("Punjabi · Vegan")).toBeVisible();
    await expect(card.getByText(/\d+ min/)).toBeVisible();
    await expect(card.getByText(/\d+ kcal/)).toBeVisible();
    await expect(card.getByText(/\d+(\.\d)? g protein/)).toBeVisible();
    await card.getByRole("button", { name: "Save: Rajma" }).click();
    await expect(card.getByRole("button", { name: "Remove from saved: Rajma" })).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => sb.saved).toEqual(["rajma"]);
    expect(savedListRequests).toBe(1);
  });

  test("recipe page: add ingredients to grocery (once), share, print and similar recipes", async ({ page }) => {
    const sb = await mockSupabase(page, { profile: { onboarding_completed_at: "2026-01-01T00:00:00Z", diet: "no_preference", household_size: 2 } });
    await signIn(page, "/recipes/rajma");
    await page.getByRole("button", { name: "Add to grocery list" }).click();
    await expect(page.getByText(/Added \d+ items to this week’s grocery list\./)).toBeVisible();
    const added = sb.grocery.length;
    expect(sb.grocery.map((g) => g.custom_label)).toContain("Rajma (red kidney beans, dry) — 100 g (Rajma)");
    await page.getByRole("button", { name: "Add to grocery list" }).click(); // no duplicates
    await expect(page.getByText("These are already on this week’s grocery list.")).toBeVisible();
    expect(sb.grocery.length).toBe(added);
    await page.getByRole("link", { name: "View list" }).click();
    await expect(page.getByText("Rajma (red kidney beans, dry) — 100 g (Rajma)")).toBeVisible();

    await page.goto("/recipes/rajma");
    await page.evaluate(() => {
      Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
      Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => undefined }, configurable: true });
      (window as unknown as { printed: boolean }).printed = false;
      window.print = () => ((window as unknown as { printed: boolean }).printed = true);
    });
    await page.getByRole("button", { name: "Share" }).click();
    await expect(page.getByRole("status").getByText("Link copied")).toBeVisible();
    await page.getByRole("button", { name: "Print" }).click();
    expect(await page.evaluate(() => (window as unknown as { printed: boolean }).printed)).toBe(true);
    const similar = page.getByRole("region", { name: "You might also like" });
    await expect(similar.getByRole("article")).toHaveCount(4);
    await expect(similar.getByRole("link", { name: /Rajma Chawal Bowl/ })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/recipes\/rajma$/);
  });

  test("save a recipe, see it in Saved, log it as cooked", async ({ page }) => {
    const sb = await mockSupabase(page, { profile: { onboarding_completed_at: "2026-01-01T00:00:00Z", diet: "no_preference" } });
    await signIn(page, "/recipes/rajma");
    await expect(page).toHaveURL("/recipes/rajma");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByRole("button", { name: "Saved" })).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => sb.saved).toEqual(["rajma"]);

    await page.goto("/saved");
    await expect(page.getByRole("region", { name: "Your saved recipes" }).getByRole("link", { name: /Rajma/ })).toBeVisible();

    await page.goto("/recipes/rajma/cook");
    await page.getByRole("button", { name: "Start" }).click();
    while (await page.getByRole("button", { name: "Next step" }).isVisible()) await page.getByRole("button", { name: "Next step" }).click();
    await page.getByRole("button", { name: "Finish" }).click();
    await page.getByRole("radio", { name: "4 stars" }).click();
    await page.getByRole("button", { name: "I cooked this" }).click();
    await expect(page.getByText("Added to your cooking history")).toBeVisible();
    await expect.poll(() => sb.cooked).toEqual([expect.objectContaining({ recipe_slug: "rajma", rating: 4 })]);
  });

  test("vegetarian with dairy and mustard allergies gets safe results and warnings", async ({ page }) => {
    await mockSupabase(page, { profile: ONBOARDED });
    await signIn(page, "/discover");
    await expect(page).toHaveURL("/discover");
    // Recipes with dairy, mustard or meat are hidden; unchecked recipes are shown with a note.
    await expect(page.getByText(/^\d+ recipes · \d+ hidden based on your diet and allergies/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Paneer/ })).toHaveCount(0);

    await page.goto("/recipes/vegetable-upma");
    await expect(page.getByText(/haven’t been checked by our team yet/)).toBeVisible();
    await expect(page.getByText("Contains mustard, which you listed as an allergy.")).toBeVisible();

    await page.goto("/recipes/chicken-curry");
    await expect(page.getByText(/doesn’t match your diet \(Vegetarian\)/)).toBeVisible();
  });
});

test("salads collection: international salads with calculated nutrition", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/");
  await page.getByRole("navigation", { name: "Browse categories" }).getByRole("link", { name: "Salads", exact: true }).click();
  await expect(page).toHaveURL(/type=salad/);
  await expect(page.getByText(/^22 recipes/)).toBeVisible();
  for (const name of ["Greek Salad", "Caprese Salad", "Tabbouleh", "Protein Power Salad", "Fattoush"]) {
    await expect(page.getByRole("link", { name: new RegExp(name) })).toBeVisible();
  }
  await page.goto("/recipes/paneer-salad");
  await expect(page.getByText(/serves 2 · approximate/)).toBeVisible();
  await expect(page.getByText(/Approximate: Paneer has no entry/)).toBeVisible();
});

test("soups collection and a new international recipe", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/discover");
  await page.getByRole("button", { name: "Soups", exact: true }).click();
  await expect(page).toHaveURL(/type=soup/);
  await expect(page.getByText(/^49 recipes/)).toBeVisible();
  await showAll(page);
  await expect(page.getByRole("link", { name: /Miso Tofu Soup/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Minestrone Soup/ })).toBeVisible();
  // Vegan narrows within the collection; Non-veg + Chicken finds the chicken soups.
  await page.getByRole("button", { name: "Vegan", exact: true }).click();
  await expect(page).toHaveURL(/diet=vegan/);
  await showAll(page);
  await expect(page.getByRole("link", { name: /Palak Paneer Soup/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Miso Tofu Soup/ })).toBeVisible();
  await page.getByRole("button", { name: "Non-veg", exact: true }).click();
  await page.getByRole("group", { name: "Non-veg type" }).getByRole("button", { name: "Chicken", exact: true }).click();
  await showAll(page);
  await expect(page.getByRole("link", { name: /Chicken Sweet Corn Soup/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Prawn Tom Yum/ })).toHaveCount(0);
  await page.goto("/recipes/chicken-burrito-bowl");
  await expect(page.getByRole("heading", { name: "Chicken Burrito Bowl" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Nutrition/ })).toBeVisible();
});

test("non-veg shows egg / chicken / mutton / fish / prawn choices", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/discover");
  await expect(page.getByRole("group", { name: "Non-veg type" })).toHaveCount(0);
  await page.getByRole("button", { name: "Non-veg" }).click();
  const types = page.getByRole("group", { name: "Non-veg type" });
  for (const t of ["Egg", "Chicken", "Mutton", "Beef", "Fish", "Prawn"]) await expect(types.getByRole("button", { name: t, exact: true })).toBeVisible();
  await types.getByRole("button", { name: "Mutton", exact: true }).click();
  await expect(page.getByText(/^21 recipes/)).toBeVisible();
  await showAll(page);
  await expect(page.getByRole("link", { name: /Rogan Josh/ })).toBeVisible();
  await types.getByRole("button", { name: "Chicken", exact: true }).click();
  await expect(page).toHaveURL(/meat=chicken/);
  await showAll(page);
  await expect(page.getByRole("link", { name: /Grilled Chicken Tikka/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Kerala Fish Curry/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Veg", exact: true }).click();
  await expect(page).not.toHaveURL(/meat=/);
  await expect(page.getByRole("group", { name: "Non-veg type" })).toHaveCount(0);
});

test("lighter and hearty collections from the home page", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/");
  await page.getByRole("navigation", { name: "Browse categories" }).getByRole("link", { name: "Hearty" }).click();
  await expect(page).toHaveURL(/col=hearty/);
  await expect(page.getByText(/^65 recipes/)).toBeVisible();
  await showAll(page);
  await expect(page.getByRole("link", { name: /Rajma Chawal Bowl/ })).toBeVisible();
  await page.goto("/discover?col=lighter");
  await expect(page.getByText(/^39 recipes/)).toBeVisible();
  await showAll(page);
  await expect(page.getByRole("link", { name: /Rajma Chawal Bowl/ })).toHaveCount(0);
});
