import { BookPagination } from "~/components/BookPagination/BookPagination";
import { useSearchBooks } from "~/hooks/useSearchBooks";
import { SearchBar } from "~/components/books/SearchBar/SearchBar";
import { BookCard } from "~/components/BookCard/BookCard";
import { SortSelect } from "~/components/books/SortSelect/SortSelect";
import { useBookSearchParams } from "~/hooks/useBookSearchParams";
import { BOOK_PAGE_LIMIT } from "~/lib/constants";

export function meta() {
  return [
    { title: "Browse books | Readr" },
    { name: "description", content: "Search and filter books on Readr" },
  ];
}

export default function BooksPage() {
  const { query, page, filters, sort } = useBookSearchParams();

  const { books, totalCount, loading, error } = useSearchBooks({
    filters,
    title: query,
    limit: BOOK_PAGE_LIMIT,
    offset: (page - 1) * BOOK_PAGE_LIMIT,
    sort,
  });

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

  if (!books || books.length === 0) {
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
      <BookPagination totalPages={Math.ceil(totalCount / BOOK_PAGE_LIMIT)} />
    </main>
  );
}
