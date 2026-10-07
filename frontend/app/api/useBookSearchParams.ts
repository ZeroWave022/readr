import { useMemo } from "react";
import { useSearchParams } from "react-router";

function useBookSearchParams() {
  const [searchParams] = useSearchParams();

  const rawQuery = searchParams.get("q") ?? "";
  const page = parseInt(searchParams.get("page") ?? "1", 10);

  const author = searchParams.get("author") ?? undefined;
  const subject = searchParams.get("subject") ?? undefined;
  const place = searchParams.get("place") ?? undefined;
  const person = searchParams.get("person") ?? undefined;
  const language = searchParams.get("language") ?? undefined;
  const publisher = searchParams.get("publisher") ?? undefined;

  // Only update the filters object when one of the individual filter values changes
  const filters = useMemo(
    () => ({ author, subject, place, person, language, publisher }),
    [author, subject, place, person, language, publisher],
  );

  const hasFilters =
    Object.values(filters).filter((value) => value !== undefined).length > 0;

  const query = rawQuery || hasFilters ? rawQuery : "subject:fantasy";

  return { rawQuery, query, page, filters };
}

export { useBookSearchParams };
