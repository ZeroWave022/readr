import { Link, useSearchParams } from "react-router";

import { authClient } from "~/api/auth";
import { BookCover } from "~/components/BookCover/BookCover";
import { BookRating } from "~/components/BookRating/BookRating";
import { FavoriteButton } from "~/components/FavoriteButton/FavoriteButton";
import { PageBreadcrumb } from "~/components/PageBreadcrumb/PageBreadcrumb";
import { BookDescription } from "~/components/selectedBook/BookDescription/BookDescription";
import { BookReviews } from "~/components/selectedBook/BookReviews/BookReviews";
import { Button } from "~/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/Card";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "~/components/ui/Pagination";
import { Separator } from "~/components/ui/Separator";
import { useBook } from "~/hooks/useBook";
import { useBookSearchParams } from "~/hooks/useBookSearchParams";
import { useFavoriteBooks } from "~/hooks/useFavoriteBooks";
import { useSearchBooks } from "~/hooks/useSearchBooks";
import { useSuggestedBooks } from "~/hooks/useSuggestedBooks";
import { BOOK_PAGE_LIMIT } from "~/lib/constants";
import { cn } from "~/lib/utils";

import type { Route } from "./+types/selectedBook";

const DISABLED_STYLE = "pointer-events-none opacity-50";

export default function SelectedBookPage({ params }: Route.ComponentProps) {
  const [searchParams] = useSearchParams();
  const { query, page, filters, sort } = useBookSearchParams();
  const { data: session } = authClient.useSession();

  const origin = searchParams.get("origin");
  const { book, loading, error } = useBook({ id: params.bookId });

  const pageTitle = book ? `${book.title} | Readr` : "Book details | Readr";

  const { books: searchBooks } = useSearchBooks({
    filters,
    query,
    limit: BOOK_PAGE_LIMIT,
    offset: (page - 1) * BOOK_PAGE_LIMIT,
    sort,
    enabled: origin !== "favorites" && origin !== "suggestions",
  });

  const { books: favoriteBooks } = useFavoriteBooks({
    page,
    // Only logged in users have favorites
    enabled: origin === "favorites" && !!session,
  });

  const { books: suggestedBooks } = useSuggestedBooks({
    query,
    filters,
    page,
    sort,
    enabled: origin === "suggestions",
  });

  const books =
    origin === "favorites"
      ? favoriteBooks
      : origin === "suggestions"
        ? suggestedBooks
        : searchBooks;

  if (loading) {
    return (
      <main className="flex flex-col items-center justify-center h-full">
        {/* Uses <title> instead of meta() to allow the document title to be defined dynamically in the route. */}
        <title>{pageTitle}</title>
        <h1>Loading Book Details</h1>
        <p>The requested book details are currently being loaded.</p>
      </main>
    );
  }

  if (error || !book) {
    return (
      <main className="flex flex-col items-center justify-center h-full">
        {/* Uses <title> instead of meta() to allow the document title to be defined dynamically in the route. */}
        <title>{pageTitle}</title>
        <h1>Book Not Found</h1>
        <p>The requested book could not be found.</p>
      </main>
    );
  }

  const paramsWithoutOrigin = new URLSearchParams(searchParams);
  paramsWithoutOrigin.delete("origin");

  // index is -1 if the list of books is missing, e.g. while it loads or when
  // logged out, or if the book is not on the current page. Then both browse
  // buttons are disabled
  const index = books?.findIndex((b) => b.id === book.id) ?? -1;
  const previousBook = index > 0 ? books?.[index - 1] : undefined;
  const nextBook = index >= 0 ? books?.[index + 1] : undefined;

  return (
    <main>
      {/* Uses <title> instead of meta() to allow the document title to be defined dynamically in the route. */}
      <title>{pageTitle}</title>
      {origin === "favorites" ? (
        <PageBreadcrumb
          items={[
            { label: "Home", to: "/" },
            {
              label: "Profile",
              to: {
                pathname: "/profile",
                search: paramsWithoutOrigin.toString(),
              },
            },
            {
              label: "Favorites",
              to: {
                pathname: "/profile",
                search: paramsWithoutOrigin.toString(),
              },
            },
            { label: book.title },
          ]}
        />
      ) : (
        <PageBreadcrumb
          items={[
            { label: "Home", to: "/" },
            {
              label: "Books",
              to: {
                pathname: "/books",
                search: paramsWithoutOrigin.toString(),
              },
            },
            { label: book.title },
          ]}
        />
      )}

      <article className="flex flex-col gap-4 mx-auto max-w-300 px-10 py-10">
        <Button
          variant="outline"
          size="lg"
          className="w-fit"
          aria-label="Go back to search results"
          nativeButton={false}
          render={
            <Link
              to={{
                pathname: origin === "favorites" ? "/profile" : "/books",
                search: paramsWithoutOrigin.toString(),
              }}
            />
          }
        >
          Go back
        </Button>

        <section className="grid grid-cols-1 gap-2 lg:items-stretch lg:grid-cols-[2fr_3fr]">
          <Card className="relative min-h-96 items-center justify-center p-7.5 lg:sticky lg:top-[calc(var(--header-height)+1rem)] lg:h-160 lg:self-start [&>figure]:w-76 [&>figure]:max-w-full [&>p]:w-80 [&>p]:max-w-full">
            <FavoriteButton book={book} />
            <BookCover book={book} loading="eager" />
            <BookRating rating={book.rating} numRatings={book.numRatings} />
          </Card>

          <section className="flex flex-col gap-2 lg:self-stretch">
            <Card className="p-7.5 lg:flex-1">
              <CardHeader className="px-0">
                <CardTitle>
                  <h1 className="text-2xl font-bold">{book.title}</h1>
                </CardTitle>
              </CardHeader>
              <CardContent className="px-0 text-md">
                <p>{book.authors.join(", ")}</p>
                <p>Published: {book.publishYear ?? "Unknown"}</p>
                <p>Language: {book.language ?? "Unknown"}</p>
                <Separator className="my-4" />
                <h2 className="text-lg font-bold leading-normal">
                  Description
                </h2>
                <BookDescription key={book.id} description={book.description} />
              </CardContent>
            </Card>

            <Card className="p-7.5 min-h-32">
              <CardHeader className="px-0">
                <CardTitle className="text-xl">More info</CardTitle>
              </CardHeader>
              <CardContent className="px-0">
                <p className="text-sm text-muted-foreground">
                  ISBN: {book.isbn}
                </p>
              </CardContent>
            </Card>
          </section>
        </section>

        <BookReviews key={book.id} bookId={book.id} bookTitle={book.title} />

        <Pagination aria-label="Browse books" className="mt-8">
          <PaginationContent className="gap-8">
            <PaginationItem>
              <PaginationPrevious
                to={{
                  pathname: `/book/${(previousBook ?? book).id}`,
                  search: searchParams.toString(),
                }}
                aria-label="Go to previous book"
                aria-disabled={!previousBook}
                tabIndex={!previousBook ? -1 : undefined} // -1 means the link is skipped when tabbing
                className={cn(
                  "[&>span]:block",
                  !previousBook && DISABLED_STYLE,
                )}
              />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                to={{
                  pathname: `/book/${(nextBook ?? book).id}`,
                  search: searchParams.toString(),
                }}
                aria-label="Go to next book"
                aria-disabled={!nextBook}
                tabIndex={!nextBook ? -1 : undefined} // -1 means the link is skipped when tabbing
                className={cn("[&>span]:block", !nextBook && DISABLED_STYLE)}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </article>
    </main>
  );
}
