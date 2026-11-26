import { type TypedDocumentNode, gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";

import type { BookFilters } from "~/api/types";
import type {
  BookFacetsQuery,
  BookFacetsQueryVariables,
} from "~/api/types/graphql.generated";

const BOOK_FACETS: TypedDocumentNode<
  BookFacetsQuery,
  BookFacetsQueryVariables
> = gql`
  query BookFacets(
    $query: String
    $genres: [String!]
    $language: String
    $bookFormat: String
    $minPages: Int
    $maxPages: Int
    $minRatings: Int
  ) {
    bookFacets(
      query: $query
      genres: $genres
      language: $language
      bookFormat: $bookFormat
      minPages: $minPages
      maxPages: $maxPages
      minRatings: $minRatings
    ) {
      genres {
        value
        count
      }
      languages {
        value
        count
      }
      bookFormats {
        value
        count
      }
    }
  }
`;

/**
 * The genres, languages and book formats that give results for the current
 * search, with the number of books for each, most books first.
 *
 * Each list is counted as if its own filter wasn't set, so the user can still
 * switch to another language after choosing one. Page and sort are not sent,
 * so browsing the results doesn't fetch the options again.
 */
function useBookFacets({
  query,
  filters,
}: {
  query: string;
  filters: BookFilters;
}) {
  const { data, previousData, loading, error } = useQuery(BOOK_FACETS, {
    variables: {
      query,
      genres: filters.genres,
      language: filters.language,
      bookFormat: filters.bookFormat,
      minPages: filters.pages?.min,
      maxPages: filters.pages?.max,
      minRatings: filters.minRatings,
    },
  });

  // While new options load, keep the previous ones, so the filters don't
  // flash or jump on every change
  const facets = (data ?? previousData)?.bookFacets;

  return {
    genres: facets?.genres ?? [],
    languages: facets?.languages ?? [],
    bookFormats: facets?.bookFormats ?? [],
    // False until the first options arrive, so nothing is hidden before then
    loaded: facets !== undefined,
    loading,
    error,
  };
}

export { BOOK_FACETS, useBookFacets };
