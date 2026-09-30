import { useSearchParams } from "react-router";

function useBookSearchParams() {
  const [searchParams] = useSearchParams();

  const rawQuery = searchParams.get("q") ?? "";
  const page = parseInt(searchParams.get("page") ?? "1", 10);
  const filters = {
    author: searchParams.get("author") ?? undefined,
    subject: searchParams.get("subject") ?? undefined,
    place: searchParams.get("place") ?? undefined,
    person: searchParams.get("person") ?? undefined,
    language: searchParams.get("language") ?? undefined,
    publisher: searchParams.get("publisher") ?? undefined,
  };

  const hasFilters =
    Object.values(filters).filter((value) => value !== undefined).length > 0;

  const query = rawQuery || hasFilters ? rawQuery : "subject:fantasy";

  return { rawQuery, query, page, filters };
}

export { useBookSearchParams };
