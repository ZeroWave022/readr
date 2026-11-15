import { BookPagination } from "~/components/BookPagination/BookPagination";
import { useSearchBooks, type SearchBook } from "~/hooks/useSearchBooks";
import { SearchBar } from "~/components/books/SearchBar/SearchBar";
import { BookCard } from "~/components/BookCard/BookCard";
import { SortSelect } from "~/components/books/SortSelect/SortSelect";
import { PageBreadcrumb } from "~/components/PageBreadcrumb/PageBreadcrumb";
import { useBookSearchParams } from "~/hooks/useBookSearchParams";
import { useSuggestedBooks } from "~/hooks/useSuggestedBooks";
import { Navigate, useSearchParams } from "react-router";
import { BOOK_PAGE_LIMIT } from "~/lib/constants";

export function meta() {
  return [
    { title: "Browse books | Readr" },
    { name: "description", content: "Search and filter books on Readr" },
  ];
}

function BookList({
  books,
  searchListParams,
}: {
  books: SearchBook[];
  searchListParams?: string;
}) {
  return (
    <ul className="grid grid-cols-1 justify-center gap-4 mx-auto px-10 pb-10 pt-4 max-w-300 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {books.map((book) => (
        <li key={book.id}>
          <BookCard book={book} searchListParams={searchListParams} />
        </li>
      ))}
    </ul>
  );
}

function BooksBreadcrumb() {
  return (
    <PageBreadcrumb items={[{ label: "Home", to: "/" }, { label: "Books" }]} />
  );
}

export default function BooksPage() {
  const [searchParams] = useSearchParams();
  const { query, page, filters, sort } = useBookSearchParams();

  const { books, totalCount, loading, error } = useSearchBooks({
    filters,
    query,
    limit: BOOK_PAGE_LIMIT,
    offset: (page - 1) * BOOK_PAGE_LIMIT,
    sort,
  });

  const hasFilters = Object.values(filters).some(
    (value) => value !== undefined,
  );

  const {
    books: suggestions,
    totalCount: suggestionCount,
    similarTitles,
  } = useSuggestedBooks({
    query,
    filters,
    page,
    sort,
    enabled: !loading && !error && totalCount === 0,
  });

  // If we get no results, we set this so the book details page uses the suggestions
  // and the previous/next buttons work as expected.
  const suggestionParams = new URLSearchParams(searchParams);
  suggestionParams.set("origin", "suggestions");

  // Redirect to page 1, keeping the search query, filters and sort
  function redirectToFirstPage() {
    const firstPageParams = new URLSearchParams(searchParams);
    firstPageParams.delete("page");
    return <Navigate to={{ search: firstPageParams.toString() }} replace />;
  }

  if (loading) {
    return (
      <main>
        <BooksBreadcrumb />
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
        <BooksBreadcrumb />
        <SearchBar />
        <p
          role="alert"
          className="grid place-items-center min-h-[50svh] px-10 text-center"
        >
          Sorry, there was an error loading the books. Please try again later.
        </p>
      </main>
    );
  }

  // The page is beyond the last page of the search results
  if (page > 1 && totalCount > 0 && books?.length === 0) {
    return redirectToFirstPage();
  }

  if (!books || books.length === 0) {
    // The page is beyond the last page of the suggestions
    if (page > 1 && suggestions?.length === 0 && suggestionCount > 0) {
      return redirectToFirstPage();
    }

    if (suggestions && suggestions.length > 0) {
      return (
        <main>
          <BooksBreadcrumb />
          <SearchBar resultCount={0} />
          <section
            aria-labelledby="suggestions-heading"
            className="flex flex-col gap-2 pt-6"
          >
            <header className="px-10 text-center">
              {/* Hidden heading for screen readers */}
              <h2 id="suggestions-heading" className="sr-only">
                Suggested books
              </h2>
              <p role="status" className="text-muted-foreground">
                No books found for this search. However, we found some{" "}
                {similarTitles
                  ? "books with similar titles or authors"
                  : query && hasFilters
                    ? "top-rated books matching your filters"
                    : "top-rated books you might like"}
                .
              </p>
              {similarTitles && <SortSelect className="pt-6" />}
            </header>
            <BookList
              books={suggestions}
              searchListParams={suggestionParams.toString()}
            />
            <BookPagination
              totalPages={Math.ceil(suggestionCount / BOOK_PAGE_LIMIT)}
            />
          </section>
        </main>
      );
    }

    return (
      <main>
        <BooksBreadcrumb />
        <SearchBar resultCount={0} />
        <p
          role="status"
          className="grid place-items-center min-h-[50svh] px-10 text-center text-destructive"
        >
          No books found for this search
        </p>
      </main>
    );
  }

  return (
    <main>
      <BooksBreadcrumb />
      <SearchBar resultCount={totalCount} />
      <SortSelect />
      <BookList books={books} />
      <BookPagination totalPages={Math.ceil(totalCount / BOOK_PAGE_LIMIT)} />
    </main>
  );
}
