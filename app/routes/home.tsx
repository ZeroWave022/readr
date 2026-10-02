import { Pagination } from "~/components/Pagination/Pagination";
import { SEARCH_LIMIT } from "~/api/openLibrary";
import { useBooks } from "~/api/useBooks";
import styles from "./home.module.css";
import { SearchBar } from "~/components/SearchBar/SearchBar";
import { BookCard } from "~/components/BookCard/BookCard";
import { useBookSearchParams } from "~/api/useBookSearchParams";

export function meta() {
  return [
    { title: "Readr" },
    { name: "description", content: "Welcome to Readr!" },
  ];
}

export default function HomePage() {
  const { query, page, filters } = useBookSearchParams();

  const { data, isPending, isError, error } = useBooks({
    query,
    page,
    filters,
  });

  if (isPending) {
    return (
      <main>
        <SearchBar />
        <p role="status" className={styles.message}>
          Loading books...
        </p>
      </main>
    );
  }

  if (isError) {
    return (
      <main>
        <SearchBar />
        <p role="status" className={styles.message}>
          Error: {error.message}
        </p>
      </main>
    );
  }

  if (data.books.length === 0) {
    return (
      <main>
        <SearchBar />
        <p role="status" className={styles.message}>
          No books found for this search
        </p>
      </main>
    );
  }

  return (
    <main>
      <SearchBar />
      <ul className={styles.bookGrid}>
        {data.books.map((book) => (
          <li key={book.id}>
            <BookCard book={book} />
          </li>
        ))}
      </ul>
      <Pagination totalPages={Math.ceil(data.numFound / SEARCH_LIMIT)} />
    </main>
  );
}
