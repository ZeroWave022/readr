import type { Route } from "./+types/selectedBook";
import styles from "./selectedBook.module.css";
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
      <main className={styles.infoText}>
        <h1>Loading Book Details</h1>
        <p>The requested book details are currently being loaded.</p>
      </main>
    );
  }

  if (!books || !book) {
    return (
      <main className={styles.infoText}>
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
      <article className={styles.bookDetails}>
        <section className={styles.coverSection}>
          <Link
            to={{
              pathname: "/",
              search: searchParams.toString(),
            }}
            aria-label="Go back to search results"
            className={styles.goBackButton}
          >
            Go back
          </Link>
          <nav className={styles.browseButtons} aria-label="Browse books">
            <Link
              to={{
                pathname: previousBook ? `/book/${previousBook.id}` : "",
                search: searchParams.toString(),
              }}
              className={
                previousBook ? styles.browseButton : styles.browseButtonDisabled
              }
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
              className={
                nextBook ? styles.browseButton : styles.browseButtonDisabled
              }
              aria-disabled={!nextBook}
              aria-label="Next book"
            >
              Next
            </Link>
          </nav>
          <FavoriteButton book={book} />
          <BookCover book={book} />
        </section>
        <section className={styles.info}>
          <h3 className={styles.title}>{book.title}</h3>
          <p>{book.author.join(", ")}</p>
          <p>{book.publishedYear ?? "Unknown"}</p>
          <h4 className={styles.description}>Description</h4>
          <p>{descriptionText}</p>
        </section>
      </article>
    </main>
  );
}
