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
        ilike: `%${args.title ?? ""}%`,
      },
      series: {
        ilike: `%${args.series ?? ""}%`,
      },
      author: {
        ilike: `%${args.author ?? ""}%`,
      },
      language: {
        ilike: `%${args.language ?? ""}%`,
      },
      bookFormat: {
        ilike: `%${args.bookFormat ?? ""}%`,
      },
      publisher: {
        ilike: `%${args.publisher ?? ""}%`,
      },
    },
    limit: args.limit,
    offset: args.offset,
  });
};
