import { gql, type TypedDocumentNode } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { toBook } from "~/api/toBook";
import type { BackendBook } from "~/api/toBook";

interface BookVariables {
  id: number;
}

interface BookResponse {
  book: (BackendBook & { description: string | null }) | null;
}

const BOOK: TypedDocumentNode<BookResponse, BookVariables> = gql`
  query Book($id: Int!) {
    book(id: $id) {
      id
      title
      author
      publishDate
      coverImgUrl
      description
    }
  }
`;

export const useBook = (id: string) => {
  const numericId = Number(id);
  const { data, loading, error } = useQuery(BOOK, {
    variables: { id: numericId },
    skip: !Number.isInteger(numericId),
  });
  return {
    book: data?.book ? toBook(data.book) : undefined,
    loading,
    error,
    description: data?.book?.description,
  };
};
