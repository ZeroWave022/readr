import type { QueryResolvers } from "~/schema/types.generated";
import { allBookFormats } from "~/schema/books/facets";

// The same cached counts as bookFacets uses when nothing is filtered
export const bookFormats: NonNullable<
  QueryResolvers["bookFormats"]
> = async () => (await allBookFormats()).map((option) => option.value);
