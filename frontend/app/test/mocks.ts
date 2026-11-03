import type { MockLink } from "@apollo/client/testing";
import type {
  BookQuery,
  SearchBooksQueryVariables,
} from "~/api/types/graphql.generated";
import { BOOK } from "~/hooks/useBook";
import { SEARCH_BOOKS } from "~/hooks/useSearchBooks";
import { BOOK_PAGE_LIMIT } from "~/lib/constants";
import { apiSearchBooks } from "~/test/fixtures/books";

// The variables the pages send for "/" (no search, filters, sort or page).
const defaultSearchVariables: SearchBooksQueryVariables = {
  title: "",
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

export { bookMock, defaultSearchVariables, searchBooksMock };
