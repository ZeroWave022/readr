import { gql, type TypedDocumentNode } from "@apollo/client";
import { skipToken, useQuery } from "@apollo/client/react";
import type {
  BookQuery,
  BookQueryVariables,
} from "~/api/types/graphql.generated";
import { yearFromPublishDate } from "~/api/yearFromPublishDate";

const BOOK: TypedDocumentNode<BookQuery, BookQueryVariables> = gql`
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

const useBook = (id: string) => {
  const numericId = Number(id);
  const { data, loading, error } = useQuery(
    BOOK,
    Number.isInteger(numericId)
      ? {
          variables: { id: numericId },
        }
      : skipToken,
  );

  const book = data?.book ?? null;

  const { id: bookId, author, publishDate, ...rest } = book ?? {};

  return {
    book: book
      ? {
          id: String(bookId),
          authors: author?.split(", ") ?? [],
          publishedYear: yearFromPublishDate(publishDate),
          ...rest,
        }
      : null,
    loading,
    error,
  };
};

export { useBook };
