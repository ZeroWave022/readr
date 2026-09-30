import styles from "./BookCard.module.css";
import { BookCover } from "~/components/BookCover/BookCover";
import { FavoriteButton } from "~/components/FavoriteButton/FavoriteButton";
import type { Book } from "~/api/types";

interface BookCardProps {
  book: Book;
  onBookSelect: (book: Book) => void;
}

function BookCard({ book, onBookSelect }: BookCardProps) {
  const selectBook = () => {
    onBookSelect(book);
  };

  return (
    <article className={styles.bookCard}>
      <FavoriteButton book={book} />

      <button
        type="button"
        onClick={selectBook}
        className={styles.bookCardButton}
        aria-label={`View details for ${book.title}`}
      >
        <BookCover book={book} />

        <section className={styles.info}>
          <h3 className={styles.title}>{book.title}</h3>
          <p>{book.author.join(", ")}</p>
          <p>{book.publishedYear ?? "Unknown"}</p>
        </section>
      </button>
    </article>
  );
}

export { BookCard };
