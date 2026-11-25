import {
  index,
  integer,
  pgTable,
  primaryKey,
  real,
  text,
  varchar,
} from "drizzle-orm/pg-core";

const books = pgTable(
  "books",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    isbn: varchar("isbn", { length: 13 }).notNull(),
    title: text("title").notNull(),
    series: text("series"),
    author: text("author").notNull(),
    description: text("description"),
    language: text("language"),
    bookFormat: text("book_format"),
    edition: text("edition"),
    pages: integer("pages").notNull(),
    publisher: text("publisher"),
    publishDate: text("publish_date"),
    // Parsed from publishDate (once), which is free text, so books can be sorted by it
    publishYear: integer("publish_year"),
    coverImgUrl: text("cover_img_url"),
    // Average rating and number of ratings from the book dataset.
    initialRating: real("initial_rating"),
    initialNumRatings: integer("initial_num_ratings"),
    // Combined rating of the dataset ratings and our own reviews.
    // Stored on the book so sorting by rating can use the index below
    rating: real("rating"),
    numRatings: integer("num_ratings"),
  },
  (t) => [
    index("books_language_idx").on(t.language),
    index("books_book_format_idx").on(t.bookFormat),
    // Matches the sorting in searchBooks
    index("books_rating_num_ratings_idx").on(
      t.rating.desc().nullsLast(),
      t.numRatings.desc().nullsFirst(),
      t.id,
    ),
    // Matches the title sorting in searchBooks. Postgres can read it backwards for Z-A
    index("books_title_id_idx").on(t.title, t.id),
    // Matches the number of ratings sorting in searchBooks
    index("books_num_ratings_id_idx").on(t.numRatings.desc().nullsLast(), t.id),
    // Matches the pages sorting in searchBooks
    index("books_pages_id_idx").on(t.pages, t.id),
    // Matches the newest first sorting in searchBooks
    index("books_publish_year_id_idx").on(
      t.publishYear.desc().nullsLast(),
      t.id,
    ),
    // Oldest first needs its own index, since it also keeps books without a year last
    index("books_publish_year_asc_id_idx").on(
      t.publishYear.asc().nullsLast(),
      t.id,
    ),
    // Index for fuzzy title search (using the pg_trgm extension).
    // Also speeds up the ILIKE '%...%' title search
    index("books_title_trgm_idx").using("gin", t.title.op("gin_trgm_ops")),
    // Same as above, for searching by author
    index("books_author_trgm_idx").using("gin", t.author.op("gin_trgm_ops")),
  ],
);

const bookGenres = pgTable("book_genres", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  genre: text("genre").unique().notNull(),
});

const bookToGenres = pgTable(
  "book_to_genres",
  {
    bookId: integer("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    genreId: integer("genre_id")
      .notNull()
      .references(() => bookGenres.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.bookId, t.genreId] }),
    index("book_to_genres_genre_id_idx").on(t.genreId),
  ],
);

type InsertBook = typeof books.$inferInsert;
type SelectBook = typeof books.$inferSelect;

type InsertBookGenre = typeof bookGenres.$inferInsert;
type SelectBookGenre = typeof bookGenres.$inferSelect;

type InsertBookToGenre = typeof bookToGenres.$inferInsert;
type SelectBookToGenre = typeof bookToGenres.$inferSelect;

export {
  books,
  bookGenres,
  bookToGenres,
  type InsertBook,
  type SelectBook,
  type InsertBookGenre,
  type SelectBookGenre,
  type InsertBookToGenre,
  type SelectBookToGenre,
};
