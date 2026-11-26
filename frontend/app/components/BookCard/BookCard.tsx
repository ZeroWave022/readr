import { StarIcon } from "lucide-react";
import { Link, useLocation, useSearchParams } from "react-router";

import { BookCover } from "~/components/BookCover/BookCover";
import { FavoriteButton } from "~/components/FavoriteButton/FavoriteButton";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/Card";
import { Skeleton } from "~/components/ui/Skeleton";
import type { SearchBook } from "~/hooks/useSearchBooks";

interface BookCardProps {
  book: SearchBook;
  // Overwrite the search params for the book details page, for example when coming from the homepage.
  searchListParams?: string;
}

function BookCard({ book, searchListParams }: BookCardProps) {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const isProfilePage = location.pathname === "/profile";

  const nextSearchParams = new URLSearchParams(
    searchListParams ?? searchParams,
  );

  if (isProfilePage) {
    nextSearchParams.set("origin", "favorites");
  }

  return (
    <Card className="group relative h-full bg-card p-0 transition-all duration-200 hover:shadow-xl has-[a:focus-visible]:border-ring has-[a:focus-visible]:ring-[3px] has-[a:focus-visible]:ring-ring/50">
      <Link
        to={{
          pathname: `/book/${book.id}`,
          search: nextSearchParams.toString(),
        }}
        className="flex h-full flex-col cursor-pointer p-6 rounded-xl"
      >
        <BookCover book={book} decorative />

        <CardHeader className="mt-4">
          <CardTitle className="font-bold">{book.title}</CardTitle>
        </CardHeader>

        <CardContent className="mt-2">
          <p>{book.authors.join(", ")}</p>
          <p className="text-muted-foreground">
            {book.publishYear ?? "Year unknown"}
          </p>
          <p
            className="mt-2 flex items-center gap-1 text-sm text-muted-foreground"
            role={book.rating != null ? "group" : undefined}
            aria-label={
              book.rating != null
                ? `Rating ${book.rating.toFixed(2)} out of 5 based on ${(book.numRatings ?? 0).toLocaleString("en")} ratings`
                : undefined
            }
          >
            {book.rating == null ? (
              "No ratings yet"
            ) : (
              <>
                <StarIcon
                  aria-hidden="true"
                  className="size-4 fill-amber-400 text-amber-400"
                />
                {/* <span> used strictly for inline text styling */}
                <span className="font-medium text-foreground">
                  {book.rating.toFixed(2)}
                </span>
                ({(book.numRatings ?? 0).toLocaleString("en")}
                {!isProfilePage && " ratings"})
              </>
            )}
          </p>
        </CardContent>
      </Link>

      <FavoriteButton book={book} />
    </Card>
  );
}

// A placeholder with the same layout as BookCard, so the grid doesn't jump
// when the books load. Hidden from screen readers, so the page should
// announce the loading itself
function BookCardSkeleton() {
  return (
    <Card aria-hidden="true" className="h-full bg-card p-6">
      <Skeleton className="mx-6 my-3 aspect-2/3" />
      <Skeleton className="mt-4 h-6 w-3/4" />
      <Skeleton className="mt-2 h-5 w-1/2" />
      <Skeleton className="h-5 w-1/4" />
      <Skeleton className="mt-2 h-5 w-2/3" />
    </Card>
  );
}

export { BookCard, BookCardSkeleton };
