import styles from "./BookCard.module.css";
import { BookCover } from "~/components/BookCover/BookCover";
import { FavoriteButton } from "~/components/FavoriteButton/FavoriteButton";
import type { Book } from "~/api/types";
import { Link, useSearchParams } from "react-router";

interface BookCardProps {
  book: Book;
}

function BookCard({ book }: BookCardProps) {
  const [searchParams] = useSearchParams();

  return (
    <article className={styles.bookCard}>
      <FavoriteButton book={book} />

      <Link
        to={`/book/${book.id}?${searchParams}`}
        className={styles.bookCardLink}
      >
        <button
          type="button"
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
      </Link>
    </article>
  );
}

export { BookCard };
