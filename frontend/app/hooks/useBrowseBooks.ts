import { authClient } from "~/api/auth";
import { useBookSearchParams } from "~/hooks/useBookSearchParams";
import { useFavoriteBooks } from "~/hooks/useFavoriteBooks";
import { useSearchBooks } from "~/hooks/useSearchBooks";
import { BOOK_PAGE_LIMIT, FAVORITE_BOOKS_PAGE_LIMIT } from "~/lib/constants";

/**
 * One page of the list the user came from to the book details page: the
 * search results, the suggestions or the favorites. Used to browse to the
 * previous and next book.
 */
function useBrowseBooks({
  origin,
  page,
  enabled = true,
}: {
  origin: string | null;
  page: number;
  enabled?: boolean;
}) {
  const { query, filters, sort } = useBookSearchParams();
  const { data: session } = authClient.useSession();
  const isFavorites = origin === "favorites";
  const isSuggestions = origin === "suggestions";

  // Suggestions are a fuzzy search, and only exist for a search query.
  // See useSuggestedBooks
  const search = useSearchBooks({
    filters,
    query,
    fuzzy: isSuggestions || undefined,
    limit: BOOK_PAGE_LIMIT,
    offset: (page - 1) * BOOK_PAGE_LIMIT,
    sort,
    enabled: enabled && !isFavorites && (!isSuggestions || query !== ""),
  });

  const favorites = useFavoriteBooks({
    page,
    // Only logged in users have favorites
    enabled: enabled && isFavorites && !!session,
  });

  if (isFavorites) {
    return {
      books: favorites.books,
      totalPages: Math.ceil(favorites.totalCount / FAVORITE_BOOKS_PAGE_LIMIT),
    };
  }

  return {
    // While loading, useSearchBooks returns the results for the previous
    // variables, which could be another page and link to the wrong book
    books: search.loading ? undefined : search.books,
    totalPages: Math.ceil(search.totalCount / BOOK_PAGE_LIMIT),
  };
}

export { useBrowseBooks };
