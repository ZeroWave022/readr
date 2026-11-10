import { reactRouter } from "@react-router/dev/vite";
import { configDefaults, defineConfig } from "vitest/config";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  // Must match `basename` in react-router.config.ts.
  base: "/project2/",
  // React Router does not work in Vitest's environment.
  // See GitHub discussion: https://github.com/remix-run/react-router/discussions/12655
  plugins: [!process.env.VITEST && reactRouter(), tailwindcss()],
  resolve: {
    tsconfigPaths: true,
  },
  css: {
    modules: {
      localsConvention: "camelCaseOnly",
    },
  },
  // https://vitest.dev/config/
  test: {
    exclude: [...configDefaults.exclude, "./e2e/**"],
    // jsdom simulates a browser DOM so React components can render in Node.
    environment: "jsdom",
    // Runs before every test file: adds jest-dom matchers and cleans up between tests.
    setupFiles: ["./app/test/setup.ts"],
    // Reset mock state and implementations before each test so tests stay independent.
    mockReset: true,
    // CSS is not processed in tests. CSS module keys are returned as written in
    // the component (styles.bookCard -> "bookCard") so snapshots stay readable.
    css: { modules: { classNameStrategy: "non-scoped" } },
  },
});
