import type { ReactNode } from "react";
import { Navigate, useSearchParams } from "react-router";

import { BookCard, BookCardSkeleton } from "~/components/BookCard/BookCard";
import { ItemPagination } from "~/components/ItemPagination/ItemPagination";
import { PageBreadcrumb } from "~/components/PageBreadcrumb/PageBreadcrumb";
import { BookFilters } from "~/components/books/BookFilters/BookFilters";
import { SearchBar } from "~/components/books/SearchBar/SearchBar";
import { SortSelect } from "~/components/books/SortSelect/SortSelect";
import { Button } from "~/components/ui/Button";
import {
  useBookSearchParams,
  useResetFilters,
} from "~/hooks/useBookSearchParams";
import { useDataIsDelayed } from "~/hooks/useDataIsDelayed";
import { usePageParam } from "~/hooks/usePageParam";
import { type SearchBook, useSearchBooks } from "~/hooks/useSearchBooks";
import { useSuggestedBooks } from "~/hooks/useSuggestedBooks";
import { BOOK_PAGE_LIMIT } from "~/lib/constants";

// Loading that takes longer than this shows skeletons instead of the previous books
const SLOW_LOADING_MS = 300;

export function meta() {
  return [
    { title: "Browse books | Readr" },
    { name: "description", content: "Search and filter books on Readr" },
  ];
}

const BOOK_GRID_CLASSES =
  "grid grid-cols-1 justify-center gap-4 mx-auto px-10 pb-10 pt-4 max-w-300 sm:grid-cols-2 xl:grid-cols-3";

function BookList({
  books,
  searchListParams,
}: {
  books: SearchBook[];
  searchListParams?: string;
}) {
  return (
    <ul className={BOOK_GRID_CLASSES}>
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

// Placeholder cards in the same grid as BookList, so the page keeps its shape
// while books load
function BookListSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading books...
      </p>
      <ul aria-hidden="true" className={BOOK_GRID_CLASSES}>
        {Array.from({ length: BOOK_PAGE_LIMIT }, (_, index) => (
          <li key={index}>
            <BookCardSkeleton />
          </li>
        ))}
      </ul>
    </>
  );
}

// Every state of the page uses the same layout, so the filter sidebar stays
// in place (and keeps its state) while new results are loading
function BooksLayout({
  resultCount,
  children,
}: {
  resultCount?: number;
  children: ReactNode;
}) {
  return (
    <main className="flex gap-2 w-full mx-auto max-w-360 lg:px-10">
      <aside
        aria-label="Book filters"
        className="hidden sticky top-[calc(var(--header-height)+1.5rem)] self-start shrink-0 w-72 max-h-[calc(100svh-var(--header-height)-3rem)] mt-40 mb-13 p-4 overflow-y-auto rounded-xl border bg-card lg:block"
      >
        <BookFilters />
      </aside>
      {/* The div wrapper groups the breadcrumb, search bar, and page content into a single layout column. */}
      <div className="flex-1 min-w-0">
        <BooksBreadcrumb />
        <SearchBar resultCount={resultCount} />
        {children}
      </div>
    </main>
  );
}

export default function BooksPage() {
  const [searchParams] = useSearchParams();
  const { query, page, filters, sort, activeFiltersCount } =
    useBookSearchParams();
  const { isInvalid: isInvalidPage, firstPageSearch } = usePageParam();
  const resetFilters = useResetFilters();

  const { books, totalCount, loading, error } = useSearchBooks({
    filters,
    query,
    limit: BOOK_PAGE_LIMIT,
    offset: (page - 1) * BOOK_PAGE_LIMIT,
    sort,
  });

  // A fast response swaps the books right away, without flashing a loading
  // state first
  const slowLoading = useDataIsDelayed(loading, SLOW_LOADING_MS);

  // When a search has no results, we look for books with a similar title or
  // author, for example when the search has a typo
  const {
    books: suggestions,
    totalCount: suggestionCount,
    loading: suggestionsLoading,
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
    return <Navigate to={{ search: firstPageSearch }} replace />;
  }

  if (isInvalidPage) {
    return redirectToFirstPage();
  }

  // Later loads keep showing the previous books until the new ones arrive,
  // unless it takes a while. Suggestions only load after a search without
  // results, so there are no previous books to keep showing while they load
  if ((loading && !books?.length) || slowLoading || suggestionsLoading) {
    return (
      <BooksLayout>
        <SortSelect />
        <BookListSkeleton />
      </BooksLayout>
    );
  }

  if (error) {
    return (
      <BooksLayout>
        <p
          role="alert"
          className="grid place-items-center min-h-[50svh] px-10 text-center"
        >
          Sorry, there was an error loading the books. Please try again later.
        </p>
      </BooksLayout>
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
        <BooksLayout resultCount={0}>
          <section
            aria-labelledby="suggestions-heading"
            className="flex flex-col gap-2 pt-6"
          >
            <header className="px-10 text-center">
              {/* Hidden heading for screen readers */}
              <h2 id="suggestions-heading" className="sr-only">
                Suggested books
              </h2>
              <p role="status" className="text-foreground font-medium my-8">
                No books found for this search. However, we found some books
                with similar titles or authors.
              </p>
              <SortSelect className="pt-6" />
            </header>
            <BookList
              books={suggestions}
              searchListParams={suggestionParams.toString()}
            />
            <ItemPagination
              totalPages={Math.ceil(suggestionCount / BOOK_PAGE_LIMIT)}
            />
          </section>
        </BooksLayout>
      );
    }

    // Nothing matches and nothing is similar. We don't show other books
    // instead, since they are not what the user searched for
    const hasFilters = activeFiltersCount > 0;
    let hint = "Try removing some filters.";
    if (query) {
      hint = hasFilters
        ? "Check the spelling, or try removing some filters."
        : "Check the spelling, or try fewer or different words.";
    }

    return (
      <BooksLayout resultCount={0}>
        <section
          aria-label="No results"
          className="flex flex-col items-center justify-center gap-4 min-h-[50svh] px-10 text-center"
        >
          <p role="status" className="flex flex-col gap-2">
            <strong className="text-lg wrap-anywhere">
              {query ? `No books found for "${query}"` : "No books found"}
            </strong>
            {hint}
          </p>
          {hasFilters && (
            <Button type="button" variant="outline" onClick={resetFilters}>
              Reset filters
            </Button>
          )}
        </section>
      </BooksLayout>
    );
  }

  return (
    <BooksLayout resultCount={totalCount}>
      <SortSelect />
      <BookList books={books} />
      <ItemPagination totalPages={Math.ceil(totalCount / BOOK_PAGE_LIMIT)} />
    </BooksLayout>
  );
}
