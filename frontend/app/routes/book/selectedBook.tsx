import type { Route } from "./+types/selectedBook";
import { PageBreadcrumb } from "~/components/PageBreadcrumb/PageBreadcrumb";
import { BookCover } from "~/components/BookCover/BookCover";
import { FavoriteButton } from "~/components/FavoriteButton/FavoriteButton";
import { BookDescription } from "~/components/selectedBook/BookDescription/BookDescription";
import { Button } from "~/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/Card";
import { Separator } from "~/components/ui/Separator";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "~/components/ui/Pagination";
import { Link, useSearchParams } from "react-router";
import { useBook } from "~/hooks/useBook";
import { useBrowseBooks } from "~/hooks/useBrowseBooks";
import { usePageParam } from "~/hooks/usePageParam";
import { cn } from "~/lib/utils";
import { BookRating } from "~/components/BookRating/BookRating";
import { BookReviews } from "~/components/selectedBook/BookReviews/BookReviews";

const DISABLED_STYLE = "pointer-events-none opacity-50";

export default function SelectedBookPage({ params }: Route.ComponentProps) {
  const [searchParams] = useSearchParams();
  const { page } = usePageParam();

  const origin = searchParams.get("origin");
  const { book, loading, error } = useBook({ id: params.bookId });

  const pageTitle = book ? `${book.title} | Readr` : "Book details | Readr";

  // index is -1 if the list of books is missing, e.g. while it loads or when
  // logged out, or if the book is not on the current page. Then both browse
  // buttons are disabled
  const { books, totalPages } = useBrowseBooks({ origin, page });
  const index = books?.findIndex((b) => b.id === params.bookId) ?? -1;
  const lastIndex = (books?.length ?? 0) - 1;

  // On the first or last book of the page, browsing continues on the
  // previous or next page, so that page is loaded too
  let adjacentPage: number | undefined;
  if (index === 0 && page > 1) {
    adjacentPage = page - 1;
  } else if (index >= 0 && index === lastIndex && page < totalPages) {
    adjacentPage = page + 1;
  }

  const { books: adjacentBooks } = useBrowseBooks({
    origin,
    page: adjacentPage ?? page,
    enabled: adjacentPage !== undefined,
  });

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

  const previousBook =
    index > 0
      ? books?.[index - 1]
      : adjacentPage === page - 1
        ? adjacentBooks?.at(-1)
        : undefined;
  const nextBook =
    index >= 0 && index < lastIndex
      ? books?.[index + 1]
      : adjacentPage === page + 1
        ? adjacentBooks?.[0]
        : undefined;

  // Browsing to a book on another page updates the page, so going back to
  // the list shows the page with that book
  function browseSearch(bookPage: number) {
    const browseParams = new URLSearchParams(searchParams);
    if (bookPage > 1) {
      browseParams.set("page", String(bookPage));
    } else {
      browseParams.delete("page");
    }
    return browseParams.toString();
  }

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
                  search: browseSearch(index > 0 ? page : page - 1),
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
                  search: browseSearch(index < lastIndex ? page : page + 1),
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
