import { and, asc, ilike, type SQL } from "drizzle-orm";
import { db } from "~/db";
import { books } from "~/db/schema/books";
import type { QueryResolvers } from "~/schema/types.generated";

export const searchBooks: NonNullable<QueryResolvers["searchBooks"]> = async (
  _parent,
  args,
  _ctx,
) => {
  const conditions: SQL[] = [];

  if (args.title) conditions.push(ilike(books.title, `%${args.title}%`));
  if (args.series) conditions.push(ilike(books.series, `%${args.series}%`));
  if (args.author) conditions.push(ilike(books.author, `%${args.author}%`));
  if (args.language)
    conditions.push(ilike(books.language, `%${args.language}%`));
  if (args.bookFormat)
    conditions.push(ilike(books.bookFormat, `%${args.bookFormat}%`));
  if (args.publisher)
    conditions.push(ilike(books.publisher, `%${args.publisher}%`));

  // Here we build the filter once with Drizzle's SQL builder, so the same filter
  // can be used both for fetching one page and for counting all matches.
  const filter = and(...conditions);

  const [foundBooks, totalCount] = await Promise.all([
    db
      .select()
      .from(books)
      .where(filter)
      .orderBy(asc(books.id))
      .limit(args.limit)
      .offset(args.offset),
    db.$count(books, filter),
  ]);

  return {
    books: foundBooks,
    totalCount,
  };
};
