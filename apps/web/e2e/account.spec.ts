import { expect, test } from "@playwright/test";
import { mockSupabase, signIn } from "./mock-supabase";

test("sign in, onboard, view profile and delete account", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const sb = await mockSupabase(page);

  await page.goto("/onboarding");
  await expect(page).toHaveURL(/\/login\?next=\/onboarding/);

  await page.getByLabel("Email address").fill("  Asha@Example.com ");
  await page.getByRole("button", { name: "Continue with email" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
  await page.getByText("Have a code instead?").click();
  await page.getByLabel("One-time code").fill("000000");
  await page.getByRole("button", { name: "Sign in with code" }).click();
  await expect(page.getByText("That code is incorrect or has expired")).toBeVisible();
  expect(sb.otpEmail).toBe("asha@example.com");

  await page.getByLabel("One-time code").fill("123456");
  await page.getByRole("button", { name: "Sign in with code" }).click();
  await expect(page.getByRole("heading", { name: "How do you eat?" })).toBeVisible();
  await page.getByRole("checkbox", { name: /^Vegetarian/ }).click();
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByRole("checkbox", { name: /Peanuts/ }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText(/Please agree to us storing/)).toBeVisible();
  await page.getByRole("checkbox", { name: /storing my allergy information/ }).check();
  await expect(page.getByText(/Please agree to us storing/)).toBeHidden();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("checkbox", { name: "Gujarati" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "More people" }).click();
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page).toHaveURL("/");

  expect(sb.patch).toMatchObject({ diet: "vegetarian", diets: ["vegetarian"], allergies: ["peanuts"], cuisines: ["gujarati"], household_size: 3 });
  expect(sb.patch!.allergy_data_consent_at).toBeTruthy();
  expect(sb.patch).not.toHaveProperty("id");

  await page.goto("/profile");
  await expect(page.getByText("asha@example.com")).toBeVisible();
  await page.getByRole("button", { name: "Delete my account" }).click();
  const del = page.getByRole("button", { name: "Permanently delete" });
  await expect(del).toBeDisabled();
  await page.getByLabel("Type DELETE to confirm").fill("DELETE");
  await del.click();
  await expect(page).toHaveURL("/");
  expect(sb.deleted).toBe(true);
  expect(errors).toEqual([]);
});

test("sign in by tapping the email link on the same browser", async ({ page }) => {
  const sb = await mockSupabase(page);
  await page.goto("/login");
  await page.getByLabel("Email address").fill("asha@example.com");
  await page.getByRole("button", { name: "Continue with email" }).click();
  await expect(page.getByText(/We sent a sign-in link to/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Send again in \d+s/ })).toBeDisabled();
  expect(sb.otpRedirect).toBe("http://localhost:3101/auth/callback?next=%2F");
  expect(sb.otpChallenge, "PKCE challenge sent with the request").toBeTruthy();

  // The email link sends the user back with a one-time code.
  await page.goto("/auth/callback?code=link-code-123");
  await expect(page).toHaveURL(/\/onboarding$/);
  expect(sb.calls).toContain("POST /auth/v1/token");
});

test("a link opened in a different browser explains what to do", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/auth/callback?code=link-code-123");
  await expect(page.getByText(/same device and browser/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to sign in" })).toBeVisible();
});

test("an expired link says so", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/auth/callback?error=access_denied&error_description=Email+link+is+invalid+or+has+expired");
  await expect(page.getByText(/expired or was already used/)).toBeVisible();
});

test("the waiting tab moves on by itself after the link is tapped in another tab", async ({ page, context }) => {
  await mockSupabase(page);
  await page.goto("/login");
  await page.getByLabel("Email address").fill("asha@example.com");
  await page.getByRole("button", { name: "Continue with email" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();

  // The email client opens the link in a new tab of the same browser.
  const tab = await context.newPage();
  await mockSupabase(tab);
  await tab.goto("/auth/callback?code=link-code-123");
  await expect(tab).toHaveURL(/\/onboarding$/);

  await page.bringToFront();
  await expect(page).toHaveURL(/\/onboarding$/, { timeout: 10_000 });
});

test("navigation says Sign in when signed out and Profile when signed in @phone", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" }).filter({ visible: true });
  await expect(nav.getByRole("link", { name: "Sign in" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Profile" })).toHaveCount(0);
  await nav.getByRole("link", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/login/);
  await signIn(page, "/");
  await expect(page).toHaveURL(/\/onboarding$/);
  await expect(nav.getByRole("link", { name: "Profile" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Sign in" })).toHaveCount(0);
});

test("asking twice for the same address explains the wait instead of failing", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/login");
  await page.getByLabel("Email address").fill("asha@example.com");
  await page.getByRole("button", { name: "Continue with email" }).click();
  await page.getByRole("button", { name: "Use a different email" }).click();
  await page.getByLabel("Email address").fill("asha@example.com");
  await page.getByRole("button", { name: "Continue with email" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
  await expect(page.getByText(/sent a link to this address a moment ago/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Send again in (5[0-2]|4\d)s/ })).toBeDisabled();
  await expect(page.getByText(/Too many attempts/)).toHaveCount(0);
});

test("links from the Supabase dashboard (tokens in the #fragment) also sign in, and the tokens are removed from the address", async ({ page }) => {
  const sb = await mockSupabase(page);
  await page.goto(`/auth/callback#access_token=${sb.jwt}&refresh_token=${sb.refreshToken}&expires_in=3600&token_type=bearer&type=magiclink`);
  await expect(page).toHaveURL(/\/onboarding$/);
  const history = await page.evaluate(() => window.location.hash);
  expect(history).toBe("");
});

test("an expired dashboard link explains what happened", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/auth/callback#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired");
  await expect(page.getByText(/expired or was already used/)).toBeVisible();
});

test("onboarding: allergy chips, cuisine search, goals and optional kitchen questions; a refresh keeps progress", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const sb = await mockSupabase(page);
  await signIn(page, "/onboarding");

  await expect(page.getByRole("heading", { name: "How do you eat?" })).toBeVisible();
  await expect(page.getByText("Vegetarian meals that include eggs.")).toBeVisible();
  // Several diets can be chosen; "No preference" clears the others.
  await page.getByRole("checkbox", { name: /No preference/ }).click();
  await page.getByRole("checkbox", { name: /Eggetarian/ }).click();
  await page.getByRole("checkbox", { name: /Non-vegetarian/ }).click();
  await expect(page.getByRole("checkbox", { name: /No preference/ })).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: /Eggetarian/ })).toBeChecked();
  await page.getByRole("button", { name: "Continue" }).click();

  // Allergies: listed (incl. mustard) + custom chips that can be removed.
  await expect(page.getByText(/We’ll try to exclude them from your recipes/)).toBeVisible();
  await expect(page.getByText(/Always check ingredient labels and preparation methods/)).toBeVisible();
  await page.getByRole("checkbox", { name: /Mustard/ }).click();
  const other = page.getByLabel("Other allergies", { exact: true });
  await other.fill("Coconut");
  await other.press("Enter");
  await other.fill("celery");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByRole("button", { name: "Remove celery" }).click();
  await expect(page.getByRole("button", { name: "Remove coconut" })).toBeVisible();
  await page.getByRole("checkbox", { name: /storing my allergy information/ }).check();
  await page.getByRole("button", { name: "Continue" }).click();

  // Cuisines: "All cuisines" selects and clears every one.
  await page.getByRole("checkbox", { name: "All cuisines" }).click();
  await expect(page.getByRole("checkbox", { name: "Andhra" })).toBeChecked();
  await page.getByRole("checkbox", { name: "All cuisines" }).click();
  await expect(page.getByRole("checkbox", { name: "Andhra" })).not.toBeChecked();
  // Grouped, searchable, more behind "Explore more".
  await expect(page.getByRole("checkbox", { name: "Korean" })).toHaveCount(0);
  await page.getByRole("button", { name: /Explore more cuisines/ }).click();
  await page.getByRole("checkbox", { name: "Korean" }).click();
  await page.getByLabel("Search cuisines").fill("goa");
  await expect(page.getByRole("checkbox", { name: "Andhra" })).toHaveCount(0);
  await page.getByRole("checkbox", { name: "Goan" }).click();
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByRole("heading", { name: "What would you like to focus on?" })).toBeVisible();
  // Several focuses; lose and gain weight replace each other.
  await page.getByRole("checkbox", { name: /Lose weight/ }).click();
  await page.getByRole("checkbox", { name: /Gain weight/ }).click();
  await expect(page.getByRole("checkbox", { name: /Lose weight/ })).not.toBeChecked();
  await page.getByRole("checkbox", { name: /Tasty food/ }).click();
  await expect(page.getByText(/check with a doctor or dietitian/)).toBeVisible();
  await page.getByRole("checkbox", { name: /Eat more fibre/ }).click();
  await page.getByRole("checkbox", { name: /Reduce added sugar/ }).click();
  await page.getByRole("button", { name: "Continue" }).click();

  // Refresh mid-way: answers and step are kept.
  await page.reload();
  await expect(page.getByText("Step 5 of 5")).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByRole("checkbox", { name: /Eat more fibre/ })).toBeChecked();
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByRole("button", { name: "Fewer people" }).click();
  await expect(page.getByRole("button", { name: "Fewer people" })).toBeDisabled(); // minimum is 1
  await page.getByRole("radio", { name: "15 minutes or less" }).click();
  await page.getByRole("radio", { name: /₹ Budget-friendly/ }).click();
  await page.getByRole("button", { name: "+ Brinjal" }).click();
  await page.getByRole("radio", { name: /Beginner/ }).click();
  await page.getByRole("checkbox", { name: "Pressure cooker" }).click();
  await page.getByRole("checkbox", { name: "Gas stove" }).click();
  await page.getByRole("radio", { name: "Mild" }).click();
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page).toHaveURL("/");

  expect(sb.patch).toMatchObject({
    diet: "non_vegetarian",
    diets: ["eggetarian", "non_vegetarian"],
    allergies: ["mustard"],
    custom_allergies: ["coconut"],
    cuisines: ["korean", "goan"],
    goals: ["more_fibre", "less_added_sugar"],
    food_focus: "gain_weight",
    food_focuses: ["gain_weight", "tasty"],
    household_size: 1,
    cooking_time: "under_15",
    budget: "low",
    disliked_ingredients: ["brinjal"],
    cooking_skill: "beginner",
    kitchen_equipment: ["pressure_cooker", "gas_stove"],
    spice_level: "mild",
  });
  expect(sb.patch!.onboarding_completed_at).toBeTruthy();

  // Preferences show on the profile, and a recipe reflects them.
  await page.goto("/profile");
  await expect(page.getByText("Gain weight, Tasty food")).toBeVisible();
  await expect(page.getByText("Eggetarian + Non-vegetarian")).toBeVisible();
  await expect(page.getByText("Pressure cooker, Gas stove").or(page.getByText("Pressure cooker and Gas stove"))).toBeVisible();
  await page.goto("/recipes/tandoori-chicken");
  await expect(page.getByText(/This recipe needs an oven, which isn’t in your kitchen list/)).toBeVisible();
  await expect(page.getByText("1 serving", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("footer links to About, FAQ, Contact and legal pages; the contact form sends a message @phone", async ({ page }) => {
  const sb = await mockSupabase(page);
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByText(/^© \d{4} Tasty365\. All rights reserved\.$/)).toBeVisible();
  for (const name of ["About us", "FAQ", "Terms & conditions", "Privacy policy"]) await expect(footer.getByRole("link", { name })).toBeVisible();

  await footer.getByRole("link", { name: "FAQ" }).click();
  await expect(page.getByRole("heading", { name: "Frequently asked questions" })).toBeVisible();
  await page.getByText("How is the nutrition calculated?").click();
  await expect(page.getByText(/USDA FoodData Central/)).toBeVisible();

  await page.getByRole("contentinfo").getByRole("link", { name: "Contact us" }).click();
  await expect(page.getByRole("heading", { name: "Contact us" })).toBeVisible();
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Please tell us your name.")).toBeVisible();
  await page.getByLabel("Your name").fill("Asha");
  await page.getByLabel("Email address").fill("Asha@Example.com");
  await page.getByLabel("What is it about?").selectOption("recipe_idea");
  await page.getByLabel("Message").fill("Please add more millet recipes!");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Thank you — your message has been sent.")).toBeVisible();
  expect(sb.contact).toEqual({ name: "Asha", email: "asha@example.com", topic: "recipe_idea", message: "Please add more millet recipes!" });

  await page.goto("/about");
  await expect(page.getByRole("heading", { level: 1, name: "About Tasty365" })).toBeVisible();
});
