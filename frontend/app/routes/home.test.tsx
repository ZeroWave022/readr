import { describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HomePage from "~/routes/home";
import BooksPage from "~/routes/books";
import { bookFiltersMock, searchBooksMock } from "~/test/mocks";
import { renderRoutes } from "~/test/renderRoutes";
import { loggedOut } from "~/test/session";

vi.mock("~/api/auth", () => ({
  authClient: { useSession: vi.fn(() => loggedOut) },
}));

const routes = [
  { path: "/", Component: HomePage },
  { path: "/books", Component: BooksPage },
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
    expect(
      screen.getByRole("link", { name: "Create an account" }),
    ).toBeInTheDocument();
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
});
