import { BookPagination } from "~/components/BookPagination/BookPagination";
import { useSearchBooks, SEARCH_LIMIT } from "~/api/useSearchBooks";
import { SearchBar } from "~/components/SearchBar/SearchBar";
import { BookCard } from "~/components/BookCard/BookCard";
import { SortSelect } from "~/components/SortSelect/SortSelect";
import { useBookSearchParams } from "~/api/useBookSearchParams";

export function meta() {
  return [
    { title: "Readr" },
    { name: "description", content: "Welcome to Readr!" },
  ];
}

export default function HomePage() {
  const { query, page, filters, sort } = useBookSearchParams();

  const { books, totalCount, loading, error } = useSearchBooks(
    query,
    filters,
    SEARCH_LIMIT,
    (page - 1) * SEARCH_LIMIT,
    sort,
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
          Sorry, there was an error loading the books. Please try again later.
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

      <SortSelect />
      <ul className="grid grid-cols-4 justify-center gap-4 mx-auto px-10 pb-10 pt-4 max-w-300 max-[1200px]:grid-cols-3 max-[1000px]:grid-cols-2 max-[600px]:grid-cols-1">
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
