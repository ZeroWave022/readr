import { useMemo } from "react";
import { useSearchParams } from "react-router";
import type { BookFilters } from "~/api/types";
import { parseBookSort } from "~/api/bookSort";

function parsePageCount(value: string | null) {
  const count = Number(value);
  return value && Number.isInteger(count) && count >= 0 ? count : undefined;
}

const FILTER_KEYS = [
  "genres",
  "language",
  "bookFormat",
  "minPages",
  "maxPages",
] as const;

function useBookSearchParams() {
  const [searchParams] = useSearchParams();

  const query = searchParams.get("q") ?? "";
  const page = parseInt(searchParams.get("page") ?? "1", 10);
  const sort = parseBookSort(searchParams.get("sort"));

  // Only update filters when searchParams change to avoid unnecessary re-renders
  const filters = useMemo((): BookFilters => {
    const genres = searchParams.getAll("genres");
    const minPages = parsePageCount(searchParams.get("minPages"));
    const maxPages = parsePageCount(searchParams.get("maxPages"));
    return {
      genres: genres.length > 0 ? genres : undefined,
      language: searchParams.get("language") ?? undefined,
      bookFormat: searchParams.get("bookFormat") ?? undefined,
      pages:
        minPages === undefined && maxPages === undefined
          ? undefined
          : { min: minPages, max: maxPages },
    };
  }, [searchParams]);

  return { query, page, filters, sort };
}

export { FILTER_KEYS, useBookSearchParams };
