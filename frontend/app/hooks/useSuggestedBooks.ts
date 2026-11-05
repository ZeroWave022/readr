import type { BookFilters } from "~/api/types";
import { useSearchBooks } from "~/hooks/useSearchBooks";
import { BOOK_PAGE_LIMIT } from "~/lib/constants";

const MIN_SUGGESTION_RATINGS = 10_000;

function useSuggestedBooks({
  query,
  filters,
  enabled,
}: {
  query: string;
  filters: BookFilters;
  enabled: boolean;
}) {
  const keptFilters = query ? filters : {};

  return useSearchBooks({
    filters: {
      ...keptFilters,
      minRatings: Math.max(keptFilters.minRatings ?? 0, MIN_SUGGESTION_RATINGS),
    },
    title: "",
    limit: BOOK_PAGE_LIMIT,
    offset: 0,
    sort: "rating_desc",
    enabled,
  });
}

export { useSuggestedBooks };
