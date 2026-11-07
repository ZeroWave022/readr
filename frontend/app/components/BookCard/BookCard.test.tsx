import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { BookCard } from "~/components/BookCard/BookCard";
import { bookWithCover as book } from "~/test/fixtures/books";
import { renderRoutes } from "~/test/renderRoutes";
import { loggedOut } from "~/test/session";

// BookCard contains FavoriteButton, which reads the session. Logged out, it
// sends no GraphQL requests, so no Apollo mocks are needed here.
vi.mock("~/api/auth", () => ({
  authClient: { useSession: vi.fn(() => loggedOut) },
}));

const routes = [{ path: "/", Component: () => <BookCard book={book} /> }];

describe("BookCard", () => {
  it("shows title, authors and year from the book prop", () => {
    renderRoutes(routes);

    expect(screen.getByText("The Blade Itself")).toBeInTheDocument();
    expect(screen.getByText("Joe Abercrombie")).toBeInTheDocument();
    expect(screen.getByText("2001")).toBeInTheDocument();
  });

  it("shows the rating and how many ratings it is based on", () => {
    const ratedBook = { ...book, rating: 4.156, numRatings: 312505 };
    renderRoutes([
      { path: "/", Component: () => <BookCard book={ratedBook} /> },
    ]);

    expect(screen.getByText("4.16")).toBeInTheDocument();
    expect(screen.getByText(/312,505 ratings/)).toBeInTheDocument();
  });

  it("links to the book's details page, keeping the current search", () => {
    renderRoutes(routes, { initialEntries: ["/?q=fantasy"] });

    expect(
      screen.getByRole("link", { name: "View details for The Blade Itself" }),
    ).toHaveAttribute("href", `/book/${book.id}?q=fantasy`);
  });

  // Snapshot test: the rendered HTML is saved in __snapshots__/ the first time
  // the test runs. Later runs fail if the markup changes unexpectedly.
  // Run `pnpm test -u` to update the snapshot when a change is intended.
  it("matches the snapshot", () => {
    const { container } = renderRoutes(routes);

    expect(container).toMatchSnapshot();
  });
});
