import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import SelectedBookPage from "~/routes/book/selectedBook";
import { apiBook } from "~/test/fixtures/books";
import { bookMock, searchBooksMock } from "~/test/mocks";
import { renderRoutes } from "~/test/renderRoutes";
import { loggedOut } from "~/test/session";

// FavoriteButton reads the session. Logged out, it sends no GraphQL requests.
vi.mock("~/api/auth", () => ({
  authClient: { useSession: vi.fn(() => loggedOut) },
}));

const routes = [{ path: "/book/:bookId", Component: SelectedBookPage }];

describe("SelectedBookPage", () => {
  // The page loads the book itself, and the current search results so the
  // user can browse to the previous and next book.
  it("shows the book's details from the API", async () => {
    renderRoutes(routes, {
      initialEntries: ["/book/1"],
      mocks: [bookMock(1, apiBook), searchBooksMock()],
    });

    expect(await screen.findByText(/Logen Ninefingers/)).toBeInTheDocument();
    // The title is shown both in the breadcrumb and on the page.
    expect(screen.getAllByText("The Blade Itself")).toHaveLength(2);
    expect(screen.getByText("Joe Abercrombie")).toBeInTheDocument();
    expect(screen.getByText("Published: 2006")).toBeInTheDocument();
    expect(screen.getByText("Language: English")).toBeInTheDocument();
    expect(screen.getByText("ISBN: 9781591025948")).toBeInTheDocument();
  });

  it("shows a message when the book does not exist", async () => {
    renderRoutes(routes, {
      initialEntries: ["/book/999"],
      mocks: [bookMock(999, null), searchBooksMock()],
    });

    expect(
      await screen.findByRole("heading", { name: "Book Not Found" }),
    ).toBeInTheDocument();
  });

  // E.g. a shared link to a book from someone's favorites
  it("shows a book from the favorites when logged out, without browsing", async () => {
    renderRoutes(routes, {
      initialEntries: ["/book/1?origin=favorites"],
      mocks: [bookMock(1, apiBook)],
    });

    expect(await screen.findByText(/Logen Ninefingers/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Go to previous book" }),
    ).toHaveAttribute("aria-disabled", "true");
    expect(
      screen.getByRole("link", { name: "Go to next book" }),
    ).toHaveAttribute("aria-disabled", "true");
  });

  it("browses to the next book in the search results", async () => {
    const user = userEvent.setup();
    renderRoutes(routes, {
      initialEntries: ["/book/1"],
      mocks: [
        bookMock(1, apiBook),
        searchBooksMock(),
        bookMock(2, {
          ...apiBook,
          id: 2,
          title: "Before They Are Hanged",
          description: "The second book in The First Law trilogy.",
        }),
      ],
    });

    // The Blade Itself is the first search result, so there is no previous book.
    expect(
      await screen.findByRole("link", { name: "Go to previous book" }),
    ).toHaveAttribute("aria-disabled", "true");

    await user.click(screen.getByRole("link", { name: "Go to next book" }));

    expect(
      await screen.findByText("The second book in The First Law trilogy."),
    ).toBeInTheDocument();
  });
});
