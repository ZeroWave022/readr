import { BookPagination } from "~/components/BookPagination/BookPagination";
import { useSearchBooks, type SearchBook } from "~/hooks/useSearchBooks";
import { SearchBar } from "~/components/books/SearchBar/SearchBar";
import { BookCard } from "~/components/BookCard/BookCard";
import { SortSelect } from "~/components/books/SortSelect/SortSelect";
import { useBookSearchParams } from "~/hooks/useBookSearchParams";
import { useSuggestedBooks } from "~/hooks/useSuggestedBooks";
import { useSearchParams } from "react-router";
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
    <ul className="grid grid-cols-4 justify-center gap-4 mx-auto px-10 pb-10 pt-4 max-w-300 max-[1200px]:grid-cols-3 max-[1000px]:grid-cols-2 max-[600px]:grid-cols-1">
      {books.map((book) => (
        <li key={book.id}>
          <BookCard book={book} searchListParams={searchListParams} />
        </li>
      ))}
    </ul>
  );
}

export default function BooksPage() {
  const [searchParams] = useSearchParams();
  const { query, page, filters, sort } = useBookSearchParams();

  const { books, totalCount, loading, error } = useSearchBooks({
    filters,
    title: query,
    limit: BOOK_PAGE_LIMIT,
    offset: (page - 1) * BOOK_PAGE_LIMIT,
    sort,
  });

  const hasFilters = Object.values(filters).some(
    (value) => value !== undefined,
  );

  const { books: suggestions, similarTitles } = useSuggestedBooks({
    query,
    filters,
    enabled: !loading && !error && totalCount === 0,
  });

  // If we get no results, we set this so the book details page uses the suggestions
  // and the previous/next buttons work as expected.
  const suggestionParams = new URLSearchParams(searchParams);
  suggestionParams.set("origin", "suggestions");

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
    if (suggestions && suggestions.length > 0) {
      return (
        <main>
          <SearchBar resultCount={0} />
          <section
            aria-labelledby="suggestions-heading"
            className="flex flex-col gap-2 pt-10"
          >
            <p role="status" className="px-10 text-center text-destructive">
              No books found for this search
            </p>
            <p className="px-10 text-center text-muted-foreground">
              In the meantime, here are some books you might like
            </p>
            <h2
              id="suggestions-heading"
              className="px-10 text-center text-xl font-bold"
            >
              {similarTitles
                ? "Books with similar titles"
                : query && hasFilters
                  ? "Top-rated books matching your filters"
                  : "Top-rated books"}
            </h2>
            <BookList
              books={suggestions}
              searchListParams={suggestionParams.toString()}
            />
          </section>
        </main>
      );
    }

    return (
      <main>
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
      <SearchBar resultCount={totalCount} />

      <SortSelect />
      <BookList books={books} />
      <BookPagination totalPages={Math.ceil(totalCount / BOOK_PAGE_LIMIT)} />
    </main>
  );
}
