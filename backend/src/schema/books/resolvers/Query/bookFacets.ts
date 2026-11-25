import { assertBookFilterArgs } from "~/schema/books/bookFilter";

import type { QueryResolvers } from "./../../../types.generated";

// The lists are counted by the BookFacets field resolvers, so only the lists
// the query asks for are counted
export const bookFacets: NonNullable<QueryResolvers["bookFacets"]> = (
  _parent,
  args,
) => {
  assertBookFilterArgs(args);
  return args;
};
