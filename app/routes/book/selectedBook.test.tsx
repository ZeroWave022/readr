import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { fetchWork, searchBooks } from "~/api/openLibrary";
import { renderWithQueryClient } from "~/test/renderWithQueryClient";
import { bookWithCover as book } from "~/test/fixtures/books";
import searchResponse from "~/test/fixtures/searchResponse.json";
import workResponse from "~/test/fixtures/workResponse.json";
import SelectedBookPage from "~/routes/book/selectedBook";
import HomePage from "~/routes/home";
import { createRoutesStub } from "react-router";

// SelectedBookPage needs both halves of the Open Library data: the book list
// through useBooks -> searchBooks, and the description through
// useBookDescription -> fetchWork. Mock both so no requests are made.
vi.mock(import("~/api/openLibrary"), async (importOriginal) => ({
  ...(await importOriginal()),
  searchBooks: vi.fn(),
  fetchWork: vi.fn(),
}));

const Stub = createRoutesStub([
  {
    path: "/",
    Component: HomePage,
  },
  {
    path: "/book/:bookId",
    Component: SelectedBookPage,
  },
]);

describe("SelectedBookPage", () => {
  it("shows the description once it has loaded", async () => {
    vi.mocked(searchBooks).mockResolvedValue(searchResponse);
    vi.mocked(fetchWork).mockResolvedValue(workResponse);

    renderWithQueryClient(<Stub initialEntries={[`/book/${book.id}`]} />);

    expect(
      await screen.findByRole("heading", { name: "The Blade Itself" }),
    ).toBeInTheDocument();
    expect(await screen.findByText(/Logen Ninefingers/)).toBeInTheDocument();
    expect(fetchWork).toHaveBeenCalledWith(book.id);
  });

  it("goes back to the grid when the back button is clicked", async () => {
    vi.mocked(searchBooks).mockResolvedValue(searchResponse);
    vi.mocked(fetchWork).mockResolvedValue(workResponse);
    const user = userEvent.setup();

    renderWithQueryClient(<Stub initialEntries={[`/book/${book.id}`]} />);

    await user.click(
      await screen.findByRole("link", { name: "Go back to search results" }),
    );

    // The grid comes back, so the navigation to "/" resolved.
    expect(await screen.findByRole("list")).toBeInTheDocument();
    expect(screen.queryByText(/Logen Ninefingers/)).toBe(null);
  });

  it("shows a message when the book is missing from the list", async () => {
    vi.mocked(searchBooks).mockResolvedValue(searchResponse);
    vi.mocked(fetchWork).mockResolvedValue(workResponse);

    renderWithQueryClient(<Stub initialEntries={["/book/1"]} />);

    expect(
      await screen.findByRole("heading", { name: "Book Not Found" }),
    ).toBeInTheDocument();
  });
});
