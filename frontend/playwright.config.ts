import { defineConfig, devices } from "@playwright/test";

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

// CI sets the FRONTEND_PORT and BACKEND_PORT environment variables
const backendPort = process.env.BACKEND_PORT ?? "3001";
const backendUrl = `http://localhost:${backendPort}`;
const frontendPort = process.env.FRONTEND_PORT ?? "5173";
const frontendUrl = `http://localhost:${frontendPort}`;

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: "./e2e",
  // Run tests in files in parallel
  fullyParallel: true,
  // Fail the build on CI if you accidentally left test.only in the source code.
  forbidOnly: !!process.env.CI,
  // Retry on CI only
  retries: process.env.CI ? 2 : 0,
  // Opt out of parallel tests on CI
  workers: process.env.CI ? 1 : 8,
  // Reporter to use. See https://playwright.dev/docs/test-reporters
  reporter: "html",
  // Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions.
  use: {
    // Base URL to use in actions like `await page.goto('')`.
    baseURL: `${frontendUrl}/project2/`,

    // Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer
    trace: "on-first-retry",

    // Skips the scroll reveals and count-up animations on the home page.
    contextOptions: { reducedMotion: "reduce" },
  },

  // Configure projects for major browsers
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },

    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },

    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },

    // Test against mobile viewports.
    {
      name: "Mobile Chrome",
      use: { ...devices["Pixel 5"] },
    },
    {
      name: "Mobile Safari",
      use: { ...devices["iPhone 12"] },
    },

    // Test against branded browsers.
    {
      name: "Microsoft Edge",
      use: { ...devices["Desktop Edge"], channel: "msedge" },
    },
    {
      name: "Google Chrome",
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
  ],

  // The database must already be running (`pnpm db:start` in backend/)
  webServer: [
    {
      command: "pnpm dev",
      cwd: "../backend",
      url: `${backendUrl}/api/auth/ok`,
      reuseExistingServer: !process.env.CI,
      env: {
        PORT: backendPort,
        BETTER_AUTH_URL: backendUrl,
        FRONTEND_URL: frontendUrl,
      },
    },
    {
      // Tests the production build
      command: `pnpm build && pnpm preview --port ${frontendPort} --strictPort`,
      url: `${frontendUrl}/project2/`,
      reuseExistingServer: !process.env.CI,
      env: {
        VITE_API_URL: backendUrl,
        VITE_APP_URL: frontendUrl,
      },
    },
  ],
});
