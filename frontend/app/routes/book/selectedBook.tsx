import type { Route } from "./+types/selectedBook";
import { BookCover } from "~/components/BookCover/BookCover";
import { FavoriteButton } from "~/components/FavoriteButton/FavoriteButton";
import { Link, useSearchParams } from "react-router";
import { useBook } from "~/api/useBook";
import { SEARCH_LIMIT, useSearchBooks } from "~/api/useSearchBooks";
import { useBookSearchParams } from "~/api/useBookSearchParams";

export default function SelectedBookPage({ params }: Route.ComponentProps) {
  const [searchParams] = useSearchParams();
  const { query, page, filters, sort } = useBookSearchParams();

  const { book, loading, error, description } = useBook(params.bookId);

  const { books } = useSearchBooks(
    query,
    filters,
    SEARCH_LIMIT,
    (page - 1) * SEARCH_LIMIT,
    sort,
  );

  if (loading) {
    return (
      <main className="flex flex-col items-center justify-center h-full">
        <h1>Loading Book Details</h1>
        <p>The requested book details are currently being loaded.</p>
      </main>
    );
  }

  if (error || !book) {
    return (
      <main className="flex flex-col items-center justify-center h-full">
        <h1>Book Not Found</h1>
        <p>The requested book could not be found.</p>
      </main>
    );
  }

  // index is -1 if the book is not on the current search page;
  // then both browse buttons are disabled.
  const index = books.findIndex((b) => b.id === book.id);
  const previousBook = index > 0 ? books[index - 1] : undefined;
  const nextBook = index >= 0 ? books[index + 1] : undefined;

  return (
    <main>
      <article className="flex flex-row gap-2 px-10 py-10 mx-auto mt-15 max-w-300 max-[900px]:flex-col">
        <section className="relative flex flex-[0_0_40%] items-center justify-center rounded-md border bg-card p-7.5 max-[1000px]:min-[901px]:p-3.75 max-[900px]:min-[750px]:[&>img]:m-12.5">
          <Link
            to={{
              pathname: "/",
              search: searchParams.toString(),
            }}
            aria-label="Go back to search results"
            className="absolute left-0 -top-11 cursor-pointer rounded-md border bg-card px-4 py-2 text-[0.925rem] hover:border-primary"
          >
            Go back
          </Link>
          <nav
            className="absolute right-0 -top-11 flex gap-2"
            aria-label="Browse books"
          >
            <Link
              to={{
                pathname: previousBook ? `/book/${previousBook.id}` : "",
                search: searchParams.toString(),
              }}
              className={`cursor-pointer rounded-md border bg-card px-4 py-2 text-[0.925rem] ${previousBook ? "hover:border-primary" : "cursor-not-allowed bg-muted text-muted-foreground"}`}
              aria-disabled={!previousBook}
              aria-label="Previous book"
            >
              Previous
            </Link>
            <Link
              to={{
                pathname: nextBook ? `/book/${nextBook.id}` : "",
                search: searchParams.toString(),
              }}
              className={`cursor-pointer rounded-md border bg-card px-4 py-2 text-[0.925rem] ${nextBook ? "hover:border-primary" : "cursor-not-allowed bg-muted text-muted-foreground"}`}
              aria-disabled={!nextBook}
              aria-label="Next book"
            >
              Next
            </Link>
          </nav>
          <FavoriteButton book={book} />
          <BookCover book={book} />
        </section>
        <section className="flex-1 p-7.5 rounded-md border bg-card">
          <h3 className="mb-2 text-2xl">{book.title}</h3>
          <p>{book.author.join(", ")}</p>
          <p>{book.publishedYear ?? "Unknown"}</p>
          <h4 className="mt-4 pt-4 border-t leading-normal">Description</h4>
          <p>{description ?? "No description available"}</p>
        </section>
      </article>
    </main>
  );
}
