import { expect, logIn, test } from "./fixtures";

test("profile changes show on the profile page", async ({ page, user }) => {
  await page.goto("settings");

  await page.getByLabel("Name").fill("Renamed Someone");
  await page.getByLabel("Bio").fill("I usually read fiction.");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Your profile has been updated.")).toBeVisible();

  await page.getByRole("link", { name: "Back to profile" }).click();

  await expect(
    page.getByRole("heading", { level: 1, name: "Renamed Someone" }),
  ).toBeVisible();
  await expect(page.getByText("I usually read fiction.")).toBeVisible();
  await expect(page.getByText(user.email)).toBeVisible();
});

test("a changed password works for the next log in", async ({ page, user }) => {
  await page.goto("settings");

  await page.getByLabel("Current password").fill(user.password);
  await page.getByLabel("New password", { exact: true }).fill("new-password");
  await page.getByLabel("Confirm new password").fill("new-password");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("Your password has been changed.")).toBeVisible();

  await page.context().clearCookies();
  await logIn(page, user.email, "new-password");

  await expect(
    page.getByRole("banner").getByRole("link", { name: user.name }),
  ).toBeVisible();
});

test("a wrong current password is rejected", async ({ page, user }) => {
  await page.goto("settings");

  await page.getByLabel("Current password").fill(`${user.password}-wrong`);
  await page.getByLabel("New password", { exact: true }).fill("new-password");
  await page.getByLabel("Confirm new password").fill("new-password");
  await page.getByRole("button", { name: "Change password" }).click();

  await expect(
    page.getByText("The current password is incorrect."),
  ).toBeVisible();
});
