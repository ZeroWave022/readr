import type { BookFilters } from "~/api/types";
import type { BookSortKey } from "~/api/bookSort";
import { useSearchBooks } from "~/hooks/useSearchBooks";
import { BOOK_PAGE_LIMIT } from "~/lib/constants";

/**
 * Suggested books when a search has no results.
 *
 * The suggested books are books with a title or author similar to the search
 * query, for example when the query has a typo. They use the same filters and
 * sort as the search.
 *
 * We only suggest books that are related to what the user searched for. When
 * nothing is similar, or there is no search query, there are no suggestions.
 */
function useSuggestedBooks({
  query,
  filters,
  page,
  sort,
  enabled,
}: {
  query: string;
  filters: BookFilters;
  page: number;
  sort?: BookSortKey;
  enabled: boolean;
}) {
  // Without a search query, there is nothing to be similar to
  const searching = enabled && query !== "";

  const similar = useSearchBooks({
    filters,
    query,
    fuzzy: true,
    limit: BOOK_PAGE_LIMIT,
    offset: (page - 1) * BOOK_PAGE_LIMIT,
    sort,
    enabled: searching,
  });

  return {
    books: similar.books,
    totalCount: similar.totalCount,
    loading: searching && !similar.books && !similar.error,
  };
}

export { useSuggestedBooks };
