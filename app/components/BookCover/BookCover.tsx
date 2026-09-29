import styles from "./BookCover.module.css";
import type { Book } from "../../api/types";

interface BookCoverProps {
  book: Book;
}

function BookCover({ book }: BookCoverProps) {
  return book.coverImage ? (
    <img
      src={book.coverImage}
      alt={`Book cover of ${book.title}`}
      className={styles.coverImage}
    />
  ) : (
    <p className={styles.coverPlaceholder}>No cover available</p>
  );
}

export { BookCover };
