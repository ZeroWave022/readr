import { Link } from "react-router";
import { ArrowRightIcon } from "lucide-react";
import { BookCard } from "~/components/BookCard/BookCard";
import { RevealSection } from "~/components/home/RevealSection/RevealSection";
import { Skeleton } from "~/components/ui/Skeleton";
import type { SearchBook } from "~/hooks/useSearchBooks";
import { HOME_MIN_RATINGS } from "~/lib/constants";

// The same books on the books page, for "See all" and for browsing from a book.
const TOP_RATED_SEARCH = `?sort=rating_desc&minRatings=${HOME_MIN_RATINGS}`;

function TopRatedSection({
  books,
  loading,
}: {
  books?: SearchBook[];
  loading: boolean;
}) {
  const hasBooks = books && books.length > 0;

  return (
    <RevealSection
      aria-labelledby="top-rated-heading"
      className="mx-auto flex max-w-300 flex-col gap-6 px-10 py-12"
    >
      <header className="flex flex-wrap items-end justify-between gap-4">
        <hgroup>
          <h2 id="top-rated-heading" className="text-3xl tracking-tight">
            Top rated
          </h2>
          <p className="text-muted-foreground">
            The highest rated books in our library.
          </p>
        </hgroup>
        <Link
          to={{ pathname: "/books", search: TOP_RATED_SEARCH }}
          className="flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline dark:text-blue-300"
        >
          See all <ArrowRightIcon className="size-4" />
        </Link>
      </header>

      {loading || hasBooks ? (
        <ul
          aria-label={loading ? "Loading top rated books" : undefined}
          className="grid grid-cols-4 gap-4 max-[1200px]:grid-cols-3 max-[1000px]:grid-cols-2 max-[600px]:grid-cols-1"
        >
          {hasBooks
            ? books.map((book) => (
                <li key={book.id}>
                  <BookCard book={book} searchListParams={TOP_RATED_SEARCH} />
                </li>
              ))
            : Array.from({ length: 4 }, (_, index) => (
                <li key={index}>
                  <Skeleton className="aspect-2/3" />
                </li>
              ))}
        </ul>
      ) : (
        <p role="status">Could not load the top rated books right now.</p>
      )}
    </RevealSection>
  );
}

export { TopRatedSection };
