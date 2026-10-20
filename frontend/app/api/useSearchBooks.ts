import { gql, type TypedDocumentNode } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { toBook } from "~/api/toBook";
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
    $limit: Int
    $offset: Int
  ) {
    searchBooks(
      title: $title
      genres: $genres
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
  genres: string[],
  limit: number,
  offset: number,
) => {
  const { data, loading, error } = useQuery(SEARCH_BOOKS, {
    variables: { title, genres, limit, offset },
  });
  return {
    books: data?.searchBooks.books.map(toBook) ?? [],
    totalCount: data?.searchBooks.totalCount ?? 0,
    loading,
    error,
  };
};
