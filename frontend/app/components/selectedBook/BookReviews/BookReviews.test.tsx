import type { MockLink } from "@apollo/client/testing";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { authClient } from "~/api/auth";
import { BookReviews } from "~/components/selectedBook/BookReviews/BookReviews";
import { Toaster } from "~/components/ui/Toast";
import { BOOK_REVIEWS, MY_REVIEW, UPSERT_REVIEW } from "~/hooks/useReviews";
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
        <BookReviews bookId="1" bookTitle="The Blade Itself" />
        <Toaster />
      </>
    ),
  },
];

const otherUsersReview = {
  __typename: "Review" as const,
  id: 1,
  rating: 5,
  comment: "Very cool!",
  createdAt: "2026-11-01T12:00:00.000Z",
  user: { __typename: "ReviewAuthor" as const, id: "user-2", name: "Jane" },
};

// The reviews are refetched after posting a review, so the mocks can be used more than once
function bookReviewsMock(
  reviews = [otherUsersReview],
  { offset = 0, totalCount = reviews.length } = {},
): MockLink.MockedResponse {
  return {
    request: {
      query: BOOK_REVIEWS,
      variables: { bookId: 1, limit: 10, offset },
    },
    result: {
      data: {
        bookReviews: {
          __typename: "ReviewSearchResult",
          totalCount,
          reviews,
        },
      },
    },
    maxUsageCount: 2,
  };
}

function myReviewMock(
  myReview: { rating: number; comment: string | null } | null,
): MockLink.MockedResponse {
  return {
    request: { query: MY_REVIEW, variables: { bookId: 1 } },
    result: {
      data: {
        myReview: myReview && {
          __typename: "Review",
          id: 2,
          updatedAt: "2026-11-02T12:00:00.000Z",
          ...myReview,
        },
      },
    },
    maxUsageCount: 2,
  };
}

const upsertReviewMock: MockLink.MockedResponse = {
  request: {
    query: UPSERT_REVIEW,
    variables: { bookId: 1, rating: 4, comment: "Loved it." },
  },
  result: {
    data: {
      upsertReview: {
        __typename: "Review",
        id: 2,
        book: { __typename: "Book", id: 1, rating: 4.15, numRatings: 312506 },
      },
    },
  },
};

describe("BookReviews", () => {
  it("shows the book's reviews and asks a logged out user to log in", async () => {
    renderRoutes(routes, { mocks: [bookReviewsMock()] });

    expect(await screen.findByText("Very cool!")).toBeInTheDocument();
    expect(screen.getByText("Jane")).toBeInTheDocument();
    expect(screen.getByText("Rated 5 out of 5")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(
      screen.queryByRole("radiogroup", { name: "Your rating" }),
    ).not.toBeInTheDocument();
  });

  it("shows the page of reviews from the URL", async () => {
    renderRoutes(routes, {
      initialEntries: ["/?reviewPage=2"],
      mocks: [
        bookReviewsMock([otherUsersReview], { offset: 10, totalCount: 11 }),
      ],
    });

    expect(await screen.findByText("Very cool!")).toBeInTheDocument();
    expect(screen.getByRole("link", { current: "page" })).toHaveTextContent(
      "2",
    );
  });

  it.each(["0", "-1", "abc", "2.5"])(
    "goes to the first page when the page in the URL is %s",
    async (reviewPage) => {
      renderRoutes(routes, {
        initialEntries: [`/?reviewPage=${reviewPage}`],
        mocks: [bookReviewsMock([otherUsersReview], { totalCount: 11 })],
      });

      expect(await screen.findByText("Very cool!")).toBeInTheDocument();
      expect(screen.getByRole("link", { current: "page" })).toHaveTextContent(
        "1",
      );
    },
  );

  it("goes to the first page when the page has no reviews", async () => {
    renderRoutes(routes, {
      initialEntries: ["/?reviewPage=5"],
      mocks: [
        bookReviewsMock([], { offset: 40, totalCount: 11 }),
        bookReviewsMock([otherUsersReview], { totalCount: 11 }),
      ],
    });

    expect(await screen.findByText("Very cool!")).toBeInTheDocument();
    expect(screen.getByRole("link", { current: "page" })).toHaveTextContent(
      "1",
    );
  });

  it("requires a rating before posting a review", async () => {
    vi.mocked(authClient.useSession).mockReturnValue(loggedIn);
    const user = userEvent.setup();
    renderRoutes(routes, { mocks: [bookReviewsMock(), myReviewMock(null)] });

    await user.click(
      await screen.findByRole("button", { name: "Post review" }),
    );

    expect(await screen.findByText("Choose a rating.")).toBeInTheDocument();
  });

  it("posts the user's rating and comment", async () => {
    vi.mocked(authClient.useSession).mockReturnValue(loggedIn);
    const user = userEvent.setup();
    renderRoutes(routes, {
      mocks: [bookReviewsMock(), myReviewMock(null), upsertReviewMock],
    });

    await user.click(await screen.findByRole("radio", { name: "4 stars" }));
    expect(screen.getByRole("radio", { name: "4 stars" })).toBeChecked();

    await user.type(
      screen.getByRole("textbox", { name: "Comment (optional)" }),
      "  Loved it.  ",
    );
    await user.click(screen.getByRole("button", { name: "Post review" }));

    expect(
      await screen.findByText("Your review has been posted."),
    ).toBeInTheDocument();
  });

  it("goes back to an updated first page of reviews after posting", async () => {
    vi.mocked(authClient.useSession).mockReturnValue(loggedIn);
    // jsdom cannot scroll, and the page links scroll to the reviews heading
    Element.prototype.scrollIntoView = vi.fn();
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: false })),
    );
    const usersReview = {
      ...otherUsersReview,
      id: 2,
      comment: "Loved it.",
      user: { ...otherUsersReview.user, id: "user-1", name: "John" },
    };
    const user = userEvent.setup();
    renderRoutes(routes, {
      mocks: [
        // Only used once, so the first page must be fetched again after posting
        {
          ...bookReviewsMock([otherUsersReview], { totalCount: 11 }),
          maxUsageCount: 1,
        },
        bookReviewsMock([otherUsersReview], { offset: 10, totalCount: 11 }),
        bookReviewsMock([usersReview], { totalCount: 12 }),
        myReviewMock(null),
        upsertReviewMock,
      ],
    });

    await user.click(await screen.findByRole("link", { name: "2" }));
    await waitFor(() =>
      expect(screen.getByRole("link", { current: "page" })).toHaveTextContent(
        "2",
      ),
    );

    await user.click(screen.getByRole("radio", { name: "4 stars" }));
    await user.type(
      screen.getByRole("textbox", { name: "Comment (optional)" }),
      "Loved it.",
    );
    await user.click(screen.getByRole("button", { name: "Post review" }));

    expect(await screen.findByText("John")).toBeInTheDocument();
    expect(screen.getByRole("link", { current: "page" })).toHaveTextContent(
      "1",
    );
  });

  it("stays on the current page of reviews after updating", async () => {
    vi.mocked(authClient.useSession).mockReturnValue(loggedIn);
    const user = userEvent.setup();
    renderRoutes(routes, {
      initialEntries: ["/?reviewPage=2"],
      mocks: [
        bookReviewsMock([otherUsersReview], { offset: 10, totalCount: 11 }),
        myReviewMock({ rating: 3, comment: "It was okay." }),
        upsertReviewMock,
      ],
    });

    await user.click(await screen.findByRole("radio", { name: "4 stars" }));
    const comment = screen.getByRole("textbox", { name: "Comment (optional)" });
    await user.clear(comment);
    await user.type(comment, "Loved it.");
    await user.click(screen.getByRole("button", { name: "Update review" }));

    expect(
      await screen.findByText("Your review has been updated."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { current: "page" })).toHaveTextContent(
      "2",
    );
  });

  it("fills in the form with the user's existing review", async () => {
    vi.mocked(authClient.useSession).mockReturnValue(loggedIn);
    renderRoutes(routes, {
      mocks: [
        bookReviewsMock(),
        myReviewMock({ rating: 3, comment: "It was okay." }),
      ],
    });

    expect(
      await screen.findByRole("button", { name: "Update review" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "3 stars" })).toBeChecked();
    expect(
      screen.getByRole("textbox", { name: "Comment (optional)" }),
    ).toHaveValue("It was okay.");
    expect(
      screen.getByRole("button", { name: "Delete review" }),
    ).toBeInTheDocument();
  });
});
