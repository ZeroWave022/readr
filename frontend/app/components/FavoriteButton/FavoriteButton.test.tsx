import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { authClient } from "~/api/auth";
import { FavoriteButton } from "~/components/FavoriteButton/FavoriteButton";
import { Toaster } from "~/components/ui/Toast";
import {
  ADD_FAVORITE_BOOK,
  FAVORITE_BOOK_IDS,
  REMOVE_FAVORITE_BOOK,
} from "~/hooks/useFavoriteBooks";
import { bookWithCover as book } from "~/test/fixtures/books";
import { renderRoutes } from "~/test/renderRoutes";
import { loggedIn, loggedOut } from "~/test/session";

vi.mock("~/api/auth", () => ({
  authClient: { useSession: vi.fn(() => loggedOut) },
}));

const routes = [
  {
    path: "/",
    Component: () => (
      <>
        <FavoriteButton book={book} />
        <Toaster />
      </>
    ),
  },
];

// The favorites are stored in the backend. The button reads the ids of the
// user's favorite books, and reads them again after adding or removing one.
const favoriteIds = (ids: number[]) => ({
  request: { query: FAVORITE_BOOK_IDS },
  result: { data: { favoriteBookIds: ids } },
});

describe("FavoriteButton", () => {
  it("asks a logged out user to log in instead of saving", async () => {
    const user = userEvent.setup();
    renderRoutes(routes);

    await user.click(
      screen.getByRole("button", {
        name: "Favorite The Blade Itself",
        pressed: false,
      }),
    );

    expect(
      await screen.findByRole("alertdialog", {
        name: "Log in to save favorites",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  it("adds the book to the user's favorites", async () => {
    vi.mocked(authClient.useSession).mockReturnValue(loggedIn);
    const user = userEvent.setup();
    renderRoutes(routes, {
      mocks: [
        favoriteIds([]),
        {
          request: { query: ADD_FAVORITE_BOOK, variables: { bookId: 1 } },
          result: {
            data: { addFavoriteBook: { __typename: "Book", id: 1 } },
          },
        },
        favoriteIds([1]),
      ],
    });

    await user.click(
      screen.getByRole("button", {
        name: "Favorite The Blade Itself",
        pressed: false,
      }),
    );

    expect(
      await screen.findByRole("button", {
        name: "Favorite The Blade Itself",
        pressed: true,
      }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("removes a favorite book from the user's favorites", async () => {
    vi.mocked(authClient.useSession).mockReturnValue(loggedIn);
    const user = userEvent.setup();
    renderRoutes(routes, {
      mocks: [
        favoriteIds([1]),
        {
          request: { query: REMOVE_FAVORITE_BOOK, variables: { bookId: 1 } },
          result: { data: { removeFavoriteBook: true } },
        },
        favoriteIds([]),
      ],
    });

    // Shown as a favorite once the user's favorites have loaded.
    await user.click(
      await screen.findByRole("button", {
        name: "Favorite The Blade Itself",
        pressed: true,
      }),
    );

    expect(
      await screen.findByRole("button", {
        name: "Favorite The Blade Itself",
        pressed: false,
      }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("shows an error message when saving fails", async () => {
    vi.mocked(authClient.useSession).mockReturnValue(loggedIn);
    const user = userEvent.setup();
    renderRoutes(routes, {
      mocks: [
        favoriteIds([]),
        {
          request: { query: ADD_FAVORITE_BOOK, variables: { bookId: 1 } },
          error: new Error("Network error"),
        },
      ],
    });

    await user.click(
      screen.getByRole("button", {
        name: "Favorite The Blade Itself",
        pressed: false,
      }),
    );

    expect(
      await screen.findByText(
        "Could not update your favorites. Please try again.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "Favorite The Blade Itself",
        pressed: false,
      }),
    ).toHaveAttribute("aria-pressed", "false");
  });
});
