import { asc, count, desc, eq } from "drizzle-orm";
import type { QueryResolvers } from "~/schema/types.generated";
import { db } from "~/db";
import { bookGenres, bookToGenres } from "~/db/schema";

// The list only changes with the dataset, so it is computed once per server
// process and shared between all users. Restart the server after reseeding.
let cached: Promise<string[]> | undefined;

async function loadGenres() {
  // Order by each genre's book count, and then alphabetically
  const rows = await db
    .select({ genre: bookGenres.genre })
    .from(bookGenres)
    .leftJoin(bookToGenres, eq(bookToGenres.genreId, bookGenres.id))
    .groupBy(bookGenres.id)
    .orderBy(desc(count(bookToGenres.bookId)), asc(bookGenres.genre));

  return rows.map((row) => row.genre);
}

export const genres: NonNullable<QueryResolvers["genres"]> = () => {
  cached ??= loadGenres().catch((error: unknown) => {
    // Let the next request try again instead of caching the failure
    cached = undefined;
    throw error;
  });
  return cached;
};
