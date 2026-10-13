import type { QueryResolvers } from "./../../../types.generated";
import { db } from "~/db";

export const book: NonNullable<QueryResolvers["book"]> = async (
  _parent,
  args,
  _ctx,
) => {
  const foundBook = await db.query.books.findFirst({ where: { id: args.id } });

  return foundBook ?? null;
};
