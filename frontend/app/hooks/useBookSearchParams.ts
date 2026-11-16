import { useMemo } from "react";
import { useSearchParams } from "react-router";
import type { BookFilters } from "~/api/types";
import { parseBookSort } from "~/api/bookSort";
import { usePageParam } from "~/hooks/usePageParam";
import { MAX_GENRES, MAX_QUERY_LENGTH } from "~/lib/constants";

function parseCount(value: string | null) {
  const count = Number(value);
  return value && Number.isInteger(count) && count >= 0 ? count : undefined;
}

const FILTER_KEYS = [
  "genres",
  "language",
  "bookFormat",
  "minPages",
  "maxPages",
  "minRatings",
] as const;

function useBookSearchParams() {
  const [searchParams] = useSearchParams();

  // Remove any characters above the limit if the user somehow manages to add them
  const query = (searchParams.get("q") ?? "").slice(0, MAX_QUERY_LENGTH);
  const { page } = usePageParam();
  const sort = parseBookSort(searchParams.get("sort"));

  // Only update filters when searchParams change to avoid unnecessary re-renders
  const filters = useMemo((): BookFilters => {
    const genres = searchParams.getAll("genres").slice(0, MAX_GENRES);
    const minPages = parseCount(searchParams.get("minPages"));
    const maxPages = parseCount(searchParams.get("maxPages"));
    return {
      genres: genres.length > 0 ? genres : undefined,
      language: searchParams.get("language") ?? undefined,
      bookFormat: searchParams.get("bookFormat") ?? undefined,
      pages:
        minPages === undefined && maxPages === undefined
          ? undefined
          : { min: minPages, max: maxPages },
      minRatings: parseCount(searchParams.get("minRatings")),
    };
  }, [searchParams]);

  // Every place that shows or depends on active filters uses this, so they agree
  const activeFiltersCount = Object.values(filters).filter(
    (value) => value !== undefined,
  ).length;

  return { query, page, filters, sort, activeFiltersCount };
}

export { FILTER_KEYS, useBookSearchParams };
