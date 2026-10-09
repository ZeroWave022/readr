import { gql, type TypedDocumentNode } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { toBook, type BackendBook } from "~/api/toBook";

export const SEARCH_LIMIT = 12;

interface SearchBooksResponse {
  searchBooks: {
    totalCount: number;
    books: BackendBook[];
  };
}

interface SearchBooksVariables {
  title: string;
  limit: number;
  offset: number;
}

const SEARCH_BOOKS: TypedDocumentNode<
  SearchBooksResponse,
  SearchBooksVariables
> = gql`
  query SearchBooks($title: String, $limit: Int, $offset: Int) {
    searchBooks(title: $title, limit: $limit, offset: $offset) {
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
  limit: number,
  offset: number,
) => {
  const { data, loading, error } = useQuery(SEARCH_BOOKS, {
    variables: { title, limit, offset },
  });
  return {
    books: data?.searchBooks.books.map(toBook) ?? [],
    totalCount: data?.searchBooks.totalCount ?? 0,
    loading,
    error,
  };
};
