import { expect, test, type Page } from "@playwright/test";

const bookLinks = (page: Page) =>
  page.getByRole("link", { name: "View details for" });

test("searching updates the URL and the results", async ({ page }) => {
  await page.goto("books");

  await page
    .getByRole("searchbox", { name: "Search for books" })
    .fill("potter");

  await expect(page).toHaveURL("books?q=potter");
  await expect(bookLinks(page).first()).toContainText("potter", {
    ignoreCase: true,
  });
});

test("filtering by genre can be reset", async ({ page }) => {
  await page.goto("books");

  await page.getByRole("button", { name: "Filter books" }).click();
  await page.getByRole("combobox", { name: "Genres" }).click();
  await page.getByRole("option").first().click();
  // Closes the genre list, which covers the rest of the filters.
  await page.keyboard.press("Escape");

  await expect(page).toHaveURL((url) => url.searchParams.has("genres"));
  await expect(page.getByLabel("1 filter active")).toBeVisible();

  await page.getByRole("button", { name: "Reset" }).click();

  await expect(page).toHaveURL("books");
  await expect(page.getByLabel("1 filter active")).toBeHidden();
});

test("sorting by rating orders the books", async ({ page }) => {
  await page.goto("books");

  await page.getByRole("combobox", { name: "Sort by" }).click();
  await page.getByRole("option", { name: "Rating: high to low" }).click();

  await expect(page).toHaveURL("books?sort=rating_desc");

  // Retries because the old, unsorted list can still be shown right after the URL changes.
  await expect(async () => {
    const ratings = (await bookLinks(page).allInnerTexts()).map((text) =>
      Number(/(\d\.\d{2})\s*\(/.exec(text)?.[1]),
    );
    expect(ratings).toHaveLength(12);
    expect(ratings).toEqual([...ratings].sort((a, b) => b - a));
  }).toPass();
});

test("pagination moves to the next page", async ({ page }) => {
  await page.goto("books");
  const firstBook = await bookLinks(page).first().getAttribute("aria-label");

  await page.getByRole("link", { name: "Go to next page" }).click();

  await expect(page).toHaveURL("books?page=2");
  await expect(
    page
      .getByRole("navigation", { name: "pagination" })
      .getByRole("link", { name: "2", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await expect(bookLinks(page).first()).not.toHaveAccessibleName(
    firstBook ?? "",
  );
});

test("a book can be opened, browsed and left again", async ({ page }) => {
  await page.goto("books?q=potter");

  await bookLinks(page).first().click();

  await expect(page).toHaveURL(/\/book\/\d+\?q=potter$/);
  await expect(
    page.getByRole("heading", { name: "Description" }),
  ).toBeVisible();
  const firstUrl = page.url();

  await page.getByRole("link", { name: "Go to next book" }).click();
  await expect(page).not.toHaveURL(firstUrl);
  await expect(page).toHaveURL(/\/book\/\d+\?q=potter$/);

  await page.getByRole("button", { name: "Go back to search results" }).click();
  await expect(page).toHaveURL("books?q=potter");
});

test("a search without matches suggests other books", async ({ page }) => {
  await page.goto("books?q=xqzvwkjhqzx");

  await expect(
    page.getByRole("status").filter({ hasText: "No books found" }),
  ).toBeVisible();
  await expect(bookLinks(page).first()).toBeVisible();
});

test("an unknown book shows a not found message", async ({ page }) => {
  await page.goto("book/999999999");

  await expect(
    page.getByRole("heading", { name: "Book Not Found" }),
  ).toBeVisible();
});
