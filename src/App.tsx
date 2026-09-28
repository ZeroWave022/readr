import { useState } from "react";
import { Header } from "./components/Header/Header.tsx";
import { Footer } from "./components/Footer/Footer.tsx";
import { BookGrid } from "./components/BookGrid/BookGrid.tsx";
import { BookDetails } from "./components/BookDetails/BookDetails.tsx";
import { useBooks } from "./api/useBooks.ts";
import { useDebounce } from "./components/BookGrid/useDebounce.ts";
import type { Book, BookFilters, BookSearchParams } from "./api/types.ts";

function App() {
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  // Search state and the fetched books live here instead of in BookGrid, so
  // they survive switching to BookDetails and back.
  const [search, setSearch] = useState<BookSearchParams>(() => {
    const rawFilters = sessionStorage.getItem("filters");
    const initFilters = JSON.parse(rawFilters ?? "{}") as BookFilters;

    return {
      query: "",
      page: 1,
      filters: initFilters,
    };
  });

  const debouncedSearch = useDebounce(search, 500);
  // We can perform a search if we have either a string query,
  // or at least one filter.
  // If we have neither, use the default "subject:fantasy".
  const hasFilters = Object.keys(debouncedSearch.filters ?? {}).length > 0;
  const query =
    hasFilters || debouncedSearch.query.length > 0
      ? debouncedSearch.query
      : "subject:fantasy";

  const booksQuery = useBooks({
    query,
    page: search.page,
    filters: debouncedSearch.filters,
  });

  return (
    <>
      <Header />
      <main>
        {selectedBook ? (
          <BookDetails
            book={selectedBook}
            books={booksQuery.data?.books ?? []}
            onBookSelect={setSelectedBook}
            onGoBack={() => setSelectedBook(null)}
          />
        ) : (
          <BookGrid
            booksQuery={booksQuery}
            search={search}
            onSearchChange={setSearch}
            page={search.page ?? 1}
            onBookSelect={setSelectedBook}
            onPageChange={(page) => setSearch({ ...search, page })}
          />
        )}
      </main>
      <Footer />
    </>
  );
}

export { App };
