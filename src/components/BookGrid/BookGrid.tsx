import { BookCard } from "../BookCard/BookCard";
import { SearchBar } from "../SearchBar/SearchBar";
import styles from "./BookGrid.module.css";
import { useBooks } from "../../api/useBooks";
import type { Book, BookSearchParams } from "../../api/types";
import { Pagination } from "../Pagination/Pagination";
import { SEARCH_LIMIT } from "../../api/openLibrary";

interface BookGridProps {
  // The result of useBooks, owned by App so it outlives this component.
  booksQuery: ReturnType<typeof useBooks>;
  search: BookSearchParams;
  onSearchChange: (query: BookSearchParams) => void;
  page: number;
  onBookSelect: (book: Book) => void;
  onPageChange: (page: number) => void;
}

function BookGrid({
  booksQuery,
  search,
  onSearchChange,
  page,
  onBookSelect,
  onPageChange,
}: BookGridProps) {
  const { data, isPending, isError, error } = booksQuery;

  const searchBar = (
    <SearchBar
      query={search.query}
      filters={search.filters}
      onQueryChange={(value) => onSearchChange({ ...search, query: value })}
      onFilterChange={(value) => onSearchChange({ ...search, filters: value })}
    />
  );

  if (isPending) {
    return (
      <>
        {searchBar}
        <p role="status" className={styles.message}>
          Loading books...
        </p>
      </>
    );
  }

  if (isError) {
    return (
      <>
        {searchBar}
        <p role="status" className={styles.message}>
          Error: {error.message}
        </p>
      </>
    );
  }

  if (!data || data.books.length === 0) {
    return (
      <>
        {searchBar}
        <p role="status" className={styles.message}>
          No books found for this search
        </p>
      </>
    );
  }

  return (
    <>
      {searchBar}

      <>
        <ul className={styles.bookGrid}>
          {data.books.map((book) => (
            <li key={book.id}>
              <BookCard book={book} onBookSelect={onBookSelect} />
            </li>
          ))}
        </ul>
      </>
      <Pagination
        currentPage={page}
        totalPages={Math.ceil(data.numFound / SEARCH_LIMIT)}
        onPageChange={onPageChange}
      />
    </>
  );
}

export { BookGrid };
