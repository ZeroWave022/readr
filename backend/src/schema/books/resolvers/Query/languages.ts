import { asc, count, desc, isNotNull } from "drizzle-orm";
import type { QueryResolvers } from "~/schema/types.generated";
import { db } from "~/db";
import { books } from "~/db/schema";

// The list only changes with the dataset, so it is computed once per server
// process and shared between all users. Restart the server after reseeding.
let cached: Promise<string[]> | undefined;

async function loadLanguages() {
  // Order by each language's book count, and then alphabetically
  const rows = await db
    .select({ language: books.language })
    .from(books)
    .where(isNotNull(books.language))
    .groupBy(books.language)
    .orderBy(desc(count()), asc(books.language));

  return rows.flatMap((row) => (row.language ? [row.language] : []));
}

export const languages: NonNullable<QueryResolvers["languages"]> = () => {
  cached ??= loadLanguages().catch((error: unknown) => {
    // Let the next request try again instead of caching the failure
    cached = undefined;
    throw error;
  });
  return cached;
};
