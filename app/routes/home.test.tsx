import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HomePage from "~/routes/home";
import { fetchWork, searchBooks } from "~/api/openLibrary";
import { renderWithQueryClient } from "~/test/renderWithQueryClient";
import searchResponse from "~/test/fixtures/searchResponse.json";
import workResponse from "~/test/fixtures/workResponse.json";

// Mock both API functions so nothing is fetched from openlibrary.org.
vi.mock(import("~/api/openLibrary"), async (importOriginal) => ({
  ...(await importOriginal()),
  searchBooks: vi.fn(),
  fetchWork: vi.fn(),
}));

describe("HomePage", () => {
  it("opens a book's details from the grid and goes back", async () => {
    vi.mocked(searchBooks).mockResolvedValue(searchResponse);
    vi.mocked(fetchWork).mockResolvedValue(workResponse);
    const user = userEvent.setup();
    renderWithQueryClient(<HomePage />);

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
    // The test client uses the same staleTime as main.tsx, so going back reuses
    // the cached result instead of calling the API again.
    expect(searchBooks).toHaveBeenCalledTimes(1);
    expect(fetchWork).toHaveBeenCalledTimes(1);
  });
});
