import { db } from "~/db";
import type { QueryResolvers } from "~/schema/types.generated";

export const searchBooks: NonNullable<QueryResolvers["searchBooks"]> = async (
  _parent,
  args,
  _ctx,
) => {
  return db.query.books.findMany({
    where: {
      title: {
        ilike: args.title ? `%${args.title ?? ""}%` : undefined,
      },
      series: {
        ilike: args.series ? `%${args.series ?? ""}%` : undefined,
      },
      author: {
        ilike: args.author ? `%${args.author ?? ""}%` : undefined,
      },
      language: {
        ilike: args.language ? `%${args.language ?? ""}%` : undefined,
      },
      bookFormat: {
        ilike: args.bookFormat ? `%${args.bookFormat ?? ""}%` : undefined,
      },
      publisher: {
        ilike: args.publisher ? `%${args.publisher ?? ""}%` : undefined,
      },
    },
    limit: args.limit,
    offset: args.offset,
  });
};
