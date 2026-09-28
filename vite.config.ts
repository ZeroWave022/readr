import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig } from "vitest/config";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  base: "/project1",
  css: {
    modules: {
      localsConvention: "camelCaseOnly",
    },
  },
  // https://vitest.dev/config/
  test: {
    // jsdom simulates a browser DOM so React components can render in Node.
    environment: "jsdom",
    // Runs before every test file: adds jest-dom matchers and cleans up between tests.
    setupFiles: ["./src/test/setup.ts"],
    // Reset mock state and implementations before each test so tests stay independent.
    mockReset: true,
    // CSS is not processed in tests. CSS module keys are returned as written in
    // the component (styles.bookCard -> "bookCard") so snapshots stay readable.
    css: { modules: { classNameStrategy: "non-scoped" } },
  },
});
