import type { MockLink } from "@apollo/client/testing";
import type {
  BookQuery,
  SearchBooksQueryVariables,
} from "~/api/types/graphql.generated";
import { BOOK } from "~/hooks/useBook";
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

// The genres, languages and formats used by the filters and the home page.
function bookFiltersMock(
  genres = ["Fantasy", "Fiction", "Romance"],
  languages = ["English", "Norwegian"],
): MockLink.MockedResponse {
  return {
    request: { query: BOOK_FILTERS },
    result: { data: { genres, languages, bookFormats: ["Paperback"] } },
  };
}

export { bookFiltersMock, bookMock, defaultSearchVariables, searchBooksMock };
