import { gql, type TypedDocumentNode } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import type {
  BookFiltersQuery,
  BookFiltersQueryVariables,
} from "~/api/types/graphql.generated";

const BOOK_FILTERS: TypedDocumentNode<
  BookFiltersQuery,
  BookFiltersQueryVariables
> = gql`
  query BookFilters {
    genres
    languages
    bookFormats
  }
`;

function useBookFilters() {
  const { data, loading, error } = useQuery(BOOK_FILTERS);
  return {
    genres: data?.genres ?? [],
    languages: data?.languages ?? [],
    bookFormats: data?.bookFormats ?? [],
    loading,
    error,
  };
}

export { BOOK_FILTERS, useBookFilters };
