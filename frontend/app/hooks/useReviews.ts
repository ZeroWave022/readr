import { gql, type ApolloCache, type TypedDocumentNode } from "@apollo/client";
import { skipToken, useMutation, useQuery } from "@apollo/client/react";
import { useSearchParams } from "react-router";
import type {
  BookReviewsQuery,
  BookReviewsQueryVariables,
  DeleteReviewMutation,
  DeleteReviewMutationVariables,
  MyReviewQuery,
  MyReviewQueryVariables,
  MyReviewsQuery,
  MyReviewsQueryVariables,
  UpsertReviewMutation,
  UpsertReviewMutationVariables,
} from "~/api/types/graphql.generated";

// Number of reviews shown on a page
const REVIEW_PAGE_LIMIT = 10;

// Separate from "page", since the profile page also paginates favorite books
const REVIEW_PAGE_PARAM = "reviewPage";

const BOOK_REVIEWS: TypedDocumentNode<
  BookReviewsQuery,
  BookReviewsQueryVariables
> = gql`
  query BookReviews($bookId: Int!, $limit: Int, $offset: Int) {
    bookReviews(bookId: $bookId, limit: $limit, offset: $offset) {
      totalCount
      reviews {
        id
        rating
        comment
        createdAt
        user {
          id
          name
        }
      }
    }
  }
`;

const MY_REVIEW: TypedDocumentNode<MyReviewQuery, MyReviewQueryVariables> = gql`
  query MyReview($bookId: Int!) {
    myReview(bookId: $bookId) {
      id
      rating
      comment
      updatedAt
    }
  }
`;

const MY_REVIEWS: TypedDocumentNode<MyReviewsQuery, MyReviewsQueryVariables> =
  gql`
    query MyReviews($limit: Int, $offset: Int) {
      myReviews(limit: $limit, offset: $offset) {
        totalCount
        reviews {
          id
          rating
          comment
          createdAt
          book {
            id
            title
          }
        }
      }
    }
  `;

// Both mutations return the book's new combined rating, which updates the
// book in Apollo's cache so the rating on the page changes right away.
const UPSERT_REVIEW: TypedDocumentNode<
  UpsertReviewMutation,
  UpsertReviewMutationVariables
> = gql`
  mutation UpsertReview($bookId: Int!, $rating: Int!, $comment: String) {
    upsertReview(bookId: $bookId, rating: $rating, comment: $comment) {
      id
      book {
        id
        rating
        numRatings
      }
    }
  }
`;

const DELETE_REVIEW: TypedDocumentNode<
  DeleteReviewMutation,
  DeleteReviewMutationVariables
> = gql`
  mutation DeleteReview($bookId: Int!) {
    deleteReview(bookId: $bookId) {
      id
      rating
      numRatings
    }
  }
`;

/**
 * Reads the page of reviews from the URL. The page is null if the URL has an
 * invalid page, like "0" or "abc", so the caller can send the user to the first page
 */
function useReviewPage() {
  const [searchParams] = useSearchParams();
  const page = Number(searchParams.get(REVIEW_PAGE_PARAM) ?? "1");

  const firstPageParams = new URLSearchParams(searchParams);
  firstPageParams.delete(REVIEW_PAGE_PARAM);

  return {
    page: Number.isInteger(page) && page >= 1 ? page : null,
    firstPageSearch: firstPageParams.toString(),
  };
}

function useBookReviews({ bookId, page }: { bookId: string; page: number }) {
  const { data, previousData, error } = useQuery(BOOK_REVIEWS, {
    variables: {
      bookId: Number(bookId),
      limit: REVIEW_PAGE_LIMIT,
      offset: (page - 1) * REVIEW_PAGE_LIMIT,
    },
  });

  // Keep showing the current page while the next one is loading
  const result = (data ?? previousData)?.bookReviews;

  return {
    reviews: result?.reviews,
    totalCount: result?.totalCount ?? 0,
    error,
  };
}

function useMyReview({
  bookId,
  enabled,
}: {
  bookId: string;
  enabled: boolean;
}) {
  const { data, loading } = useQuery(
    MY_REVIEW,
    enabled ? { variables: { bookId: Number(bookId) } } : skipToken,
  );

  return { review: data?.myReview ?? null, loading };
}

function useMyReviews({ enabled, page }: { enabled: boolean; page: number }) {
  const { data, previousData, error } = useQuery(
    MY_REVIEWS,
    enabled
      ? {
          variables: {
            limit: REVIEW_PAGE_LIMIT,
            offset: (page - 1) * REVIEW_PAGE_LIMIT,
          },
          // Reviews could be written on other pages, so refetch when the user visits their profile page.
          fetchPolicy: "cache-and-network",
        }
      : skipToken,
  );

  const result = (data ?? previousData)?.myReviews;

  return {
    reviews: result?.reviews,
    totalCount: result?.totalCount ?? 0,
    error,
  };
}

function useReviewMutations({ bookId }: { bookId: string }) {
  const [, setSearchParams] = useSearchParams();
  const options = {
    // refetchQueries only refetches the page that is shown, so remove every
    // cached page of reviews. Otherwise other pages could show old reviews
    update: (cache: ApolloCache) => {
      cache.evict({ fieldName: "bookReviews" });
      cache.evict({ fieldName: "myReviews" });
      cache.gc();
    },
    refetchQueries: [BOOK_REVIEWS, MY_REVIEW, MY_REVIEWS],
    awaitRefetchQueries: true,
  };
  const [upsertReview, { loading: upserting }] = useMutation(
    UPSERT_REVIEW,
    options,
  );
  const [deleteReview, { loading: deleting }] = useMutation(
    DELETE_REVIEW,
    options,
  );

  // Posting or deleting a review moves reviews between pages, so go back to
  // the first page, where a new review is shown. Updating a review does not
  // move it, so then the user stays on the current page
  const goToFirstPage = () =>
    setSearchParams(
      (params) => {
        params.delete(REVIEW_PAGE_PARAM);
        return params;
      },
      { preventScrollReset: true },
    );

  return {
    upsertReview: async ({
      rating,
      comment,
      isNew,
    }: {
      rating: number;
      comment: string;
      isNew: boolean;
    }) => {
      await upsertReview({
        variables: { bookId: Number(bookId), rating, comment },
      });
      if (isNew) {
        goToFirstPage();
      }
    },
    deleteReview: async () => {
      await deleteReview({ variables: { bookId: Number(bookId) } });
      goToFirstPage();
    },
    saving: upserting || deleting,
  };
}

export {
  useReviewPage,
  useBookReviews,
  useMyReview,
  useMyReviews,
  useReviewMutations,
  BOOK_REVIEWS,
  MY_REVIEW,
  MY_REVIEWS,
  UPSERT_REVIEW,
  DELETE_REVIEW,
  REVIEW_PAGE_LIMIT,
  REVIEW_PAGE_PARAM,
};
