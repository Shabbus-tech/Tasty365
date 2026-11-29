import { expect, test } from "@playwright/test";
import { mockSupabase } from "./mock-supabase";

test("sign in, onboard, view profile and delete account", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const sb = await mockSupabase(page);

  await page.goto("/onboarding");
  await expect(page).toHaveURL(/\/login\?next=\/onboarding/);

  await page.getByLabel("Email address").fill("  Asha@Example.com ");
  await page.getByRole("button", { name: "Email me a code" }).click();
  await page.getByLabel("One-time code").fill("000000");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("That code is incorrect or has expired")).toBeVisible();
  expect(sb.otpEmail).toBe("asha@example.com");

  await page.getByLabel("One-time code").fill("123456");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "How do you eat?" })).toBeVisible();
  await page.getByRole("radio", { name: /Jain/ }).click();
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

  expect(sb.patch).toMatchObject({ diet: "jain", allergies: ["peanuts"], cuisines: ["gujarati"], household_size: 3 });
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
  await page.getByRole("button", { name: "Email me a code" }).click();
  await expect(page.getByText(/Tap the sign-in link/)).toBeVisible();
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
