import { db } from "~/db";

import type { QueryResolvers } from "./../../../types.generated";

export const book: NonNullable<QueryResolvers["book"]> = async (
  _parent,
  args,
) => {
  const foundBook = await db.query.books.findFirst({ where: { id: args.id } });

  return foundBook ?? null;
};
