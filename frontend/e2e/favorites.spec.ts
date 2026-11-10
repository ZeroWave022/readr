import { bookCards, expect, test } from "./fixtures";

test("logged out users are asked to log in to save favorites", async ({
  page,
}) => {
  await page.goto("books");

  await page
    .getByRole("button", { name: /^Favorite / })
    .first()
    .click();

  const dialog = page.getByRole("alertdialog", {
    name: "Log in to save favorites",
  });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("link", { name: "Log in" }).click();
  await expect(page).toHaveURL("login");
});

test("a favorite shows on the profile and can be removed", async ({
  page,
  user,
}) => {
  await page.goto("books?q=potter");
  const addButton = bookCards(page)
    .first()
    .getByRole("button", { name: /^Favorite /, pressed: false });
  const title = (await addButton.getAttribute("aria-label"))?.replace(
    "Favorite ",
    "",
  );
  expect(title).toBeTruthy();

  await addButton.click();
  await expect(
    page.getByRole("button", { name: `Favorite ${title}`, pressed: true }),
  ).toBeVisible();

  await page.getByRole("banner").getByRole("link", { name: user.name }).click();
  const favorites = page.getByRole("region", { name: "Favorite books" });
  await favorites.getByRole("link", { name: title }).click();

  await expect(
    page.getByRole("heading", { name: "Description" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: `Favorite ${title}`, pressed: true })
    .click();
  await expect(
    page.getByRole("button", { name: `Favorite ${title}`, pressed: false }),
  ).toBeVisible();

  await page.goto("profile");
  await expect(page.getByText("You have no favorite books yet.")).toBeVisible();
});

test("favorites give recommendations on the home page", async ({
  page,
  user: _user,
}) => {
  await page.goto("books?q=potter");
  await page
    .getByRole("button", { name: /^Favorite / })
    .first()
    .click();
  await expect(
    page.getByRole("button", { name: /^Favorite /, pressed: true }).first(),
  ).toBeVisible();

  await page.goto("./");

  await expect(
    page.getByRole("heading", { name: "Because you like" }),
  ).toBeVisible();
});
