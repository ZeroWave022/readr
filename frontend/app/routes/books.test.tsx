import { describe, expect, it, vi } from "vitest";
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BooksPage from "~/routes/books";
import SelectedBookPage from "~/routes/book/selectedBook";
import { SEARCH_BOOKS } from "~/hooks/useSearchBooks";
import { apiBook, apiSearchBooks } from "~/test/fixtures/books";
import {
  bookFacetsMock,
  bookMock,
  defaultSearchVariables,
  searchBooksMock,
} from "~/test/mocks";
import { renderRoutes } from "~/test/renderRoutes";
import { loggedOut } from "~/test/session";

// FavoriteButton on each book card reads the session. Logged out, it sends
// no GraphQL requests.
vi.mock("~/api/auth", () => ({
  authClient: { useSession: vi.fn(() => loggedOut) },
}));

// Every book card has a favorite button.
const findBookCards = () =>
  screen.findAllByRole("button", { name: /^Favorite / });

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

    expect(await findBookCards()).toHaveLength(3);
    expect(screen.getByText("Good Omens")).toBeInTheDocument();
    expect(
      screen.getByText("Terry Pratchett, Neil Gaiman"),
    ).toBeInTheDocument();
    expect(screen.getByText("3 results")).toBeInTheDocument();
  });

  it("keeps showing the previous books while new results load", async () => {
    const user = userEvent.setup();
    renderRoutes(routes, {
      initialEntries: ["/books"],
      mocks: [
        searchBooksMock(),
        bookFacetsMock(),
        {
          ...searchBooksMock(
            { ...defaultSearchVariables, genres: ["Romance"] },
            [apiSearchBooks[2]],
          ),
          delay: 100,
        },
      ],
    });
    expect(await findBookCards()).toHaveLength(3);

    await user.click(await screen.findByRole("checkbox", { name: "Romance" }));

    // No loading state that would flash on a fast connection
    expect(screen.queryByText("Loading books...")).not.toBeInTheDocument();
    expect(await findBookCards()).toHaveLength(3);
    await waitFor(async () => expect(await findBookCards()).toHaveLength(1));
  });

  it("shows a loading state when new results take a while", async () => {
    const user = userEvent.setup();
    renderRoutes(routes, {
      initialEntries: ["/books"],
      mocks: [
        searchBooksMock(),
        bookFacetsMock(),
        {
          ...searchBooksMock(
            { ...defaultSearchVariables, genres: ["Romance"] },
            [apiSearchBooks[2]],
          ),
          delay: 1000,
        },
      ],
    });
    expect(await findBookCards()).toHaveLength(3);

    await user.click(await screen.findByRole("checkbox", { name: "Romance" }));

    expect(await screen.findByText("Loading books...")).toBeInTheDocument();
    await waitFor(async () => expect(await findBookCards()).toHaveLength(1), {
      timeout: 2000,
    });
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
            query: "blade",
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
    expect(
      within(screen.getByRole("navigation", { name: "pagination" })).getByRole(
        "link",
        { current: "page" },
      ),
    ).toHaveTextContent("2");
  });

  it("only shows the filter options that give results for the search", async () => {
    renderRoutes(routes, {
      initialEntries: ["/books?q=dune&language=English"],
      mocks: [
        searchBooksMock({
          query: "dune",
          language: "English",
          limit: 12,
          offset: 0,
        }),
        bookFacetsMock({
          variables: { query: "dune", language: "English" },
          genres: [{ value: "Science Fiction", count: 3 }],
          languages: [
            { value: "English", count: 3 },
            { value: "French", count: 1 },
          ],
          bookFormats: [],
        }),
      ],
    });

    expect(
      await screen.findByRole("checkbox", { name: "Science Fiction" }),
    ).toHaveAccessibleDescription("3 books");
    expect(
      screen.queryByRole("checkbox", { name: "Fantasy" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: "French" }),
    ).toHaveAccessibleDescription("1 book");
    // No book format gives results, so the filter is hidden
    expect(
      screen.queryByRole("button", { name: "Book format" }),
    ).not.toBeInTheDocument();
  });

  it.each(["0", "abc", "999999999999"])(
    "goes to the first page with the same search when the page in the URL is %s",
    async (page) => {
      renderRoutes(routes, {
        initialEntries: [`/books?q=blade&page=${page}`],
        mocks: [
          searchBooksMock(
            { query: "blade", limit: 12, offset: 0 },
            undefined,
            15,
          ),
        ],
      });

      expect(await screen.findByText("15 results")).toBeInTheDocument();
      expect(
        within(
          screen.getByRole("navigation", { name: "pagination" }),
        ).getByRole("link", { current: "page" }),
      ).toHaveTextContent("1");
    },
  );

  it("tells the user when no books match the search", async () => {
    renderRoutes(routes, {
      initialEntries: ["/books?q=zzzz"],
      mocks: [
        searchBooksMock({ query: "zzzz", limit: 12, offset: 0 }, []),
        searchBooksMock(
          { query: "zzzz", fuzzy: true, limit: 12, offset: 0 },
          [],
        ),
        searchBooksMock(
          {
            query: "",
            minRatings: 10000,
            sortBy: "RATING",
            sortDirection: "DESC",
            limit: 12,
            offset: 0,
          },
          [],
        ),
      ],
    });

    expect(
      await screen.findByText("No books found for this search"),
    ).toBeInTheDocument();
    expect(screen.getByText("0 results")).toBeInTheDocument();
  });

  it("suggests books with similar titles when the search has a typo", async () => {
    renderRoutes(routes, {
      initialEntries: ["/books?q=blade+itslef"],
      mocks: [
        searchBooksMock({ query: "blade itslef", limit: 12, offset: 0 }, []),
        searchBooksMock({
          query: "blade itslef",
          fuzzy: true,
          limit: 12,
          offset: 0,
        }),
      ],
    });

    expect(
      await screen.findByRole("heading", { name: "Suggested books" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "No books found for this search. However, we found some books with similar titles or authors.",
      ),
    ).toBeInTheDocument();
    expect(await findBookCards()).toHaveLength(3);
  });

  it("shows a loading state instead of no results while the suggestions load", async () => {
    renderRoutes(routes, {
      initialEntries: ["/books?q=blade+itslef"],
      mocks: [
        searchBooksMock({ query: "blade itslef", limit: 12, offset: 0 }, []),
        {
          ...searchBooksMock({
            query: "blade itslef",
            fuzzy: true,
            limit: 12,
            offset: 0,
          }),
          delay: 500,
        },
      ],
    });

    // Let the search without results arrive, while the suggestions still load
    await act(() => new Promise((resolve) => setTimeout(resolve, 100)));

    expect(screen.getByText("Loading books...")).toBeInTheDocument();
    expect(
      screen.queryByText("No books found for this search"),
    ).not.toBeInTheDocument();
    expect(await findBookCards()).toHaveLength(3);
  });

  it("pages and sorts the similar titles", async () => {
    renderRoutes(routes, {
      initialEntries: ["/books?q=blade+itslef&sort=rating_desc&page=2"],
      mocks: [
        searchBooksMock(
          {
            query: "blade itslef",
            sortBy: "RATING",
            sortDirection: "DESC",
            limit: 12,
            offset: 12,
          },
          [],
        ),
        searchBooksMock(
          {
            query: "blade itslef",
            fuzzy: true,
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

    expect(await findBookCards()).toHaveLength(3);
    expect(
      screen.getByRole("combobox", { name: "Sort by" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "pagination" }),
    ).toBeInTheDocument();
  });

  it("suggests top-rated books with the same filters when the search has no results", async () => {
    renderRoutes(routes, {
      initialEntries: ["/books?q=zzzz&genres=Fantasy"],
      mocks: [
        searchBooksMock(
          { query: "zzzz", genres: ["Fantasy"], limit: 12, offset: 0 },
          [],
        ),
        searchBooksMock(
          {
            query: "zzzz",
            fuzzy: true,
            genres: ["Fantasy"],
            limit: 12,
            offset: 0,
          },
          [],
        ),
        searchBooksMock({
          query: "",
          genres: ["Fantasy"],
          minRatings: 10000,
          sortBy: "RATING",
          sortDirection: "DESC",
          limit: 12,
          offset: 0,
        }),
      ],
    });

    expect(
      await screen.findByRole("heading", { name: "Suggested books" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "No books found for this search. However, we found some top-rated books matching your filters.",
      ),
    ).toBeInTheDocument();
    expect(await findBookCards()).toHaveLength(3);
    expect(
      screen.queryByRole("combobox", { name: "Sort by" }),
    ).not.toBeInTheDocument();
  });

  it("suggests top-rated books without filters when the filters have no results", async () => {
    renderRoutes(routes, {
      initialEntries: ["/books?genres=Fantasy&maxPages=1"],
      mocks: [
        searchBooksMock(
          {
            query: "",
            genres: ["Fantasy"],
            maxPages: 1,
            limit: 12,
            offset: 0,
          },
          [],
        ),
        searchBooksMock({
          query: "",
          minRatings: 10000,
          sortBy: "RATING",
          sortDirection: "DESC",
          limit: 12,
          offset: 0,
        }),
      ],
    });

    expect(
      await screen.findByRole("heading", { name: "Suggested books" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "No books found for this search. However, we found some top-rated books you might like.",
      ),
    ).toBeInTheDocument();
    expect(await findBookCards()).toHaveLength(3);
  });

  it("keeps the user's minimum number of ratings in the suggestions when it is higher", async () => {
    renderRoutes(routes, {
      initialEntries: ["/books?q=zzzz&minRatings=50000"],
      mocks: [
        searchBooksMock(
          { query: "zzzz", minRatings: 50000, limit: 12, offset: 0 },
          [],
        ),
        searchBooksMock(
          {
            query: "zzzz",
            fuzzy: true,
            minRatings: 50000,
            limit: 12,
            offset: 0,
          },
          [],
        ),
        searchBooksMock({
          query: "",
          minRatings: 50000,
          sortBy: "RATING",
          sortDirection: "DESC",
          limit: 12,
          offset: 0,
        }),
      ],
    });

    expect(await findBookCards()).toHaveLength(3);
  });

  it("browses through the suggestions on a suggested book's details page", async () => {
    const user = userEvent.setup();
    renderRoutes(routes, {
      initialEntries: ["/books?q=zzzz"],
      // The suggestions are reused from Apollo's cache on the details page.
      mocks: [
        searchBooksMock({ query: "zzzz", limit: 12, offset: 0 }, []),
        searchBooksMock(
          { query: "zzzz", fuzzy: true, limit: 12, offset: 0 },
          [],
        ),
        searchBooksMock({
          query: "",
          minRatings: 10000,
          sortBy: "RATING",
          sortDirection: "DESC",
          limit: 12,
          offset: 0,
        }),
        bookMock(2, {
          ...apiBook,
          id: 2,
          title: "Before They Are Hanged",
          description: "The second book in The First Law trilogy.",
        }),
      ],
    });

    await user.click(
      await screen.findByRole("link", {
        name: /^Before They Are Hanged/,
      }),
    );

    expect(
      await screen.findByText("The second book in The First Law trilogy."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Go to previous book" }),
    ).not.toHaveAttribute("aria-disabled", "true");
    expect(
      screen.getByRole("link", { name: "Go to next book" }),
    ).not.toHaveAttribute("aria-disabled", "true");
  });

  it("shows an error message when the API request fails", async () => {
    renderRoutes(routes, {
      initialEntries: ["/books"],
      mocks: [
        {
          request: {
            query: SEARCH_BOOKS,
            variables: { query: "", limit: 12, offset: 0 },
          },
          error: new Error("Network error"),
        },
      ],
    });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sorry, there was an error loading the books. Please try again later.",
    );
  });

  it("opens a book's details and goes back to the same search", async () => {
    const user = userEvent.setup();
    const variables = { query: "blade", limit: 12, offset: 0 };
    renderRoutes(routes, {
      initialEntries: ["/books?q=blade"],
      // Each request is mocked once: the search results are reused from
      // Apollo's cache on the details page and when going back.
      mocks: [searchBooksMock(variables), bookMock(1, apiBook)],
    });

    await user.click(
      await screen.findByRole("link", {
        name: /^The Blade Itself/,
      }),
    );

    expect(await screen.findByText(/Logen Ninefingers/)).toBeInTheDocument();
    expect(
      screen.queryByRole("searchbox", { name: "Search for books" }),
    ).not.toBeInTheDocument();

    await user.click(
      // Rendered as a link, but exposed with role="button" by the Button component.
      screen.getByRole("button", { name: "Go back to search results" }),
    );

    expect(await findBookCards()).toHaveLength(3);
    expect(
      screen.getByRole("searchbox", { name: "Search for books" }),
    ).toHaveValue("blade");
  });
});
