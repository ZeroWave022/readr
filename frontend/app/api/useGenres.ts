import { gql, type TypedDocumentNode } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import type {
  GenresQuery,
  GenresQueryVariables,
} from "~/api/types/graphql.generated";

const GENRES: TypedDocumentNode<GenresQuery, GenresQueryVariables> = gql`
  query Genres {
    genres
  }
`;

export const useGenres = () => {
  const { data, loading, error } = useQuery(GENRES);
  return { genres: data?.genres ?? [], loading, error };
};
