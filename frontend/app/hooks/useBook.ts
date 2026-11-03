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
      isbn
      title
      author
      language
      publishDate
      coverImgUrl
      description
      rating
      numRatings
    }
  }
`;

function useBook({ id }: { id: string }) {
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

  if (!book) {
    return {
      book: null,
      loading,
      error,
    };
  }

  const { id: bookId, author, publishDate, ...rest } = book;

  return {
    book: {
      id: String(bookId),
      authors: author.split(", "),
      publishedYear: yearFromPublishDate(publishDate),
      ...rest,
    },
    loading,
    error,
  };
}

type Book = NonNullable<ReturnType<typeof useBook>["book"]>;

export { useBook, BOOK, type Book };
