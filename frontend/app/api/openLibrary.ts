import type {
  OpenLibraryDoc,
  OpenLibrarySearchResponse,
  BookSearchParams,
  Book,
  BookFilters,
  OpenLibraryWork,
} from "~/api/types";

const BASE_URL = "https://openlibrary.org";
const SEARCH_LIMIT = 12;

// Only ask for the fields we use. Typed against OpenLibraryDoc so a misspelled
// field name is caught by TypeScript.
const SEARCH_FIELDS: (keyof OpenLibraryDoc)[] = [
  "key",
  "title",
  "author_name",
  "first_publish_year",
  "cover_i",
];

async function searchBooks(
  params: BookSearchParams,
): Promise<OpenLibrarySearchResponse> {
  // Create a string representation of the current filters
  let filterString = "";

  if (params.filters) {
    for (const key in params.filters) {
      if (key.length === 0) continue;
      const filterParam = params.filters[key as keyof BookFilters];
      if (!filterParam) continue;
      filterString += `${key}:${filterParam} `;
    }
  }

  const fullQuery = `${params.query} ${filterString}`.trim();

  const url = new URL("/search.json", BASE_URL);
  url.searchParams.set("q", fullQuery);
  url.searchParams.set(
    "limit",
    params.limit ? String(params.limit) : String(SEARCH_LIMIT),
  );
  url.searchParams.set("fields", SEARCH_FIELDS.join(","));
  url.searchParams.set("lang", params.lang ?? "en");
  url.searchParams.set("page", params.page ? String(params.page) : "1");

  if (params.sort) {
    url.searchParams.set("sort", params.sort);
  }

  const response = await fetch(url);

  // fetch only throws on network failure, not on HTTP errors like 404 or 429.
  if (!response.ok) {
    throw new Error(
      `Open Library search failed with status ${response.status}`,
    );
  }

  const data = (await response.json()) as OpenLibrarySearchResponse;
  return data;
}

function toBook(doc: OpenLibraryDoc): Book {
  return {
    id: doc.key.replace("/works/", ""),
    title: doc.title,
    author: doc.author_name ?? ["Unknown author"],
    publishedYear: doc.first_publish_year,
    // default=false makes a missing cover return 404 instead of a blank 1x1 image
    coverImage: doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg?default=false`
      : undefined,
  };
}

async function fetchWork(key: string): Promise<OpenLibraryWork> {
  const response = await fetch(`${BASE_URL}/works/${key}.json`);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch work ${key} with status ${response.status}`,
    );
  }
  return response.json() as Promise<OpenLibraryWork>;
}

function toDescription(work: OpenLibraryWork): string | undefined {
  if (!work.description) return undefined;
  return typeof work.description === "string"
    ? work.description
    : work.description.value;
}

export { searchBooks, toBook, fetchWork, toDescription, SEARCH_LIMIT };
