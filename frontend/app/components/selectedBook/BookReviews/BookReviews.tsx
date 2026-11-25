import { Link, Navigate } from "react-router";

import { authClient } from "~/api/auth";
import { ReviewList } from "~/components/ReviewList/ReviewList";
import { ReviewForm } from "~/components/selectedBook/ReviewForm/ReviewForm";
import { Separator } from "~/components/ui/Separator";
import { Skeleton } from "~/components/ui/Skeleton";
import { usePageParam } from "~/hooks/usePageParam";
import {
  REVIEW_PAGE_PARAM,
  useBookReviews,
  useMyReview,
} from "~/hooks/useReviews";

function BookReviews({
  bookId,
  bookTitle,
}: {
  bookId: string;
  bookTitle: string;
}) {
  const { data: session } = authClient.useSession();
  const { review: myReview, loading: myReviewLoading } = useMyReview({
    bookId,
    enabled: !!session,
  });
  const { page, isInvalid, firstPageSearch } = usePageParam(REVIEW_PAGE_PARAM);
  const { reviews, totalCount, error } = useBookReviews({ bookId, page });

  return (
    <section
      aria-labelledby="book-reviews-heading"
      className="mt-8 flex flex-col gap-4"
    >
      <h2 id="book-reviews-heading" className="text-xl font-bold">
        Reviews
      </h2>
      <section aria-label="Your review" className="max-w-2xl">
        {!session ? (
          <p className="text-muted-foreground">
            <Link
              to="/login"
              className="text-primary underline dark:text-blue-300"
            >
              Log in
            </Link>{" "}
            to write a review.
          </p>
        ) : myReviewLoading ? (
          <Skeleton className="h-56" />
        ) : (
          <ReviewForm
            // Reset the form when the user's review changes, e.g. after deleting it
            key={myReview ? `${myReview.id}-${myReview.updatedAt}` : "new"}
            bookId={bookId}
            bookTitle={bookTitle}
            review={myReview}
          />
        )}
      </section>

      <Separator />

      {isInvalid || (page > 1 && reviews?.length === 0) ? (
        // The page is invalid or has no reviews, e.g. after reviews were deleted
        <Navigate to={{ search: firstPageSearch }} replace />
      ) : error ? (
        <p>Could not load the reviews. Please try again later.</p>
      ) : !reviews ? (
        <Skeleton className="h-24" />
      ) : reviews.length === 0 ? (
        <p className="text-muted-foreground">No reviews yet.</p>
      ) : (
        <ReviewList
          reviews={reviews}
          totalCount={totalCount}
          headingId="book-reviews-heading"
        />
      )}
    </section>
  );
}

export { BookReviews };
