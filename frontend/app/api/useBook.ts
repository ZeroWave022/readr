import { gql, type TypedDocumentNode } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { toBook } from "~/api/toBook";
import type {
  BookQuery,
  BookQueryVariables,
} from "~/api/types/graphql.generated";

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
    isbn: data?.book?.isbn,
    language: data?.book?.language,
    description: data?.book?.description,
    rating: data?.book?.rating,
    numRatings: data?.book?.numRatings,
  };
};
