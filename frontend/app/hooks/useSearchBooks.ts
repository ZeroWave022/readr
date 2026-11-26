import { type TypedDocumentNode, gql } from "@apollo/client";
import { skipToken, useQuery } from "@apollo/client/react";

import { BOOK_SORTS, type BookSortKey } from "~/api/bookSort";
import type { BookFilters } from "~/api/types";
import type {
  SearchBooksQuery,
  SearchBooksQueryVariables,
} from "~/api/types/graphql.generated";

const SEARCH_BOOKS: TypedDocumentNode<
  SearchBooksQuery,
  SearchBooksQueryVariables
> = gql`
  query SearchBooks(
    $query: String
    $fuzzy: Boolean! = false
    $genres: [String!]
    $language: String
    $bookFormat: String
    $minPages: Int
    $maxPages: Int
    $minRatings: Int
    $sortBy: BookSortField! = RELEVANCE
    $sortDirection: SortDirection! = ASC
    $limit: Int!
    $offset: Int!
  ) {
    searchBooks(
      query: $query
      fuzzy: $fuzzy
      genres: $genres
      language: $language
      bookFormat: $bookFormat
      minPages: $minPages
      maxPages: $maxPages
      minRatings: $minRatings
      sortBy: $sortBy
      sortDirection: $sortDirection
      limit: $limit
      offset: $offset
    ) {
      totalCount
      books {
        id
        title
        author
        publishYear
        coverImgUrl
        rating
        numRatings
      }
    }
  }
`;

function useSearchBooks({
  filters,
  query,
  fuzzy,
  limit,
  offset,
  sort,
  enabled = true,
}: {
  filters: BookFilters;
  query: string;
  fuzzy?: boolean;
  limit: number;
  offset: number;
  sort?: BookSortKey;
  enabled?: boolean;
}) {
  const { data, previousData, loading, error } = useQuery(
    SEARCH_BOOKS,
    enabled
      ? {
          variables: {
            query,
            fuzzy,
            genres: filters.genres,
            language: filters.language,
            bookFormat: filters.bookFormat,
            minPages: filters.pages?.min,
            maxPages: filters.pages?.max,
            minRatings: filters.minRatings,
            sortBy: sort && BOOK_SORTS[sort].sortBy,
            sortDirection: sort && BOOK_SORTS[sort].sortDirection,
            limit,
            offset,
          },
        }
      : skipToken,
  );

  // While new results load, keep the previous ones, so the page doesn't
  // flash a loading state on every change. A skipped query has no results
  const result = data ?? (enabled ? previousData : undefined);

  const books = result?.searchBooks.books.map((book) => {
    // Extract only the fields we modify, keep the rest in ...rest
    const { id, author, ...rest } = book;

    return {
      id: String(id),
      authors: author.split(", "),
      ...rest,
    };
  });

  return {
    books,
    totalCount: result?.searchBooks.totalCount ?? 0,
    loading,
    error,
  };
}

type SearchBook = NonNullable<
  ReturnType<typeof useSearchBooks>["books"]
>[number];

export { useSearchBooks, SEARCH_BOOKS, type SearchBook };
