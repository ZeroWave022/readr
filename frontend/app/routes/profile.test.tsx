import type { MockLink } from "@apollo/client/testing";
import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FAVORITE_BOOKS } from "~/hooks/useFavoriteBooks";
import { MY_REVIEWS } from "~/hooks/useReviews";
import ProfilePage from "~/routes/profile";
import { renderRoutes } from "~/test/renderRoutes";
import { loggedIn } from "~/test/session";

vi.mock("~/api/auth", () => ({
  authClient: { useSession: vi.fn(() => loggedIn) },
}));

const routes = [{ path: "/profile", Component: ProfilePage }];

// No favorite books, so the page sends no requests for the book cards.
// While a redirect is in progress, the page can render with the old and the
// new page more than once, and each render refetches, so the mock can be reused
function favoriteBooksMock(offset: number): MockLink.MockedResponse {
  return {
    request: { query: FAVORITE_BOOKS, variables: { limit: 3, offset } },
    result: {
      data: {
        favoriteBooks: {
          __typename: "BookSearchResult",
          totalCount: 0,
          books: [],
        },
        favoriteGenres: [],
      },
    },
    maxUsageCount: Number.POSITIVE_INFINITY,
  };
}

function myReviewsMock(offset: number): MockLink.MockedResponse {
  return {
    request: { query: MY_REVIEWS, variables: { limit: 10, offset } },
    result: {
      data: {
        myReviews: {
          __typename: "ReviewSearchResult",
          totalCount: 11,
          reviews: [
            {
              __typename: "Review",
              id: 1,
              rating: 5,
              comment: "Very cool!",
              createdAt: "2026-11-01T12:00:00.000Z",
              book: { __typename: "Book", id: 1, title: "The Blade Itself" },
            },
          ],
        },
      },
    },
    maxUsageCount: 2,
  };
}

describe("ProfilePage", () => {
  it("goes to the first page of favorites and keeps the page of reviews", async () => {
    renderRoutes(routes, {
      initialEntries: ["/profile?page=3&reviewPage=2"],
      mocks: [favoriteBooksMock(6), favoriteBooksMock(0), myReviewsMock(10)],
    });

    expect(
      await screen.findByText(/You have no favorite books yet/),
    ).toBeInTheDocument();
    expect(screen.getByText("Very cool!")).toBeInTheDocument();
  });

  it("shows an error instead of going to the first page when favorites fail to load", async () => {
    renderRoutes(routes, {
      initialEntries: ["/profile?page=2"],
      mocks: [
        {
          request: {
            query: FAVORITE_BOOKS,
            variables: { limit: 3, offset: 3 },
          },
          error: new Error("Network error"),
        },
        favoriteBooksMock(0),
        myReviewsMock(0),
      ],
    });

    expect(
      await screen.findByText(
        "Could not load your favorite books. Please try again later.",
      ),
    ).toBeInTheDocument();
  });
});
