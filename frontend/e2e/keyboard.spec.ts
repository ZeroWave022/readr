import { bookCards, expect, test } from "./fixtures";

test("filters and sorting work with the keyboard", async ({ page }) => {
  await page.goto("books");

  const filterButton = page.getByRole("button", { name: "Filter books" });
  const heading = page.getByRole("heading", { name: "Filter Books" });
  await filterButton.focus();
  await page.keyboard.press("Enter");
  await expect(heading).toBeVisible();

  // Opening the filters moves focus to the genre field.
  const genres = page.getByRole("combobox", { name: "Genres" });
  await expect(genres).toBeFocused();
  // The genres load from the API, so ArrowDown can open an empty list at first.
  await expect(async () => {
    await page.keyboard.press("ArrowDown");
    await expect(genres).toHaveAttribute("aria-activedescendant", /.+/, {
      timeout: 500,
    });
  }).toPass();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL((url) => url.searchParams.has("genres"));

  await expect(async () => {
    await page.keyboard.press("Escape");
    await expect(heading).toBeHidden({ timeout: 500 });
  }).toPass();
  await expect(filterButton).toBeFocused();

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
