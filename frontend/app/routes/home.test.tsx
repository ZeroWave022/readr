import { describe, expect, it, vi } from "vitest";
import { useParams } from "react-router";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { authClient } from "~/api/auth";
import {
  ADD_FAVORITE_BOOK,
  FAVORITE_BOOK_IDS,
  FAVORITE_BOOKS,
} from "~/hooks/useFavoriteBooks";
import HomePage from "~/routes/home";
import BooksPage from "~/routes/books";
import { bookFiltersMock, searchBooksMock } from "~/test/mocks";
import { renderRoutes } from "~/test/renderRoutes";
import { apiSearchBooks } from "~/test/fixtures/books";
import { loggedIn, loggedOut } from "~/test/session";
import { FAVORITE_BOOKS_PAGE_LIMIT, HOME_MIN_RATINGS } from "~/lib/constants";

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

// The user's saved book and top genres, used for the recommendations.
const [savedBook] = apiSearchBooks;
const favoritesMocks = (favoriteGenres: string[], bookIds = [savedBook.id]) => [
  {
    request: {
      query: FAVORITE_BOOKS,
      variables: { limit: FAVORITE_BOOKS_PAGE_LIMIT, offset: 0 },
    },
    result: {
      data: {
        favoriteBooks: {
          __typename: "BookSearchResult",
          totalCount: 1,
          books: [savedBook],
        },
        favoriteGenres,
      },
    },
  },
  {
    request: { query: FAVORITE_BOOK_IDS },
    result: { data: { favoriteBookIds: bookIds } },
  },
];

const recommendationsMock = (genre: string) =>
  searchBooksMock({
    title: "",
    genres: [genre],
    minRatings: HOME_MIN_RATINGS,
    sortBy: "RATING",
    sortDirection: "DESC",
    limit: 12,
    offset: 0,
  });

const topRatedMock = searchBooksMock({
  title: "",
  minRatings: HOME_MIN_RATINGS,
  sortBy: "RATING",
  sortDirection: "DESC",
  limit: 8,
  offset: 0,
});

// The number of books in the whole library, for the stats and "Surprise me".
const bookCountMock = searchBooksMock(
  { title: "", limit: 0, offset: 0 },
  [],
  apiSearchBooks.length,
);

describe("HomePage", () => {
  it("shows the top rated books from the API", async () => {
    renderRoutes(routes, {
      mocks: [topRatedMock, bookCountMock, bookFiltersMock()],
    });

    expect(
      await screen.findAllByRole("link", { name: /View details for/ }),
    ).toHaveLength(3);
    // The details page browses the same top rated list with previous/next.
    expect(
      screen.getByRole("link", { name: "View details for The Blade Itself" }),
    ).toHaveAttribute(
      "href",
      `/book/1?sort=rating_desc&minRatings=${HOME_MIN_RATINGS}`,
    );
  });

  it("searches for books on the books page", async () => {
    const user = userEvent.setup();
    renderRoutes(routes, {
      mocks: [
        topRatedMock,
        bookCountMock,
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
      mocks: [
        topRatedMock,
        bookCountMock,
        bookFiltersMock(),
        searchBooksMock(),
      ],
    });

    await user.type(
      screen.getByRole("searchbox", { name: "Search for books" }),
      "   ",
    );
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByText("3 results")).toBeInTheDocument();
  });

  it("shows how many books, genres and languages there are", async () => {
    renderRoutes(routes, {
      mocks: [topRatedMock, bookCountMock, bookFiltersMock()],
    });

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
        bookCountMock,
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
    renderRoutes(routes, {
      mocks: [topRatedMock, bookCountMock, bookFiltersMock()],
    });

    expect(
      await screen.findByRole("region", { name: "Start your reading list" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Because you like/)).not.toBeInTheDocument();
  });

  it("recommends books from the user's favorite genre that they have not saved", async () => {
    vi.mocked(authClient.useSession).mockReturnValue(loggedIn);
    renderRoutes(routes, {
      mocks: [
        topRatedMock,
        bookCountMock,
        bookFiltersMock(),
        ...favoritesMocks(["Fantasy"]),
        recommendationsMock("Fantasy"),
      ],
    });

    const forYou = await screen.findByRole("region", {
      name: "Because you like Fantasy",
    });
    expect(
      await within(forYou).findAllByRole("link", { name: /View details for/ }),
    ).toHaveLength(2);
    expect(within(forYou).queryByText(savedBook.title)).not.toBeInTheDocument();
    expect(
      within(forYou).getByRole("link", {
        name: "View details for Good Omens",
      }),
    ).toHaveAttribute(
      "href",
      `/book/3?genres=Fantasy&sort=rating_desc&minRatings=${HOME_MIN_RATINGS}`,
    );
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
        bookCountMock,
        bookFiltersMock(),
        // 0.5 of 3 books is offset 1, the second book.
        searchBooksMock({ title: "", limit: 1, offset: 1 }, [
          apiSearchBooks[1],
        ]),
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

  it("switches the recommendations between the user's favorite genres", async () => {
    vi.mocked(authClient.useSession).mockReturnValue(loggedIn);
    const user = userEvent.setup();
    renderRoutes(routes, {
      mocks: [
        topRatedMock,
        bookCountMock,
        bookFiltersMock(),
        ...favoritesMocks(["Fantasy", "Romance"]),
        recommendationsMock("Fantasy"),
        recommendationsMock("Romance"),
      ],
    });

    const romance = await screen.findByRole("tab", { name: "Romance" });
    expect(romance).toHaveAttribute("aria-selected", "false");
    await user.click(romance);

    expect(
      await screen.findByRole("heading", { name: "Because you like Romance" }),
    ).toBeInTheDocument();
    expect(romance).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("link", { name: /More Romance/ })).toHaveAttribute(
      "href",
      `/books?genres=Romance&sort=rating_desc&minRatings=${HOME_MIN_RATINGS}`,
    );
  });

  it("explains the surprise me button in a tooltip", async () => {
    const user = userEvent.setup();
    renderRoutes(routes, {
      mocks: [topRatedMock, bookCountMock, bookFiltersMock()],
    });

    const button = screen.getByRole("button", { name: "Surprise me" });
    // Disabled until the number of books has loaded.
    await waitFor(() => {
      expect(button).toBeEnabled();
    });
    await user.hover(button);

    expect(
      await screen.findByText("Open a random book from the library"),
    ).toBeInTheDocument();
  });

  it("keeps the recommendations in place when the user saves one of them", async () => {
    vi.mocked(authClient.useSession).mockReturnValue(loggedIn);
    const user = userEvent.setup();
    renderRoutes(routes, {
      mocks: [
        topRatedMock,
        bookCountMock,
        bookFiltersMock(),
        ...favoritesMocks(["Fantasy"]),
        recommendationsMock("Fantasy"),
        {
          request: { query: ADD_FAVORITE_BOOK, variables: { bookId: 2 } },
          result: { data: { addFavoriteBook: { __typename: "Book", id: 2 } } },
        },
        // After saving, the user's top genre changes as well.
        ...favoritesMocks(["Romance"], [savedBook.id, 2]),
      ],
    });

    const forYou = await screen.findByRole("region", {
      name: "Because you like Fantasy",
    });
    await user.click(
      await within(forYou).findByRole("button", {
        name: "Add Before They Are Hanged to favorites",
      }),
    );

    expect(
      await within(forYou).findByRole("button", {
        name: "Remove Before They Are Hanged from favorites",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Because you like Fantasy" }),
    ).toBeInTheDocument();
    expect(
      within(forYou).getAllByRole("link", { name: /View details for/ }),
    ).toHaveLength(2);
  });
});
