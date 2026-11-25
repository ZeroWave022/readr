import { bookCards, expect, openFilters, test } from "./fixtures";

test("searching updates the URL and the results", async ({ page }) => {
  await page.goto("books");

  await page
    .getByRole("searchbox", { name: "Search for books" })
    .fill("potter");

  await expect(page).toHaveURL("books?q=potter");
  await expect(bookCards(page).first().getByRole("link")).toContainText(
    "potter",
    {
      ignoreCase: true,
    },
  );
});

test("searching finds books by author", async ({ page }) => {
  await page.goto("books");

  await page
    .getByRole("searchbox", { name: "Search for books" })
    .fill("tolkien");

  await expect(page).toHaveURL("books?q=tolkien");
  await expect(bookCards(page).first()).toContainText("Tolkien");
});

test("an author with a typo gives suggestions", async ({ page }) => {
  await page.goto("books?q=tolkin");

  await expect(
    page.getByText("we found some books with similar titles or authors"),
  ).toBeVisible();
  await expect(bookCards(page).first()).toContainText("Tolkien");
});

test("filtering by genre can be reset", async ({ page }) => {
  await page.goto("books");

  const filters = await openFilters(page);
  const firstGenre = filters.getByRole("checkbox").first();
  // The checkbox follows the URL, so it is checked a moment after the click
  await firstGenre.click();
  await expect(firstGenre).toBeChecked();

  await expect(page).toHaveURL((url) => url.searchParams.has("genres"));
  await expect(
    filters.getByRole("button", { name: "Genres 1 selected" }),
  ).toBeVisible();

  await filters.getByRole("button", { name: "Reset" }).click();

  await expect(page).toHaveURL("books");
  await expect(firstGenre).not.toBeChecked();
});

test("sorting by rating orders the books", async ({ page }) => {
  await page.goto("books");

  await page.getByRole("combobox", { name: "Sort by" }).click();
  await page.getByRole("option", { name: "Rating: high to low" }).click();

  await expect(page).toHaveURL("books?sort=rating_desc&minRatings=10000");

  // Retries because the old, unsorted list can still be shown right after the URL changes.
  await expect(async () => {
    const ratings = (await bookCards(page).allInnerTexts()).map((text) =>
      Number(/(\d\.\d{2})\s*\(/.exec(text)?.[1]),
    );
    expect(ratings).toHaveLength(12);
    expect(ratings).toEqual([...ratings].sort((a, b) => b - a));
  }).toPass();
});

test("pagination moves to the next page", async ({ page }) => {
  await page.goto("books");
  const firstTitle = await bookCards(page)
    .first()
    .getByRole("link")
    .innerText();

  await page.getByRole("link", { name: "Go to next page" }).click();

  await expect(page).toHaveURL("books?page=2");
  await expect(
    page
      .getByRole("navigation", { name: "pagination" })
      .getByRole("link", { name: "2", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await expect(bookCards(page).first().getByRole("link")).not.toHaveText(
    firstTitle,
  );
});

test("a book can be opened, browsed and left again", async ({ page }) => {
  await page.goto("books?q=potter");

  await bookCards(page).first().getByRole("link").click();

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

test("browsing past the last book on a page continues on the next page", async ({
  page,
}) => {
  await page.goto("books");

  await bookCards(page).last().getByRole("link").click();
  await expect(page).toHaveURL(/\/book\/\d+$/);
  const lastUrl = page.url();

  // The link is disabled until the next page has loaded, and Playwright waits for it
  await page.getByRole("link", { name: "Go to next book" }).click();
  await expect(page).toHaveURL(/\/book\/\d+\?page=2$/);

  await page.getByRole("link", { name: "Go to previous book" }).click();
  await expect(page).toHaveURL(lastUrl);

  await page.getByRole("link", { name: "Go to next book" }).click();
  await expect(page).toHaveURL(/\/book\/\d+\?page=2$/);
  await page.getByRole("button", { name: "Go back to search results" }).click();
  await expect(page).toHaveURL("books?page=2");
});

test("a search without matches shows no other books", async ({ page }) => {
  await page.goto("books?q=xqzvwkjhqzx");

  await expect(
    page
      .getByRole("status")
      .filter({ hasText: 'No books found for "xqzvwkjhqzx"' }),
  ).toBeVisible();
  await expect(bookCards(page)).toHaveCount(0);
});

test("an unknown book shows a not found message", async ({ page }) => {
  await page.goto("book/999999999");

  await expect(
    page.getByRole("heading", { name: "Book Not Found" }),
  ).toBeVisible();
});
