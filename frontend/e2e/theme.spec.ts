import { expect, pickTheme, test } from "./fixtures";

test("dark mode is kept after a reload", async ({ page }) => {
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: "Discover books worth reading" }),
  ).toBeVisible();

  await pickTheme(page, "Dark");
  await expect(page.locator("html")).toHaveClass("dark");

  await page.reload();

  await expect(page.locator("html")).toHaveClass("dark");
});
