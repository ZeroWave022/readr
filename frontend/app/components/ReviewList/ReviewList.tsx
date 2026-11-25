import { Link } from "react-router";

import { ItemPagination } from "~/components/ItemPagination/ItemPagination";
import { StarRating } from "~/components/StarRating/StarRating";
import { REVIEW_PAGE_LIMIT, REVIEW_PAGE_PARAM } from "~/hooks/useReviews";

interface ReviewListItem {
  id: number;
  rating: number;
  comment?: string | null;
  createdAt: string;
  user?: { name: string };
  book?: { id: number; title: string };
}

interface ReviewListProps {
  reviews: ReviewListItem[];
  totalCount: number;
  // Id of the list's heading, which we scroll to when changing page
  headingId: string;
}

function ReviewList({ reviews, totalCount, headingId }: ReviewListProps) {
  const totalPages = Math.ceil(totalCount / REVIEW_PAGE_LIMIT);

  // The div wrapper groups the review list with its pagination controls.
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col divide-y">
        {reviews.map((review) => (
          <li key={review.id}>
            <article className="flex flex-col gap-1 py-4">
              <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {review.book && (
                  <Link
                    to={`/book/${review.book.id}`}
                    className="font-medium hover:underline"
                  >
                    {review.book.title}
                  </Link>
                )}
                {review.user && (
                  // <span> used strictly for inline text styling.
                  <span className="font-medium">{review.user.name}</span>
                )}
                <StarRating rating={review.rating} />
                <time
                  dateTime={review.createdAt}
                  className="text-sm text-muted-foreground"
                >
                  {new Date(review.createdAt).toLocaleDateString("en", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </time>
              </header>
              {review.comment && (
                <p className="whitespace-pre-line">{review.comment}</p>
              )}
            </article>
          </li>
        ))}
      </ul>
      {totalPages > 1 && (
        <ItemPagination
          totalPages={totalPages}
          searchParam={REVIEW_PAGE_PARAM}
          scrollTargetId={headingId}
        />
      )}
    </div>
  );
}

export { ReviewList };
