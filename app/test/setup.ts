// Runs before every test file (configured in vite.config.ts -> test.setupFiles).

// Adds matchers like toBeInTheDocument() and toHaveAttribute() to expect().
import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

afterEach(() => {
  // Unmount everything rendered by the previous test.
  cleanup();
  // FavoriteButton stores favorites in localStorage and App reads filters
  // from sessionStorage; every test starts clean.
  localStorage.clear();
  sessionStorage.clear();
});
