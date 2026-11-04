import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HomePage from "~/routes/home";
import BooksPage from "~/routes/books";
import { searchBooksMock } from "~/test/mocks";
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
    renderRoutes(routes, { mocks: [topRatedMock] });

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
    renderRoutes(routes, { mocks: [topRatedMock, searchBooksMock()] });

    await user.type(
      screen.getByRole("searchbox", { name: "Search for books" }),
      "   ",
    );
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByText("3 results")).toBeInTheDocument();
  });
});
