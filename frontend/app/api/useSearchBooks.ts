import { gql, type TypedDocumentNode } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { toBook } from "~/api/toBook";
import type { BookFilters } from "~/api/types";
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
      }
    }
  }
`;

export const useSearchBooks = (
  title: string,
  filters: BookFilters,
  limit: number,
  offset: number,
) => {
  const { data, loading, error } = useQuery(SEARCH_BOOKS, {
    variables: {
      title,
      genres: filters.genres,
      language: filters.language,
      bookFormat: filters.bookFormat,
      minPages: filters.pages?.min,
      maxPages: filters.pages?.max,
      limit,
      offset,
    },
  });
  return {
    books: data?.searchBooks.books.map(toBook) ?? [],
    totalCount: data?.searchBooks.totalCount ?? 0,
    loading,
    error,
  };
};
