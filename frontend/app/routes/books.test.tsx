import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BooksPage from "~/routes/books";
import SelectedBookPage from "~/routes/book/selectedBook";
import { SEARCH_BOOKS } from "~/hooks/useSearchBooks";
import { apiBook } from "~/test/fixtures/books";
import { bookMock, searchBooksMock } from "~/test/mocks";
import { renderRoutes } from "~/test/renderRoutes";
import { loggedOut } from "~/test/session";

// FavoriteButton on each book card reads the session. Logged out, it sends
// no GraphQL requests.
vi.mock("~/api/auth", () => ({
  authClient: { useSession: vi.fn(() => loggedOut) },
}));

// Every book card is a link to the book's details page.
const findBookLinks = () =>
  screen.findAllByRole("link", { name: /View details for/ });

const routes = [
  { path: "/books", Component: BooksPage },
  { path: "/book/:bookId", Component: SelectedBookPage },
];

describe("BooksPage", () => {
  it("shows the books and the number of results from the API", async () => {
    renderRoutes(routes, {
      initialEntries: ["/books"],
      mocks: [searchBooksMock()],
    });

    expect(await findBookLinks()).toHaveLength(3);
    expect(screen.getByText("Good Omens")).toBeInTheDocument();
    expect(
      screen.getByText("Terry Pratchett, Neil Gaiman"),
    ).toBeInTheDocument();
    expect(screen.getByText("3 results")).toBeInTheDocument();
  });

  // Searching, filtering and sorting happen in the backend on the whole
  // result set, so the page has to pass all of it on to the API. The mock
  // only answers a request with exactly these variables.
  it("sends the search, filters, sort and page from the URL to the API", async () => {
    renderRoutes(routes, {
      initialEntries: [
        "/books?q=blade&genres=Fantasy&genres=Romance&language=English" +
          "&bookFormat=Paperback&minPages=100&maxPages=500&minRatings=1000" +
          "&sort=rating_desc&page=2",
      ],
      mocks: [
        searchBooksMock(
          {
            title: "blade",
            genres: ["Fantasy", "Romance"],
            language: "English",
            bookFormat: "Paperback",
            minPages: 100,
            maxPages: 500,
            minRatings: 1000,
            sortBy: "RATING",
            sortDirection: "DESC",
            limit: 12,
            offset: 12,
          },
          undefined,
          15,
        ),
      ],
    });

    expect(await screen.findByText("15 results")).toBeInTheDocument();
    expect(screen.getByRole("link", { current: "page" })).toHaveTextContent(
      "2",
    );
  });

  it("tells the user when no books match the search", async () => {
    renderRoutes(routes, {
      initialEntries: ["/books?q=zzzz"],
      mocks: [searchBooksMock({ title: "zzzz", limit: 12, offset: 0 }, [])],
    });

    expect(
      await screen.findByText("No books found for this search"),
    ).toBeInTheDocument();
    expect(screen.getByText("0 results")).toBeInTheDocument();
  });

  it("shows an error message when the API request fails", async () => {
    renderRoutes(routes, {
      initialEntries: ["/books"],
      mocks: [
        {
          request: {
            query: SEARCH_BOOKS,
            variables: { title: "", limit: 12, offset: 0 },
          },
          error: new Error("Network error"),
        },
      ],
    });

    expect(
      await screen.findByText(
        "Sorry, there was an error loading the books. Please try again later.",
      ),
    ).toBeInTheDocument();
  });

  it("opens a book's details and goes back to the same search", async () => {
    const user = userEvent.setup();
    const variables = { title: "blade", limit: 12, offset: 0 };
    renderRoutes(routes, {
      initialEntries: ["/books?q=blade"],
      // Each request is mocked once: the search results are reused from
      // Apollo's cache on the details page and when going back.
      mocks: [searchBooksMock(variables), bookMock(1, apiBook)],
    });

    await user.click(
      await screen.findByRole("link", {
        name: "View details for The Blade Itself",
      }),
    );

    expect(await screen.findByText(/Logen Ninefingers/)).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /View details for/ }),
    ).not.toBeInTheDocument();

    await user.click(
      // Rendered as a link, but exposed with role="button" by the Button component.
      screen.getByRole("button", { name: "Go back to search results" }),
    );

    expect(await findBookLinks()).toHaveLength(3);
    expect(
      screen.getByRole("searchbox", { name: "Search for books" }),
    ).toHaveValue("blade");
  });
});
