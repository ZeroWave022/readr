import { asc, count, desc, isNotNull } from "drizzle-orm";
import type { QueryResolvers } from "~/schema/types.generated";
import { db } from "~/db";
import { books } from "~/db/schema";

// The list only changes with the dataset, so it is computed once per server
// process and shared between all users. Restart the server after reseeding.
let cached: Promise<string[]> | undefined;

async function loadBookFormats() {
  // Order by each format's book count, and then alphabetically
  const rows = await db
    .select({ bookFormat: books.bookFormat })
    .from(books)
    .where(isNotNull(books.bookFormat))
    .groupBy(books.bookFormat)
    .orderBy(desc(count()), asc(books.bookFormat));

  return rows.flatMap((row) => (row.bookFormat ? [row.bookFormat] : []));
}

export const bookFormats: NonNullable<QueryResolvers["bookFormats"]> = () => {
  cached ??= loadBookFormats().catch((error: unknown) => {
    // Let the next request try again instead of caching the failure
    cached = undefined;
    throw error;
  });
  return cached;
};
