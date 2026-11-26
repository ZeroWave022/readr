import { type TypedDocumentNode, gql } from "@apollo/client";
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
  }
`;

// All genres and languages, most books first. Used by the home page. The
// filters on the books page use useBookFacets, which follows the search
function useBookFilters() {
  const { data, loading, error } = useQuery(BOOK_FILTERS);
  return {
    genres: data?.genres ?? [],
    languages: data?.languages ?? [],
    loading,
    error,
  };
}

export { BOOK_FILTERS, useBookFilters };
