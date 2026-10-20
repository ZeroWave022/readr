import { asc, count, desc, isNotNull } from "drizzle-orm";
import type { QueryResolvers } from "~/schema/types.generated";
import { db } from "~/db";
import { books } from "~/db/schema";

export const languages: NonNullable<QueryResolvers["languages"]> = async (
  _parent,
  _args,
  _ctx,
) => {
  // Order by each language's book count, and then alphabetically
  const rows = await db
    .select({ language: books.language })
    .from(books)
    .where(isNotNull(books.language))
    .groupBy(books.language)
    .orderBy(desc(count()), asc(books.language));

  return rows.flatMap((row) => (row.language ? [row.language] : []));
};
