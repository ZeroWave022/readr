import { allLanguages } from "~/schema/books/facets";
import type { QueryResolvers } from "~/schema/types.generated";

// The same cached counts as bookFacets uses when nothing is filtered
export const languages: NonNullable<QueryResolvers["languages"]> = async () =>
  (await allLanguages()).map((option) => option.value);
