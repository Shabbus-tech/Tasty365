import { expect, test } from "@playwright/test";
import { mockSupabase } from "./mock-supabase";

const SKIP = /Today|Seasons|Healthy shortcuts/;
const rowTitles = async (page: import("@playwright/test").Page) =>
  (await page.getByRole("heading", { level: 2 }).allTextContents()).filter((t) => !SKIP.test(t));

test("mornings lead with breakfast and smoothies, then lunch and dinner", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-02T02:00:00Z")); // 7:30 am India time
  await mockSupabase(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Good morning: breakfast" })).toBeVisible();
  await expect.poll(async () => (await rowTitles(page)).slice(0, 4)).toEqual(["Good morning: breakfast", "Morning smoothies", "For lunch", "Quick weeknight dinners"]);
  const plate = page.getByRole("article").filter({ has: page.getByRole("heading", { level: 3 }) }).first();
  await expect(plate.getByText("Breakfast", { exact: true })).toBeVisible();
});

test("evenings lead with snacks, nights with dinner", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-02T11:30:00Z")); // 5 pm India time
  await mockSupabase(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Evening snacks" })).toBeVisible();
  await expect.poll(async () => (await rowTitles(page))[0]).toBe("Evening snacks");
  await page.clock.setFixedTime(new Date("2026-12-02T15:30:00Z")); // 9 pm India time
  await page.reload();
  await expect.poll(async () => (await rowTitles(page))[0]).toBe("Quick weeknight dinners");
});

test("with reduced motion the circles are a plain scrollable row", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/");
  const track = page.getByRole("navigation", { name: "Browse categories" }).locator(".marquee-track");
  expect(await track.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
});

test("category circles glide as a marquee and stay usable", async ({ page }) => {
  await mockSupabase(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Browse categories" });
  await expect(nav.getByRole("link", { name: "Chicken" })).toHaveCount(1); // the looping copy is hidden from assistive tech
  const track = nav.locator(".marquee-track");
  const x0 = await track.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
  await expect.poll(() => track.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41)).toBeLessThan(x0);
  await nav.hover(); // hovering pauses it, so a circle can be clicked
  await nav.getByRole("link", { name: "Chicken" }).click();
  await expect(page).toHaveURL(/diet=non_veg&meat=chicken/);
});

test("phone pages never scroll sideways, even with long recipe names @phone", async ({ page }) => {
  await mockSupabase(page);
  for (const path of ["/", "/discover", "/recipes/kodi-pulao", "/recipes/kodi-pulao/cook"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const [scroll, width] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(scroll, path).toBeLessThanOrEqual(width);
  }
});
