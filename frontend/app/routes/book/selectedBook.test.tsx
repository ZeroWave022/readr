import type { MockLink } from "@apollo/client/testing";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { authClient } from "~/api/auth";
import { FAVORITE_BOOKS, FAVORITE_BOOK_IDS } from "~/hooks/useFavoriteBooks";
import SelectedBookPage from "~/routes/book/selectedBook";
import { apiBook, apiSearchBooks } from "~/test/fixtures/books";
import {
  bookMock,
  defaultSearchVariables,
  searchBooksMock,
} from "~/test/mocks";
import { renderRoutes } from "~/test/renderRoutes";
import { loggedIn, loggedOut } from "~/test/session";

// FavoriteButton reads the session. Logged out, it sends no GraphQL requests.
vi.mock("~/api/auth", () => ({
  authClient: { useSession: vi.fn(() => loggedOut) },
}));

const routes = [{ path: "/book/:bookId", Component: SelectedBookPage }];

// The first book on page 2, after the three search results on page 1
const apiNextPageBook = {
  ...apiSearchBooks[0],
  id: 4,
  title: "Last Argument of Kings",
};

// The favorites are refetched every time the page renders them
function favoriteBooksMock(
  offset: number,
  books: typeof apiSearchBooks,
): MockLink.MockedResponse {
  return {
    request: { query: FAVORITE_BOOKS, variables: { limit: 3, offset } },
    result: {
      data: {
        favoriteBooks: { __typename: "BookSearchResult", totalCount: 4, books },
        favoriteGenres: [],
      },
    },
    maxUsageCount: Number.POSITIVE_INFINITY,
  };
}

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

  it("browses past the last book on the page to the next page and back", async () => {
    const user = userEvent.setup();
    renderRoutes(routes, {
      initialEntries: ["/book/3"],
      mocks: [
        bookMock(3, { ...apiBook, id: 3, title: "Good Omens" }),
        bookMock(4, { ...apiBook, id: 4, title: "Last Argument of Kings" }),
        searchBooksMock(defaultSearchVariables, apiSearchBooks, 13),
        searchBooksMock(
          { ...defaultSearchVariables, offset: 12 },
          [apiNextPageBook],
          13,
        ),
      ],
    });

    const next = () => screen.getByRole("link", { name: "Go to next book" });
    await waitFor(() =>
      expect(next()).toHaveAttribute("aria-disabled", "false"),
    );
    await user.click(next());

    expect(
      await screen.findByRole("heading", { name: "Last Argument of Kings" }),
    ).toBeInTheDocument();
    // Going back to the list shows the page with this book
    expect(
      screen.getByRole("button", { name: "Go back to search results" }),
    ).toHaveAttribute("href", "/books?page=2");

    await user.click(screen.getByRole("link", { name: "Go to previous book" }));

    expect(
      await screen.findByRole("heading", { name: "Good Omens" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Go back to search results" }),
    ).toHaveAttribute("href", "/books");
  });

  it("cannot browse past the last search result", async () => {
    renderRoutes(routes, {
      initialEntries: ["/book/3"],
      mocks: [
        bookMock(3, { ...apiBook, id: 3, title: "Good Omens" }),
        searchBooksMock(),
      ],
    });

    await waitFor(() =>
      expect(
        screen.getByRole("link", { name: "Go to previous book" }),
      ).toHaveAttribute("aria-disabled", "false"),
    );
    expect(
      screen.getByRole("link", { name: "Go to next book" }),
    ).toHaveAttribute("aria-disabled", "true");
  });

  it("browses to the next page of the favorites", async () => {
    vi.mocked(authClient.useSession).mockReturnValue(loggedIn);
    const user = userEvent.setup();
    renderRoutes(routes, {
      initialEntries: ["/book/3?origin=favorites"],
      mocks: [
        bookMock(3, { ...apiBook, id: 3, title: "Good Omens" }),
        bookMock(4, { ...apiBook, id: 4, title: "Last Argument of Kings" }),
        favoriteBooksMock(0, apiSearchBooks),
        favoriteBooksMock(3, [apiNextPageBook]),
        {
          request: { query: FAVORITE_BOOK_IDS },
          result: { data: { favoriteBookIds: [1, 2, 3, 4] } },
          maxUsageCount: Number.POSITIVE_INFINITY,
        },
      ],
    });

    const next = () => screen.getByRole("link", { name: "Go to next book" });
    await waitFor(() =>
      expect(next()).toHaveAttribute("aria-disabled", "false"),
    );
    await user.click(next());

    expect(
      await screen.findByRole("heading", { name: "Last Argument of Kings" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Go back to search results" }),
    ).toHaveAttribute("href", "/profile?page=2");
  });
});
