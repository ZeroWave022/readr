import { type SQL, and, asc, count, desc, eq, isNotNull } from "drizzle-orm";

import { db } from "~/db";
import { bookGenres, bookToGenres, books } from "~/db/schema";
import type { FacetValue } from "~/schema/types.generated";

// Every list is ordered by the number of books, and then alphabetically

async function countGenres(filter?: SQL): Promise<FacetValue[]> {
  const bookCount = count(bookToGenres.bookId);

  // Without a filter, every genre is counted, so the books table isn't needed
  const rows = filter
    ? await db
        .select({ value: bookGenres.genre, count: bookCount })
        .from(bookToGenres)
        .innerJoin(bookGenres, eq(bookGenres.id, bookToGenres.genreId))
        .innerJoin(books, eq(books.id, bookToGenres.bookId))
        .where(filter)
        .groupBy(bookGenres.id)
        .orderBy(desc(bookCount), asc(bookGenres.genre))
    : await db
        .select({ value: bookGenres.genre, count: bookCount })
        .from(bookGenres)
        .leftJoin(bookToGenres, eq(bookToGenres.genreId, bookGenres.id))
        .groupBy(bookGenres.id)
        .orderBy(desc(bookCount), asc(bookGenres.genre));

  return rows;
}

// Counts the books for each language or book format, skipping books without one
async function countColumn(
  name: "language" | "bookFormat",
  filter?: SQL,
): Promise<FacetValue[]> {
  const column = books[name];
  const rows = await db
    .select({ value: column, count: count() })
    .from(books)
    .where(and(isNotNull(column), filter))
    .groupBy(column)
    .orderBy(desc(count()), asc(column));

  return rows.flatMap((row) =>
    row.value ? [{ value: row.value, count: row.count }] : [],
  );
}

// The counts for all books only change with the dataset, so they are computed
// once per server process and shared between all users. Restart the server
// after reseeding.
function cacheOnce<T>(load: () => Promise<T>) {
  let cached: Promise<T> | undefined;

  return () => {
    cached ??= load().catch((error: unknown) => {
      // Let the next request try again instead of caching the failure
      cached = undefined;
      throw error;
    });
    return cached;
  };
}

const allGenres = cacheOnce(() => countGenres());
const allLanguages = cacheOnce(() => countColumn("language"));
const allBookFormats = cacheOnce(() => countColumn("bookFormat"));

export { allBookFormats, allGenres, allLanguages, countColumn, countGenres };
