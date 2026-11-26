import type { MockLink } from "@apollo/client/testing";

import type { FilterOption } from "~/api/types";
import type {
  BookFacetsQueryVariables,
  BookQuery,
  SearchBooksQueryVariables,
} from "~/api/types/graphql.generated";
import { BOOK } from "~/hooks/useBook";
import { BOOK_FACETS } from "~/hooks/useBookFacets";
import { BOOK_FILTERS } from "~/hooks/useBookFilters";
import { SEARCH_BOOKS } from "~/hooks/useSearchBooks";
import { BOOK_PAGE_LIMIT } from "~/lib/constants";
import { apiSearchBooks } from "~/test/fixtures/books";

// The variables the pages send for "/" (no search, filters, sort or page).
const defaultSearchVariables: SearchBooksQueryVariables = {
  query: "",
  limit: BOOK_PAGE_LIMIT,
  offset: 0,
};

// A searchBooks response. Only matches a request with exactly these variables.
function searchBooksMock(
  variables: SearchBooksQueryVariables = defaultSearchVariables,
  books = apiSearchBooks,
  totalCount = books.length,
): MockLink.MockedResponse {
  return {
    request: { query: SEARCH_BOOKS, variables },
    result: {
      data: {
        searchBooks: { __typename: "BookSearchResult", totalCount, books },
      },
    },
  };
}

// A book response for the book details page.
function bookMock(
  id: number,
  book: BookQuery["book"],
): MockLink.MockedResponse {
  return {
    request: { query: BOOK, variables: { id } },
    result: { data: { book } },
  };
}

// All genres and languages, used by the home page.
function bookFiltersMock(
  genres = ["Fantasy", "Fiction", "Romance"],
  languages = ["English", "Norwegian"],
): MockLink.MockedResponse {
  return {
    request: { query: BOOK_FILTERS },
    result: { data: { genres, languages } },
  };
}

// The filter options on the books page, with 10, 9, 8... books each.
// Answers every bookFacets request unless `variables` is given, since most
// tests are not about which options are shown.
function bookFacetsMock({
  genres = ["Fantasy", "Fiction", "Romance"],
  languages = ["English", "Norwegian"],
  bookFormats = ["Paperback"],
  variables,
}: {
  genres?: string[] | FilterOption[];
  languages?: string[] | FilterOption[];
  bookFormats?: string[] | FilterOption[];
  variables?: BookFacetsQueryVariables;
} = {}): MockLink.MockedResponse {
  const toOptions = (options: string[] | FilterOption[]) =>
    options.map((option, index) => ({
      __typename: "FacetValue" as const,
      ...(typeof option === "string"
        ? { value: option, count: 10 - index }
        : option),
    }));

  return {
    request: { query: BOOK_FACETS, variables: variables ?? (() => true) },
    maxUsageCount: variables ? 1 : Number.POSITIVE_INFINITY,
    result: {
      data: {
        bookFacets: {
          __typename: "BookFacets",
          genres: toOptions(genres),
          languages: toOptions(languages),
          bookFormats: toOptions(bookFormats),
        },
      },
    },
  };
}

export {
  bookFacetsMock,
  bookFiltersMock,
  bookMock,
  defaultSearchVariables,
  searchBooksMock,
};
