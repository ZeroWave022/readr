import { expect, test } from "@playwright/test";

test("dark mode is kept after a reload", async ({ page }) => {
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: "Discover books worth reading" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Toggle theme" }).click();
  await page.getByRole("menuitem", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveClass("dark");

  await page.reload();

  await expect(page.locator("html")).toHaveClass("dark");
});
