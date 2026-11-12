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
import { assertLimit, assertOffset } from "~/schema/pagination";
import { bookGenres, books, bookToGenres } from "~/db/schema";
import type {
  BookSortField,
  QueryResolvers,
  SortDirection,
} from "~/schema/types.generated";

const MOST_RATINGS_FIRST = [
  sql`${books.numRatings} DESC NULLS LAST`,
  asc(books.id),
];

const ORDER_BY: Record<BookSortField, Record<SortDirection, SQL[]>> = {
  // The default order. Relevance has no direction. A fuzzy search is
  // sorted by similarity instead, see below
  RELEVANCE: {
    ASC: MOST_RATINGS_FIRST,
    DESC: MOST_RATINGS_FIRST,
  },
  ID: {
    ASC: [asc(books.id)],
    DESC: [desc(books.id)],
  },
  // Books without a rating are always shown at the end of the list.
  // Sorting from highest to lowest rating is fast because we have a
  // database index (books_rating_num_ratings_idx) sorted the same way.
  RATING: {
    ASC: [
      sql`${books.rating} ASC NULLS LAST`,
      desc(books.numRatings),
      asc(books.id),
    ],
    DESC: [
      sql`${books.rating} DESC NULLS LAST`,
      desc(books.numRatings),
      asc(books.id),
    ],
  },
  // Z-A is the exact reverse of A-Z, so both can use the index books_title_id_idx
  TITLE: {
    ASC: [asc(books.title), asc(books.id)],
    DESC: [desc(books.title), desc(books.id)],
  },
  // Books without ratings (null) count as having no ratings. ASC is the exact reverse
  // of DESC, so both can use the index books_num_ratings_id_idx
  NUM_RATINGS: {
    ASC: [sql`${books.numRatings} ASC NULLS FIRST`, desc(books.id)],
    DESC: MOST_RATINGS_FIRST,
  },
  // Long to short is the exact reverse of short to long, so both can use the
  // index books_pages_id_idx
  PAGES: {
    ASC: [asc(books.pages), asc(books.id)],
    DESC: [desc(books.pages), desc(books.id)],
  },
  // Books without a year are always shown at the end of the list. Newest first
  // uses the index books_publish_year_id_idx and oldest first uses
  // books_publish_year_asc_id_idx
  PUBLISH_YEAR: {
    ASC: [sql`${books.publishYear} ASC NULLS LAST`, asc(books.id)],
    DESC: [sql`${books.publishYear} DESC NULLS LAST`, asc(books.id)],
  },
};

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

  const sortBy = args.sortBy;
  let orderBy = ORDER_BY[sortBy][args.sortDirection];

  // The most relevant books for a fuzzy search are the most similar titles and
  // authors. A book counts by its best match
  if (sortBy === "RELEVANCE" && args.fuzzy && args.query) {
    orderBy = [
      // Safe from SQL injection. Values are passed as parameters to the query by Drizzle.
      sql`GREATEST(word_similarity(${args.query}, ${books.title}), word_similarity(${args.query}, ${books.author})) DESC`,
      asc(books.id),
    ];
  }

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
