import { randomUUID } from "node:crypto";
import { test as base, expect, type Page } from "@playwright/test";
import { backendUrl, frontendUrl } from "./config";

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
      `${backendUrl}/api/auth/sign-up/email`,
      {
        data: user,
        // The backend only accepts auth requests from the frontend's origin.
        headers: { Origin: frontendUrl },
      },
    );
    expect(response.ok()).toBe(true);

    await use(user);
  },
});

async function logIn(page: Page, email: string, password: string) {
  await page.goto("login");
  // Scoped to main because the header also has a "Log in" link.
  const form = page.getByRole("main");
  await form.getByLabel("Email").fill(email);
  await form.getByLabel("Password").fill(password);
  await form.getByRole("button", { name: "Log in", exact: true }).click();
}

export { test, logIn, expect };
