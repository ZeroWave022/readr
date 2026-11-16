import { defineConfig } from "vitest/config";

// https://vitest.dev/config/
export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    // Creates the test database before the tests run.
    globalSetup: ["./tests/globalSetup.ts"],
    setupFiles: ["./tests/setup.ts"],
    env: {
      // The API tests use their own Postgres server on port 5434 (see
      // tests/globalSetup.ts), so the development database on port 5433 is
      // never touched. This is set before our code loads, and dotenv does not
      // override it.
      DATABASE_URL: "postgresql://postgres@localhost:5434/readr_test",
    },
    // All test files use the same database, so run them one at a time.
    fileParallelism: false,
  },
});
