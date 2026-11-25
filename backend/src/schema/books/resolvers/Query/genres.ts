import { allGenres } from "~/schema/books/facets";
import type { QueryResolvers } from "~/schema/types.generated";

// The same cached counts as bookFacets uses when nothing is filtered
export const genres: NonNullable<QueryResolvers["genres"]> = async () =>
  (await allGenres()).map((option) => option.value);
