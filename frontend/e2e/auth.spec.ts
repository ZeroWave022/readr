import { randomUUID } from "node:crypto";
import { expect, logIn, test } from "./fixtures";

test("a new user can sign up", async ({ page }) => {
  await page.goto("signup");

  await page.getByLabel("Name").fill("Someone");
  await page.getByLabel("Email").fill(`e2e-${randomUUID()}@example.com`);
  await page.getByLabel("Password", { exact: true }).fill("password123");
  await page.getByLabel("Confirm password").fill("password123");
  await page.getByRole("button", { name: "Sign up", exact: true }).click();

  await expect(page).toHaveURL("./");
  await expect(
    page.getByRole("banner").getByRole("link", { name: "Someone" }),
  ).toBeVisible();
});

test("signing up with a used email shows an error", async ({ page, user }) => {
  await page.context().clearCookies();
  await page.goto("signup");

  await page.getByLabel("Name").fill(user.name);
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill(user.password);
  await page.getByLabel("Confirm password").fill(user.password);
  await page.getByRole("button", { name: "Sign up", exact: true }).click();

  await expect(
    page.getByText("An account with this email already exists."),
  ).toBeVisible();
});

test("a user can log out and log in again", async ({ page, user }) => {
  await page.goto("./");
  const header = page.getByRole("banner");

  await header.getByRole("button", { name: "Log out" }).click();
  await expect(header.getByRole("link", { name: "Log in" })).toBeVisible();

  await logIn(page, user.email, user.password);

  await expect(page).toHaveURL("./");
  await expect(header.getByRole("link", { name: user.name })).toBeVisible();
});

test("logging in with a wrong password shows an error", async ({
  page,
  user,
}) => {
  await page.context().clearCookies();

  await logIn(page, user.email, "wrong-password");

  await expect(page.getByText("Wrong email or password.")).toBeVisible();
  await expect(page).toHaveURL("login");
});

test("profile and settings send logged out users to log in", async ({
  page,
}) => {
  await page.goto("profile");
  await expect(page).toHaveURL("login");

  await page.goto("settings");
  await expect(page).toHaveURL("login");
});
