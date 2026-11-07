import type { BookFilters } from "~/api/types";
import type { BookSortKey } from "~/api/bookSort";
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
 * The sort only applies to similar titles, top-rated books are always sorted by rating.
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
  const offset = (page - 1) * BOOK_PAGE_LIMIT;

  const similar = useSearchBooks({
    filters,
    title: query,
    fuzzy: true,
    limit: BOOK_PAGE_LIMIT,
    offset,
    sort,
    enabled: enabled && query !== "",
  });

  const hasSimilar = similar.totalCount > 0;
  const keptFilters = query ? filters : {};

  const topRated = useSearchBooks({
    filters: {
      ...keptFilters,
      minRatings: Math.max(keptFilters.minRatings ?? 0, MIN_SUGGESTION_RATINGS),
    },
    title: "",
    limit: BOOK_PAGE_LIMIT,
    offset,
    sort: "rating_desc",
    enabled: enabled && !similar.loading && !hasSimilar,
  });

  return hasSimilar
    ? {
        books: similar.books,
        totalCount: similar.totalCount,
        similarTitles: true,
      }
    : {
        books: topRated.books,
        totalCount: topRated.totalCount,
        similarTitles: false,
      };
}

export { useSuggestedBooks };
