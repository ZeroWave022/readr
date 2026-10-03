import type { Route } from "./+types/selectedBook";
import { BookCover } from "~/components/BookCover/BookCover";
import { FavoriteButton } from "~/components/FavoriteButton/FavoriteButton";
import { useBookDescription } from "~/api/useBookDescription";
import { Link, useSearchParams } from "react-router";
import { useBooks } from "~/api/useBooks";
import { useBookSearchParams } from "~/api/useBookSearchParams";

export default function SelectedBookPage({ params }: Route.ComponentProps) {
  const [searchParams] = useSearchParams();
  const { query, page, filters } = useBookSearchParams();

  const { data: bookQuery, isPending: isBooksPending } = useBooks({
    query,
    filters,
    page,
  });

  const {
    data: description,
    isPending: isDescriptionPending,
    isError,
  } = useBookDescription(params.bookId);

  const books = bookQuery?.books;
  const book = books?.find((b) => b.id === params.bookId);

  const descriptionText = isDescriptionPending
    ? "Loading description..."
    : isError
      ? "Error loading description"
      : (description ?? "No description available");

  if (isBooksPending || isDescriptionPending) {
    return (
      <main className="flex flex-col items-center justify-center h-full">
        <h1>Loading Book Details</h1>
        <p>The requested book details are currently being loaded.</p>
      </main>
    );
  }

  if (!books || !book) {
    return (
      <main className="flex flex-col items-center justify-center h-full">
        <h1>Book Not Found</h1>
        <p>The requested book could not be found.</p>
      </main>
    );
  }

  // index is -1 if the list has changed since the book was opened; then both
  // browse buttons are disabled.
  const index = books.findIndex((b) => b.id === params.bookId);
  const previousBook = index > 0 ? books[index - 1] : undefined;
  const nextBook = index >= 0 ? books[index + 1] : undefined;

  return (
    <main>
      <article className="flex flex-row gap-2 px-10 py-10 mx-auto mt-15 max-w-300 max-[900px]:flex-col">
        <section className="relative flex flex-[0_0_40%] items-center justify-center rounded-base border border-border bg-surface p-7.5 max-[1000px]:min-[901px]:p-3.75 max-[900px]:min-[750px]:[&>img]:m-12.5">
          <Link
            to={{
              pathname: "/",
              search: searchParams.toString(),
            }}
            aria-label="Go back to search results"
            className="absolute left-0 -top-11 cursor-pointer rounded-base border border-border bg-surface px-4 py-2 text-[0.925rem] hover:border-theme"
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
              className={`cursor-pointer rounded-base border border-border bg-surface px-4 py-2 text-[0.925rem] ${previousBook ? "hover:border-theme" : "cursor-not-allowed text-disabled"}`}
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
              className={`cursor-pointer rounded-base border border-border bg-surface px-4 py-2 text-[0.925rem] ${nextBook ? "hover:border-theme" : "cursor-not-allowed text-disabled"}`}
              aria-disabled={!nextBook}
              aria-label="Next book"
            >
              Next
            </Link>
          </nav>
          <FavoriteButton book={book} />
          <BookCover book={book} />
        </section>
        <section className="flex-1 p-7.5 rounded-base border border-border bg-surface">
          <h3 className="mb-2 text-2xl">{book.title}</h3>
          <p>{book.author.join(", ")}</p>
          <p>{book.publishedYear ?? "Unknown"}</p>
          <h4 className="mt-4 pt-4 border-t border-border leading-normal">
            Description
          </h4>
          <p>{descriptionText}</p>
        </section>
      </article>
    </main>
  );
}
