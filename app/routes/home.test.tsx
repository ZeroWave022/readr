import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HomePage from "~/routes/home";
import SelectedBookPage from "~/routes/book/selectedBook";
import { fetchWork, searchBooks } from "~/api/openLibrary";
import { renderWithQueryClient } from "~/test/renderWithQueryClient";
import searchResponse from "~/test/fixtures/searchResponse.json";
import workResponse from "~/test/fixtures/workResponse.json";
import { createRoutesStub } from "react-router";

// Mock both API functions so nothing is fetched from openlibrary.org.
vi.mock(import("~/api/openLibrary"), async (importOriginal) => ({
  ...(await importOriginal()),
  searchBooks: vi.fn(),
  fetchWork: vi.fn(),
}));

describe("HomePage", () => {
  const HomePageStub = createRoutesStub([
    {
      path: "/",
      Component: HomePage,
    },
    {
      path: "/book/:bookId",
      Component: SelectedBookPage,
    },
  ]);

  it("opens a book's details from the grid and goes back", async () => {
    vi.mocked(searchBooks).mockResolvedValue(searchResponse);
    vi.mocked(fetchWork).mockResolvedValue(workResponse);
    const user = userEvent.setup();
    renderWithQueryClient(<HomePageStub />);

    await user.click(
      await screen.findByRole("button", {
        name: "View details for The Blade Itself",
      }),
    );

    expect(
      screen.getByRole("heading", { name: "The Blade Itself" }),
    ).toBeInTheDocument();
    expect(await screen.findByText(/Logen Ninefingers/)).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Go back" }));

    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(5);
    // Going back reuses the cached grid instead of searching again. The detail
    // page searched once more because it omits `filters` from its params, so it
    // gets its own cache entry.
    expect(searchBooks).toHaveBeenCalledTimes(2);
    expect(fetchWork).toHaveBeenCalledTimes(1);
  });
});
