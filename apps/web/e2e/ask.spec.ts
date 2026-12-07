import { expect, test } from "@playwright/test";
import { mockSupabase, signIn } from "./mock-supabase";

test("ask: example question, understood chips, recipes, shareable URL", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/");
  await page.getByRole("link", { name: "ask in your own words" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Ask /);
  await page.getByRole("button", { name: "High-protein breakfast" }).click();
  await expect(page).toHaveURL("/ask?q=High-protein%20breakfast");
  const answer = page.getByRole("region", { name: "Answer" });
  await expect(answer.getByRole("list", { name: "Understood as" }).getByRole("listitem")).toHaveText(["Breakfast", "High protein"]);
  await expect(answer.getByRole("article").first()).toBeVisible();
  await expect(page.getByText(/No AI is used/)).toBeVisible();

  // Typed question with ingredients.
  await page.getByLabel("Your question").fill("what can I make with paneer and spinach");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(answer.getByText("Recipes that use paneer and spinach, best match first.")).toBeVisible();
  await expect(answer.getByText(/You’d also need|You have the main ingredients/).first()).toBeVisible();

  // Back returns to the previous answer.
  await page.goBack();
  await expect(answer.getByRole("list", { name: "Understood as" }).getByRole("listitem")).toHaveText(["Breakfast", "High protein"]);
});

test("ask: medical questions get a safe reply", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/ask?q=what%20should%20I%20eat%20for%20diabetes");
  await expect(page.getByRole("region", { name: "Answer" }).getByText(/can’t give medical, diet or weight advice/)).toBeVisible();
  await expect(page.getByRole("region", { name: "Answer" }).getByRole("article")).toHaveCount(0);
  const browse = page.getByRole("navigation", { name: "Find recipes by what’s in them" });
  await expect(browse.getByRole("link")).toHaveText(["High fibre", "High protein", "Lower sodium", "Lower saturated fat", "Balanced", "Lower sugar", "No added sugar", "Lighter meals"]);
  await browse.getByRole("link", { name: "High fibre" }).click();
  await expect(page).toHaveURL("/discover?tag=high_fibre");
});

test("ask: answers respect the signed-in user's allergies", async ({ page }) => {
  await mockSupabase(page, {
    profile: { onboarding_completed_at: "2026-01-01T00:00:00Z", diet: "vegetarian", diets: ["vegetarian"], allergies: ["peanuts"], allergy_data_consent_at: "2026-01-01T00:00:00Z" },
  });
  await signIn(page, "/ask?q=sabudana%20khichdi");
  const answer = page.getByRole("region", { name: "Answer" });
  await expect(answer.getByText("Safe for your profile")).toBeVisible();
  await expect(answer.getByRole("article")).toHaveCount(0);
  await expect(answer.getByText(/hidden/)).toBeVisible();
});

test("the home search sends questions to Ask and plain words to Discover", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/");
  const search = page.getByRole("searchbox", { name: "Search recipes" });
  await search.fill("quick vegetarian dinner under 30 minutes");
  await search.press("Enter");
  await expect(page).toHaveURL("/ask?q=quick%20vegetarian%20dinner%20under%2030%20minutes");
  await expect(page.getByRole("region", { name: "Answer" }).getByRole("article").first()).toBeVisible();

  await page.goto("/");
  await search.fill("paneer");
  await search.press("Enter");
  await expect(page).toHaveURL("/discover?q=paneer");
});

test("a question that reaches Discover's search still finds recipes", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/discover?q=quick+vegetarian+dinner+under+30+minutes");
  await expect(page.getByRole("heading", { name: /No recipe contains all those words/ })).toBeVisible();
  await expect(page.getByText(/^0 recipes/)).toHaveCount(0);
  await expect(page.getByRole("list", { name: "Understood as" }).getByRole("listitem")).toHaveText(["Dinner", "Ready in 30 min or less", "Vegetarian"]);
  await expect(page.getByRole("article").first()).toBeVisible();
  await page.getByRole("link", { name: "Open in Ask" }).click();
  await expect(page).toHaveURL("/ask?q=quick%20vegetarian%20dinner%20under%2030%20minutes");

  // A plain search that finds nothing still says so.
  await page.goto("/discover?q=xyzzy");
  await expect(page.getByRole("heading", { name: "No recipes match" })).toBeVisible();
  await expect(page.getByText("0 recipes", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ask in your own words" })).toHaveAttribute("href", "/ask?q=xyzzy");
});

test("ask: less sugar and no sugar use the sugar collections", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/ask?q=no%20sugar%20snacks");
  const answer = page.getByRole("region", { name: "Answer" });
  await expect(answer.getByRole("list", { name: "Understood as" }).getByRole("listitem")).toHaveText(["Snacks", "No added sugar"]);
  await expect(answer.getByRole("article").first()).toBeVisible();
  await page.goto("/ask?q=low%20sugar%20breakfast");
  await expect(answer.getByRole("list", { name: "Understood as" }).getByRole("listitem")).toHaveText(["Breakfast", "Lower sugar"]);
  await expect(answer.getByRole("article").first()).toBeVisible();
});

test("desserts: Discover chip and Ask both find them", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/discover");
  await page.getByRole("button", { name: "Desserts", exact: true }).click();
  await expect(page).toHaveURL(/type=dessert/);
  await expect(page.getByText(/^10 recipes/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Rice Kheer" })).toBeVisible();
  await page.goto("/ask?q=less%20sugar%20dessert");
  const answer = page.getByRole("region", { name: "Answer" });
  await expect(answer.getByRole("list", { name: "Understood as" }).getByRole("listitem")).toHaveText(["Lower sugar", "Desserts"]);
  await expect(answer.getByRole("heading", { name: "Strawberry Elaichi Shrikhand" })).toBeVisible();
  await expect(answer.getByRole("heading", { name: "Cocoa Almond Coconut Bites" })).toBeVisible();
  await expect(answer.getByRole("article")).toHaveCount(2);
  await page.goto("/ask?q=something%20sweet");
  await expect(answer.getByRole("article").first()).toBeVisible();
});
