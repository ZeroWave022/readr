import { useMemo } from "react";
import { useSearchParams } from "react-router";
import type { BookFilters } from "~/api/types";

function parsePageCount(value: string | null) {
  const count = Number(value);
  return value && Number.isInteger(count) && count >= 0 ? count : undefined;
}

function useBookSearchParams() {
  const [searchParams] = useSearchParams();

  const query = searchParams.get("q") ?? "";
  const page = parseInt(searchParams.get("page") ?? "1", 10);

  // Only update filters when searchParams change to avoid unnecessary re-renders
  const filters = useMemo((): BookFilters => {
    const genres = searchParams.getAll("genre");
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

  return { query, page, filters };
}

export { useBookSearchParams };
