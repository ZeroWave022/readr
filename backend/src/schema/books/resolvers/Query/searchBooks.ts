import {
  and,
  asc,
  desc,
  eq,
  exists,
  gte,
  ilike,
  lte,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { GraphQLError } from "graphql/error";
import { db } from "~/db";
import { assertLimit, assertOffset } from "~/schema/assertLimit";
import { bookGenres, books, bookToGenres } from "~/db/schema";
import type { QueryResolvers } from "~/schema/types.generated";

const MAX_GENRES = 15;
const MAX_TEXT_LENGTH = 200;

export const searchBooks: NonNullable<QueryResolvers["searchBooks"]> = async (
  _parent,
  args,
) => {
  assertLimit(args.limit);
  assertOffset(args.offset);

  if (args.genres && args.genres.length > MAX_GENRES) {
    throw new GraphQLError(`You may only select up to ${MAX_GENRES} genres.`, {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  const texts = [args.title, args.series, args.author, args.publisher];
  if (texts.some((text) => text && text.length > MAX_TEXT_LENGTH)) {
    throw new GraphQLError(
      `Search text may only be up to ${MAX_TEXT_LENGTH} characters.`,
      { extensions: { code: "BAD_USER_INPUT" } },
    );
  }

  const conditions: SQL[] = [];

  if (args.title && args.fuzzy) {
    // <% is the word similarity operator using the pg_trgm extension
    conditions.push(sql`${args.title} <% ${books.title}`);
  } else if (args.title) {
    conditions.push(ilike(books.title, `%${args.title}%`));
  }

  if (args.series) conditions.push(ilike(books.series, `%${args.series}%`));
  if (args.author) conditions.push(ilike(books.author, `%${args.author}%`));
  if (args.language) conditions.push(eq(books.language, args.language));
  if (args.bookFormat) conditions.push(eq(books.bookFormat, args.bookFormat));
  if (args.publisher)
    conditions.push(ilike(books.publisher, `%${args.publisher}%`));
  if (args.minPages != null) conditions.push(gte(books.pages, args.minPages));
  if (args.maxPages != null) conditions.push(lte(books.pages, args.maxPages));
  if (args.minRatings != null)
    conditions.push(gte(books.numRatings, args.minRatings));

  const genreConditions: SQL[] = [];

  for (const genre of args.genres ?? []) {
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

  // Here we build the filter once with Drizzle's SQL builder, so the same filter
  // can be used both for fetching one page and for counting all matches.
  const filter = and(...conditions);

  const orderBy =
    args.sortBy === "RATING"
      ? [
          // Books without a rating are always shown at the end of the list.
          // Sorting from highest to lowest rating is fast because we have a
          // database index (books_rating_num_ratings_idx) sorted the same way.
          args.sortDirection === "DESC"
            ? sql`${books.rating} desc nulls last`
            : sql`${books.rating} asc nulls last`,
          desc(books.numRatings),
          asc(books.id),
        ]
      : args.fuzzy && args.title
        ? [
            // Safe from SQL injection. Values are passed as parameters to the query by Drizzle.
            sql`word_similarity(${args.title}, ${books.title}) desc`,
            asc(books.id),
          ]
        : [asc(books.id)];

  const [foundBooks, totalCount] = await Promise.all([
    db
      .select()
      .from(books)
      .where(filter)
      .orderBy(...orderBy)
      .limit(args.limit)
      .offset(args.offset),
    db.$count(books, filter),
  ]);

  return {
    books: foundBooks,
    totalCount,
  };
};
