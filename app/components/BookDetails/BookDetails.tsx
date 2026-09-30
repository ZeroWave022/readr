import styles from "./BookDetails.module.css";
import { BookCover } from "~/components/BookCover/BookCover";
import { FavoriteButton } from "~/components/FavoriteButton/FavoriteButton";
import type { Book } from "~/api/types";
import { useBookDescription } from "~/api/useBookDescription";

interface BookDetailsProps {
  book: Book;
  // The list the book was opened from, used to browse to its neighbours.
  books: Book[];
  onBookSelect: (book: Book) => void;
  onGoBack: () => void;
}

function BookDetails({
  book,
  books,
  onBookSelect,
  onGoBack,
}: BookDetailsProps) {
  const { data: description, isPending, isError } = useBookDescription(book.id);
  const descriptionText = isPending
    ? "Loading description..."
    : isError
      ? "Error loading description"
      : (description ?? "No description available");

  // index is -1 if the list has changed since the book was opened; then both
  // browse buttons are disabled.
  const index = books.findIndex((b) => b.id === book.id);
  const previousBook = index > 0 ? books[index - 1] : undefined;
  const nextBook = index >= 0 ? books[index + 1] : undefined;

  return (
    <article className={styles.bookDetails}>
      <section className={styles.coverSection}>
        <button
          type="button"
          onClick={onGoBack}
          className={styles.goBackButton}
        >
          Go back
        </button>
        <nav className={styles.browseButtons} aria-label="Browse books">
          <button
            type="button"
            className={styles.browseButton}
            onClick={() => {
              if (previousBook) onBookSelect(previousBook);
            }}
            disabled={!previousBook}
            aria-label="Previous book"
          >
            Previous
          </button>
          <button
            type="button"
            className={styles.browseButton}
            onClick={() => {
              if (nextBook) onBookSelect(nextBook);
            }}
            disabled={!nextBook}
            aria-label="Next book"
          >
            Next
          </button>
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
  );
}

export { BookDetails };
