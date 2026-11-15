import { bookCards, expect, hasFilterSidebar, test } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await page.goto("./");
});

test("searching from the hero shows matching books", async ({ page }) => {
  await page
    .getByRole("searchbox", { name: "Search for books" })
    .fill("potter");
  await page.getByRole("button", { name: "Search" }).click();

  await expect(page).toHaveURL("books?q=potter");
  await expect(bookCards(page).first().getByRole("link")).toContainText(
    "potter",
    { ignoreCase: true },
  );
});

test("a genre link shows books in that genre", async ({ page }) => {
  await page
    .getByRole("region", { name: "Popular genres" })
    .getByRole("link")
    .first()
    .click();

  await expect(page).toHaveURL((url) => url.searchParams.has("genres"));
  // Large screens show the active filters in the sidebar, small screens on
  // the filter button
  const activeFilter = hasFilterSidebar(page)
    ? page.getByRole("button", { name: "Genres 1 selected" })
    : page.getByLabel("1 filter active");
  await expect(activeFilter).toBeVisible();
  await expect(bookCards(page).first()).toBeVisible();
});

test("see all opens the top rated books", async ({ page }) => {
  await page
    .getByRole("region", { name: "Top rated" })
    .getByRole("link", { name: "See all" })
    .click();

  await expect(page).toHaveURL("books?sort=rating_desc&minRatings=10000");
  await expect(page.getByRole("combobox", { name: "Sort by" })).toContainText(
    "Rating: high to low",
  );
});

test("surprise me opens a book", async ({ page }) => {
  await page.getByRole("button", { name: "Surprise me" }).click();

  await expect(page).toHaveURL(/\/book\/\d+$/);
  await expect(
    page.getByRole("heading", { name: "Description" }),
  ).toBeVisible();
});
