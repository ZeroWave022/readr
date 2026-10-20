import { asc, count, desc, eq } from "drizzle-orm";
import type { QueryResolvers } from "~/schema/types.generated";
import { db } from "~/db";
import { bookGenres, bookToGenres } from "~/db/schema";

export const genres: NonNullable<QueryResolvers["genres"]> = async (
  _parent,
  _args,
  _ctx,
) => {
  // Order by each genre's book count, and then alphabetically
  const rows = await db
    .select({ genre: bookGenres.genre })
    .from(bookGenres)
    .leftJoin(bookToGenres, eq(bookToGenres.genreId, bookGenres.id))
    .groupBy(bookGenres.id)
    .orderBy(desc(count(bookToGenres.bookId)), asc(bookGenres.genre));

  return rows.map((row) => row.genre);
};
