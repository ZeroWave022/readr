import type { BookFilters } from "~/api/types";
import { useSearchBooks } from "~/hooks/useSearchBooks";
import { BOOK_PAGE_LIMIT } from "~/lib/constants";

const MIN_SUGGESTION_RATINGS = 10_000;

/**
 * Suggested books when a search has no results.
 *
 * The suggested books are books with a similar title to the search query.
 * If none are found, we use top-rated books instead.
 * For top-rated books, we remove the filters if there is no search query,
 * since that means the filters are the reason there are no results.
 */
function useSuggestedBooks({
  query,
  filters,
  enabled,
}: {
  query: string;
  filters: BookFilters;
  enabled: boolean;
}) {
  const similar = useSearchBooks({
    filters,
    title: query,
    fuzzy: true,
    limit: BOOK_PAGE_LIMIT,
    offset: 0,
    enabled: enabled && query !== "",
  });

  const hasSimilar = similar.books && similar.books.length > 0;
  const keptFilters = query ? filters : {};

  const topRated = useSearchBooks({
    filters: {
      ...keptFilters,
      minRatings: Math.max(keptFilters.minRatings ?? 0, MIN_SUGGESTION_RATINGS),
    },
    title: "",
    limit: BOOK_PAGE_LIMIT,
    offset: 0,
    sort: "rating_desc",
    enabled: enabled && !similar.loading && !hasSimilar,
  });

  return hasSimilar
    ? { books: similar.books, similarTitles: true }
    : { books: topRated.books, similarTitles: false };
}

export { useSuggestedBooks };
