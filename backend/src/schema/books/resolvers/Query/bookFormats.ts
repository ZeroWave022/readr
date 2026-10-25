import { asc, count, desc, isNotNull } from "drizzle-orm";
import type { QueryResolvers } from "~/schema/types.generated";
import { db } from "~/db";
import { books } from "~/db/schema";

export const bookFormats: NonNullable<QueryResolvers["bookFormats"]> = async (
  _parent,
  _args,
  _ctx,
) => {
  // Order by each format's book count, and then alphabetically
  const rows = await db
    .select({ bookFormat: books.bookFormat })
    .from(books)
    .where(isNotNull(books.bookFormat))
    .groupBy(books.bookFormat)
    .orderBy(desc(count()), asc(books.bookFormat));

  return rows.flatMap((row) => (row.bookFormat ? [row.bookFormat] : []));
};
