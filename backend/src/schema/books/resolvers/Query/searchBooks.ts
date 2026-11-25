import { type SQL, asc, desc, sql } from "drizzle-orm";

import { db } from "~/db";
import { books } from "~/db/schema";
import {
  assertBookFilterArgs,
  buildBookFilter,
} from "~/schema/books/bookFilter";
import { assertLimit, assertOffset } from "~/schema/pagination";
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

export const searchBooks: NonNullable<QueryResolvers["searchBooks"]> = async (
  _parent,
  args,
) => {
  assertLimit(args.limit);
  assertOffset(args.offset);
  assertBookFilterArgs(args);

  // Here we build the filter once with Drizzle's SQL builder, so the same filter
  // can be used both for fetching one page and for counting all matches.
  // bookFacets builds its filters the same way, see bookFilter.ts
  const filter = buildBookFilter(args);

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
