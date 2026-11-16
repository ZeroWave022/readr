import { bookCards, expect, hasFilterSidebar, test } from "./fixtures";

test("filters and sorting work with the keyboard", async ({ page }) => {
  await page.goto("books");

  // Small screens open the filters in a sheet, which traps focus until it closes
  const sidebar = hasFilterSidebar(page);
  const filterButton = page.getByRole("button", { name: "Filter books" });
  const filters = sidebar
    ? page.getByRole("complementary", { name: "Book filters" })
    : page.getByRole("dialog", { name: "Filter books" });
  if (!sidebar) {
    await filterButton.focus();
    await page.keyboard.press("Enter");
    await expect(filters).toBeVisible();
  }

  // Space checks a genre, and Enter opens another filter section
  const firstGenre = filters.getByRole("checkbox").first();
  await firstGenre.focus();
  await page.keyboard.press("Space");
  await expect(page).toHaveURL((url) => url.searchParams.has("genres"));
  await expect(firstGenre).toBeChecked();

  const language = filters.getByRole("button", {
    name: "Language",
    exact: true,
  });
  await language.focus();
  await page.keyboard.press("Enter");
  await expect(language).toHaveAttribute("aria-expanded", "true");

  if (!sidebar) {
    await page.keyboard.press("Escape");
    await expect(filters).toBeHidden();
    await expect(filterButton).toBeFocused();
  }

  await page.getByRole("combobox", { name: "Sort by" }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("option", { name: "Rating: high to low" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL((url) => url.searchParams.has("sort"));
});

test("a book can be opened, saved and left with the keyboard", async ({
  page,
  user: _user,
}) => {
  await page.goto("books?q=potter");

  await bookCards(page).first().getByRole("link").focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/book\/\d+\?q=potter$/);
  await expect(
    page.getByRole("heading", { name: "Description" }),
  ).toBeVisible();

  const favoriteButton = page.getByRole("button", { name: /^Favorite / });
  await favoriteButton.focus();
  await page.keyboard.press("Space");
  await expect(favoriteButton).toHaveAttribute("aria-pressed", "true");
  await expect(favoriteButton).toBeFocused();

  await page.getByRole("button", { name: "Go back to search results" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("books?q=potter");
});
