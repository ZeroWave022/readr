import { Link, useSearchParams } from "react-router";

import { BookCover } from "~/components/BookCover/BookCover";
import { BookRating } from "~/components/BookRating/BookRating";
import { FavoriteButton } from "~/components/FavoriteButton/FavoriteButton";
import { PageBreadcrumb } from "~/components/PageBreadcrumb/PageBreadcrumb";
import { BookBrowser } from "~/components/selectedBook/BookBrowser/BookBrowser";
import { BookDescription } from "~/components/selectedBook/BookDescription/BookDescription";
import { BookReviews } from "~/components/selectedBook/BookReviews/BookReviews";
import { Button } from "~/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/Card";
import { Separator } from "~/components/ui/Separator";
import { useBook } from "~/hooks/useBook";

import type { Route } from "./+types/selectedBook";

export default function SelectedBookPage({ params }: Route.ComponentProps) {
  const [searchParams] = useSearchParams();

  const origin = searchParams.get("origin");
  const { book, loading, error } = useBook({ id: params.bookId });

  const pageTitle = book ? `${book.title} | Readr` : "Book details | Readr";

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

        <BookBrowser bookId={book.id} />
      </article>
    </main>
  );
}
