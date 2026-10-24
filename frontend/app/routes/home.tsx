import { BookPagination } from "~/components/BookPagination/BookPagination";
import { useSearchBooks, SEARCH_LIMIT } from "~/api/useSearchBooks";
import { SearchBar } from "~/components/SearchBar/SearchBar";
import { BookCard } from "~/components/BookCard/BookCard";
import { useBookSearchParams } from "~/api/useBookSearchParams";

export function meta() {
  return [
    { title: "Readr" },
    { name: "description", content: "Welcome to Readr!" },
  ];
}

// Eslint fails while filters is not used. Kept since it will be used in the future,
// and will be fixed before milestone 2.
export default function HomePage() {
  const { rawQuery, page } = useBookSearchParams();

  const { books, totalCount, loading, error } = useSearchBooks(
    rawQuery,
    SEARCH_LIMIT,
    (page - 1) * SEARCH_LIMIT,
  );

  if (loading) {
    return (
      <main>
        <SearchBar />
        <p
          role="status"
          className="grid place-items-center min-h-[50svh] px-10 text-center"
        >
          Loading books...
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main>
        <SearchBar />
        <p
          role="status"
          className="grid place-items-center min-h-[50svh] px-10 text-center"
        >
          Error: {error.message}
        </p>
      </main>
    );
  }

  if (books.length === 0) {
    return (
      <main>
        <SearchBar resultCount={0} />
        <p
          role="status"
          className="grid place-items-center min-h-[50svh] px-10 text-center"
        >
          No books found for this search
        </p>
      </main>
    );
  }

  return (
    <main>
      <SearchBar resultCount={totalCount} />
      <ul className="grid grid-cols-4 justify-center gap-4 mx-auto px-10 py-10 max-w-300  max-[1200px]:grid-cols-3 max-[1000px]:grid-cols-2 max-[600px]:grid-cols-1">
        {books.map((book) => (
          <li key={book.id}>
            <BookCard book={book} />
          </li>
        ))}
      </ul>
      <BookPagination totalPages={Math.ceil(totalCount / SEARCH_LIMIT)} />
    </main>
  );
}
