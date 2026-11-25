import { afterAll } from "vitest";

import { db } from "~/db";

// Close the database connections after each test file, so Vitest can exit.
afterAll(async () => {
  await db.$client.end();
});
