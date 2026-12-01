import { test, expect } from "@playwright/test";

test.use({ javaScriptEnabled: false });
test("JavaScript unavailable leaves both languages and all story chapters readable", async ({ page }) => {
  for (const locale of ["ar", "en"]) {
    await page.goto("/" + locale);
    await expect(page.locator(".chapter")).toHaveCount(5);
    for (const card of await page.locator(".chapter").all()) await expect(card).toBeVisible();
    await expect(page.locator("#controls-intro")).toBeHidden();
    await expect(page.locator("#sound-prompt")).toBeHidden();
  }
});
