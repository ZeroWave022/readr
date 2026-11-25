import {
  type SQL,
  and,
  eq,
  exists,
  gte,
  ilike,
  lte,
  or,
  sql,
} from "drizzle-orm";
import { GraphQLError } from "graphql/error";

import { db } from "~/db";
import { bookGenres, bookToGenres, books } from "~/db/schema";
import type { QuerysearchBooksArgs } from "~/schema/types.generated";

// The arguments that decide which books match a search. searchBooks and
// bookFacets take the same ones, so the filter options always agree with the
// search results
type BookFilterArgs = Omit<
  QuerysearchBooksArgs,
  "limit" | "offset" | "sortBy" | "sortDirection"
>;

// The filters that have their own list of options in bookFacets
type FacetName = "genres" | "language" | "bookFormat";

const MAX_GENRES = 15;
const MAX_TEXT_LENGTH = 200;

function assertBookFilterArgs(args: BookFilterArgs) {
  if (args.genres && args.genres.length > MAX_GENRES) {
    throw new GraphQLError(`You may only select up to ${MAX_GENRES} genres.`, {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  const texts = [args.query, args.series, args.author, args.publisher];
  if (texts.some((text) => text && text.length > MAX_TEXT_LENGTH)) {
    throw new GraphQLError(
      `Search text may only be up to ${MAX_TEXT_LENGTH} characters.`,
      { extensions: { code: "BAD_USER_INPUT" } },
    );
  }
}

/**
 * Builds the WHERE condition for the books that match the arguments, or
 * undefined if nothing is filtered.
 *
 * `ignore` leaves out one filter. bookFacets uses it to count the options of a
 * filter as if that filter wasn't set, so the user can still switch to another
 * option.
 */
function buildBookFilter(
  args: BookFilterArgs,
  { ignore }: { ignore?: FacetName } = {},
): SQL | undefined {
  const conditions: SQL[] = [];

  // <% is the word similarity operator using the pg_trgm extension
  if (args.query) {
    const queryFilter = args.fuzzy
      ? or(
          sql`${args.query} <% ${books.title}`,
          sql`${args.query} <% ${books.author}`,
        )
      : or(
          ilike(books.title, `%${args.query}%`),
          ilike(books.author, `%${args.query}%`),
        );
    if (queryFilter) conditions.push(queryFilter);
  }

  if (args.series) conditions.push(ilike(books.series, `%${args.series}%`));
  if (args.author) conditions.push(ilike(books.author, `%${args.author}%`));
  if (args.language && ignore !== "language")
    conditions.push(eq(books.language, args.language));
  if (args.bookFormat && ignore !== "bookFormat")
    conditions.push(eq(books.bookFormat, args.bookFormat));
  if (args.publisher)
    conditions.push(ilike(books.publisher, `%${args.publisher}%`));
  if (args.minPages != null) conditions.push(gte(books.pages, args.minPages));
  if (args.maxPages != null) conditions.push(lte(books.pages, args.maxPages));
  if (args.minRatings != null)
    conditions.push(gte(books.numRatings, args.minRatings));

  // A book matches if it has any of the selected genres
  const genreConditions: SQL[] = [];

  for (const genre of ignore === "genres" ? [] : (args.genres ?? [])) {
    genreConditions.push(
      exists(
        db
          .select()
          .from(bookToGenres)
          .innerJoin(bookGenres, eq(bookGenres.id, bookToGenres.genreId))
          .where(
            and(eq(bookToGenres.bookId, books.id), eq(bookGenres.genre, genre)),
          ),
      ),
    );
  }

  if (genreConditions.length > 0) {
    const genreFilter = or(...genreConditions);
    if (genreFilter) conditions.push(genreFilter);
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

export {
  assertBookFilterArgs,
  buildBookFilter,
  type BookFilterArgs,
  type FacetName,
};
