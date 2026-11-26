import { randomUUID } from "node:crypto";

import { type Page, test as base, expect } from "@playwright/test";

type User = { name: string; email: string; password: string };

// Every test gets its own user, so tests running in parallel never change each other's data.
const test = base.extend<{ user: User }>({
  user: async ({ page }, use) => {
    const user = {
      name: "Test User",
      email: `e2e-${randomUUID()}@example.com`,
      password: "password123",
    };

    // Signing up through page.request stores the session cookie in the browser, so the user is logged in.
    const response = await page.request.post(
      "http://localhost:3001/api/auth/sign-up/email",
      {
        data: user,
        // The backend only accepts auth requests from the frontend's origin.
        headers: { Origin: "http://localhost:5173" },
      },
    );
    expect(response.ok()).toBe(true);

    await use(user);
  },
});

// A book card is a list item with a favorite button. Its link is named by the book title.
function bookCards(page: Page) {
  return page
    .getByRole("listitem")
    .filter({ has: page.getByRole("button", { name: /^Favorite / }) });
}

async function logIn(page: Page, email: string, password: string) {
  await page.goto("login");
  // Scoped to main because the header also has a "Log in" link.
  const form = page.getByRole("main");
  await form.getByLabel("Email").fill(email);
  await form.getByLabel("Password").fill(password);
  await form.getByRole("button", { name: "Log in", exact: true }).click();
}

// Tailwind's lg breakpoint. Wider screens show the filters in a sidebar,
// narrower ones in a sheet that opens from the filter button.
const SIDEBAR_MIN_WIDTH = 1024;

function hasFilterSidebar(page: Page) {
  return (page.viewportSize()?.width ?? 0) >= SIDEBAR_MIN_WIDTH;
}

// Returns the element that holds the filters, after opening the sheet on small screens.
async function openFilters(page: Page) {
  if (hasFilterSidebar(page)) {
    return page.getByRole("complementary", { name: "Book filters" });
  }
  await page.getByRole("button", { name: "Filter books" }).click();
  return page.getByRole("dialog", { name: "Filter books" });
}

// Below Tailwind's md breakpoint the header shows a menu button instead of its links and buttons.
// Opens that menu on narrow screens and returns true, or returns false on wide screens.
async function openMobileMenu(page: Page) {
  if (page.viewportSize()!.width >= 768) return false;
  await page.getByRole("button", { name: "Open menu" }).click();
  return true;
}

async function expectLoggedInAs(page: Page, name: string) {
  if (await openMobileMenu(page)) {
    await expect(page.getByText(`Signed in as ${name}`)).toBeVisible();
    await page.keyboard.press("Escape");
  } else {
    await expect(
      page.getByRole("banner").getByRole("link", { name }),
    ).toBeVisible();
  }
}

async function expectLoggedOut(page: Page) {
  if (await openMobileMenu(page)) {
    await expect(page.getByRole("menuitem", { name: "Log in" })).toBeVisible();
    await page.keyboard.press("Escape");
  } else {
    await expect(
      page.getByRole("banner").getByRole("link", { name: "Log in" }),
    ).toBeVisible();
  }
}

async function goToProfile(page: Page, name: string) {
  if (await openMobileMenu(page)) {
    await page.getByRole("menuitem", { name: "Profile" }).click();
  } else {
    await page.getByRole("banner").getByRole("link", { name }).click();
  }
}

async function logOut(page: Page) {
  // Logging out reloads the page
  const reloaded = page.waitForEvent("load");
  if (await openMobileMenu(page)) {
    await page.getByRole("menuitem", { name: "Log out" }).click();
  } else {
    await page
      .getByRole("banner")
      .getByRole("button", { name: "Log out" })
      .click();
  }
  await reloaded;
  // The reloaded page shows a loading screen (MainLoading) until the code for its route has
  // loaded. Wait for the route, because navigating away while it is still loading makes
  // React Router reload the page again, which cancels the navigation in Firefox and WebKit
  await expect(page.getByRole("main")).not.toContainText("Loading...");
}

async function pickTheme(page: Page, theme: "Light" | "Dark" | "System") {
  if (await openMobileMenu(page)) {
    await page.getByRole("menuitem", { name: "Theme" }).click();
  } else {
    await page.getByRole("button", { name: "Toggle theme" }).click();
  }
  await page.getByRole("menuitem", { name: theme }).click();
}

export {
  test,
  bookCards,
  hasFilterSidebar,
  logIn,
  openFilters,
  openMobileMenu,
  expectLoggedInAs,
  expectLoggedOut,
  goToProfile,
  logOut,
  pickTheme,
  expect,
};
