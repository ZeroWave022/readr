import { gql, type TypedDocumentNode } from "@apollo/client";
import { skipToken, useQuery } from "@apollo/client/react";
import { toBook } from "~/api/toBook";
import type { BookFilters } from "~/api/types";
import { BOOK_SORTS, type BookSortKey } from "~/api/bookSort";
import type {
  SearchBooksQuery,
  SearchBooksQueryVariables,
} from "~/api/types/graphql.generated";

export const SEARCH_LIMIT = 12;

const SEARCH_BOOKS: TypedDocumentNode<
  SearchBooksQuery,
  SearchBooksQueryVariables
> = gql`
  query SearchBooks(
    $title: String
    $genres: [String!]
    $language: String
    $bookFormat: String
    $minPages: Int
    $maxPages: Int
    $sortBy: BookSortField
    $sortDirection: SortDirection
    $limit: Int
    $offset: Int
  ) {
    searchBooks(
      title: $title
      genres: $genres
      language: $language
      bookFormat: $bookFormat
      minPages: $minPages
      maxPages: $maxPages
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
        publishDate
        coverImgUrl
        rating
      }
    }
  }
`;

export const useSearchBooks = (
  title: string,
  filters: BookFilters,
  limit: number,
  offset: number,
  sort?: BookSortKey,
  enabled = true,
) => {
  const { data, loading, error } = useQuery(
    SEARCH_BOOKS,
    enabled
      ? {
          variables: {
            title,
            genres: filters.genres,
            language: filters.language,
            bookFormat: filters.bookFormat,
            minPages: filters.pages?.min,
            maxPages: filters.pages?.max,
            sortBy: sort && BOOK_SORTS[sort].sortBy,
            sortDirection: sort && BOOK_SORTS[sort].sortDirection,
            limit,
            offset,
          },
        }
      : skipToken,
  );

  return {
    books: data?.searchBooks.books.map(toBook) ?? [],
    totalCount: data?.searchBooks.totalCount ?? 0,
    loading,
    error,
  };
};
