import { describe, expect, it, vi } from "vitest";
import { useParams } from "react-router";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { authClient } from "~/api/auth";
import { FAVORITE_BOOK_IDS, FAVORITE_BOOKS } from "~/hooks/useFavoriteBooks";
import HomePage from "~/routes/home";
import BooksPage from "~/routes/books";
import { bookFiltersMock, searchBooksMock } from "~/test/mocks";
import { renderRoutes } from "~/test/renderRoutes";
import { apiSearchBooks } from "~/test/fixtures/books";
import { loggedIn, loggedOut } from "~/test/session";

vi.mock("~/api/auth", () => ({
  authClient: { useSession: vi.fn(() => loggedOut) },
}));

function BookPageStub() {
  const { bookId } = useParams();
  return <h1>Book {bookId}</h1>;
}

const routes = [
  { path: "/", Component: HomePage },
  { path: "/books", Component: BooksPage },
  { path: "/book/:bookId", Component: BookPageStub },
];

const topRatedMock = searchBooksMock({
  title: "",
  sortBy: "RATING",
  sortDirection: "DESC",
  limit: 8,
  offset: 0,
});

describe("HomePage", () => {
  it("shows the top rated books from the API", async () => {
    renderRoutes(routes, { mocks: [topRatedMock, bookFiltersMock()] });

    expect(
      await screen.findAllByRole("link", { name: /View details for/ }),
    ).toHaveLength(3);
  });

  it("searches for books on the books page", async () => {
    const user = userEvent.setup();
    renderRoutes(routes, {
      mocks: [
        topRatedMock,
        bookFiltersMock(),
        searchBooksMock({ title: "blade", limit: 12, offset: 0 }),
      ],
    });

    await user.type(
      screen.getByRole("searchbox", { name: "Search for books" }),
      "blade",
    );
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByText("3 results")).toBeInTheDocument();
  });

  it("shows all books when searching with only whitespace", async () => {
    const user = userEvent.setup();
    renderRoutes(routes, {
      mocks: [topRatedMock, bookFiltersMock(), searchBooksMock()],
    });

    await user.type(
      screen.getByRole("searchbox", { name: "Search for books" }),
      "   ",
    );
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByText("3 results")).toBeInTheDocument();
  });

  it("shows how many books, genres and languages there are", async () => {
    renderRoutes(routes, { mocks: [topRatedMock, bookFiltersMock()] });

    const stats = screen.getByRole("region", { name: "Library statistics" });
    // The counts come from two queries, so wait for both: 3 books and 3 genres.
    await waitFor(() => {
      expect(within(stats).getAllByText("3")).toHaveLength(2);
    });
    expect(within(stats).getByText("2")).toBeInTheDocument();
  });

  it("opens the books page filtered by a popular genre", async () => {
    const user = userEvent.setup();
    renderRoutes(routes, {
      mocks: [
        topRatedMock,
        bookFiltersMock(),
        searchBooksMock({
          title: "",
          genres: ["Fantasy"],
          limit: 12,
          offset: 0,
        }),
      ],
    });

    await user.click(await screen.findByRole("link", { name: "Fantasy" }));

    expect(await screen.findByText("3 results")).toBeInTheDocument();
  });

  it("invites logged out users to create an account", async () => {
    renderRoutes(routes, { mocks: [topRatedMock, bookFiltersMock()] });

    expect(
      await screen.findByRole("region", { name: "Start your reading list" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Because you like/)).not.toBeInTheDocument();
  });

  it("recommends books from the user's favorite genre that they have not saved", async () => {
    vi.mocked(authClient.useSession).mockReturnValue(loggedIn);
    const [savedBook] = apiSearchBooks;
    renderRoutes(routes, {
      mocks: [
        topRatedMock,
        bookFiltersMock(),
        {
          request: { query: FAVORITE_BOOKS, variables: { limit: 12, offset: 0 } },
          result: {
            data: {
              favoriteBooks: {
                __typename: "BookSearchResult",
                totalCount: 1,
                books: [savedBook],
              },
              favoriteGenres: ["Fantasy"],
            },
          },
        },
        {
          request: { query: FAVORITE_BOOK_IDS },
          result: { data: { favoriteBookIds: [savedBook.id] } },
        },
        searchBooksMock({
          title: "",
          genres: ["Fantasy"],
          sortBy: "RATING",
          sortDirection: "DESC",
          limit: 12,
          offset: 0,
        }),
      ],
    });

    const forYou = await screen.findByRole("region", {
      name: "Because you like Fantasy",
    });
    expect(
      within(forYou).getAllByRole("link", { name: /View details for/ }),
    ).toHaveLength(2);
    expect(within(forYou).queryByText(savedBook.title)).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "Start your reading list" }),
    ).not.toBeInTheDocument();
  });

  it("opens a random book", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const user = userEvent.setup();
    renderRoutes(routes, {
      mocks: [
        topRatedMock,
        bookFiltersMock(),
        // 0.5 of 3 books is offset 1, the second book.
        searchBooksMock({ title: "", limit: 1, offset: 1 }, [apiSearchBooks[1]]),
      ],
    });

    const button = screen.getByRole("button", { name: "Surprise me" });
    await waitFor(() => {
      expect(button).toBeEnabled();
    });
    await user.click(button);

    expect(
      await screen.findByRole("heading", { name: "Book 2" }),
    ).toBeInTheDocument();
  });
});
