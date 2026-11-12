import AxeBuilder from "@axe-core/playwright";
import { bookCards, expect, openFilters, test } from "./fixtures";
import type { Locator, Page } from "@playwright/test";

async function expectNoViolations(page: Page, loaded: Locator) {
  await expect(loaded).toBeVisible();
  // A modal, like the filter sheet on small screens, hides the rest of the page
  // from screen readers, so hidden headings are counted too
  await expect(
    page.getByRole("heading", { level: 1, includeHidden: true }),
  ).toHaveCount(1);

  const results = await new AxeBuilder({ page })
    .withTags([
      "wcag2a",
      "wcag2aa",
      "wcag2aaa",
      "wcag21a",
      "wcag21aa",
      "wcag22aa",
      "best-practice",
    ])
    .analyze();

  expect(results.violations).toEqual([]);
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} mode`, () => {
    // The theme follows the system setting until the user picks one.
    test.use({ colorScheme });

    test("home page", async ({ page }) => {
      await page.goto("./");
      // Wait until "Surprise Me" button is ready
      await expect(page.getByRole("button", { name: "Surprise me" })).toHaveCSS(
        "opacity",
        "1",
      );
      await expectNoViolations(page, bookCards(page).first());
    });

    test("books page with filters open", async ({ page }) => {
      await page.goto("books");
      const filters = await openFilters(page);
      // The sheet fades in, and contrast can't be measured until it's done
      await expect(filters).toHaveCSS("opacity", "1");
      await expectNoViolations(
        page,
        filters.getByRole("heading", { name: "Filter Books", exact: true }),
      );
    });

    test("book page", async ({ page }) => {
      await page.goto("books?q=potter");
      await bookCards(page).first().getByRole("link").click();
      await expectNoViolations(
        page,
        page.getByRole("heading", { name: "Description" }),
      );
    });

    test("login page", async ({ page }) => {
      await page.goto("login");
      await expectNoViolations(
        page,
        page.getByRole("heading", { name: "Log in" }),
      );
    });

    test("signup page", async ({ page }) => {
      await page.goto("signup");
      await expectNoViolations(
        page,
        page.getByRole("heading", { name: "Sign up" }),
      );
    });

    test("profile page", async ({ page, user }) => {
      await page.goto("profile");
      await expectNoViolations(
        page,
        page.getByRole("heading", { level: 1, name: user.name }),
      );
    });

    test("settings page", async ({ page, user: _user }) => {
      await page.goto("settings");
      await expectNoViolations(
        page,
        page.getByRole("heading", { level: 1, name: "Settings" }),
      );
    });
  });
}

test("skip link moves focus past the header", async ({ page, browserName }) => {
  test.skip(
    browserName === "webkit",
    "WebKit only moves focus to links with Tab when the user turns it on",
  );
  await page.goto("./");
  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Skip to main content" });
  await expect(skipLink).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});
