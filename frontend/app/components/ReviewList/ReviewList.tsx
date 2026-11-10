import { Link } from "react-router";
import { StarRating } from "~/components/StarRating/StarRating";
import { Button } from "~/components/ui/Button";
import { Spinner } from "~/components/ui/Spinner";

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
  loading: boolean;
  onShowMore: () => void;
}

function ReviewList({
  reviews,
  totalCount,
  loading,
  onShowMore,
}: ReviewListProps) {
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
      {reviews.length < totalCount && (
        <Button
          type="button"
          variant="outline"
          className="w-fit self-center"
          onClick={onShowMore}
          disabled={loading}
        >
          {loading && <Spinner aria-hidden="true" />}
          Show more reviews
        </Button>
      )}
    </div>
  );
}

export { ReviewList };
