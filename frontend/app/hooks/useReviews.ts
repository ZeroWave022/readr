import { gql, type TypedDocumentNode } from "@apollo/client";
import { skipToken, useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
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

// Number of reviews loaded at a time
const REVIEW_PAGE_LIMIT = 10;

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

// Loads more reviews when the user clicks "Show more", instead of using pages.
function useReviewLimit() {
  const [limit, setLimit] = useState(REVIEW_PAGE_LIMIT);

  return {
    limit,
    showMore: () => setLimit((current) => current + REVIEW_PAGE_LIMIT),
  };
}

function useBookReviews({ bookId }: { bookId: string }) {
  const { limit, showMore } = useReviewLimit();
  const { data, previousData, loading, error } = useQuery(BOOK_REVIEWS, {
    variables: { bookId: Number(bookId), limit, offset: 0 },
  });

  // Keep showing the current reviews while more are loading
  const result = (data ?? previousData)?.bookReviews;

  return {
    reviews: result?.reviews,
    totalCount: result?.totalCount ?? 0,
    loading,
    error,
    showMore,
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

function useMyReviews({ enabled }: { enabled: boolean }) {
  const { limit, showMore } = useReviewLimit();
  const { data, previousData, loading, error } = useQuery(
    MY_REVIEWS,
    enabled
      ? {
          variables: { limit, offset: 0 },
          // Reviews could be written on other pages, so refetch when the user visits their profile page.
          fetchPolicy: "cache-and-network",
        }
      : skipToken,
  );

  const result = (data ?? previousData)?.myReviews;

  return {
    reviews: result?.reviews,
    totalCount: result?.totalCount ?? 0,
    loading,
    error,
    showMore,
  };
}

function useReviewMutations({ bookId }: { bookId: string }) {
  const options = {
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

  return {
    upsertReview: ({ rating, comment }: { rating: number; comment: string }) =>
      upsertReview({ variables: { bookId: Number(bookId), rating, comment } }),
    deleteReview: () => deleteReview({ variables: { bookId: Number(bookId) } }),
    saving: upserting || deleting,
  };
}

export {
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
};
