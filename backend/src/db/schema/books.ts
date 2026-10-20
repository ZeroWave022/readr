import { defineRelations } from "drizzle-orm";
import {
  integer,
  pgTable,
  varchar,
  text,
  primaryKey,
} from "drizzle-orm/pg-core";

const books = pgTable("books", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  isbn: varchar("isbn", { length: 13 }).notNull(),
  title: text("title").notNull(),
  series: text("series"),
  author: text("author").notNull(),
  description: text("description"),
  language: text("language"),
  bookFormat: text("book_format").notNull(),
  edition: text("edition"),
  pages: integer("pages").notNull(),
  publisher: text("publisher"),
  publishDate: text("publish_date"),
  coverImgUrl: text("cover_img_url"),
});

const bookGenres = pgTable("book_genres", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  genre: text("genre").notNull(),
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
  (t) => [primaryKey({ columns: [t.bookId, t.genreId] })],
);

const relations = defineRelations({ books, bookGenres, bookToGenres }, (r) => ({
  books: {
    genres: r.many.bookGenres({
      from: r.books.id.through(r.bookToGenres.bookId),
      to: r.bookGenres.id.through(r.bookToGenres.genreId),
    }),
  },
  bookGenres: {
    books: r.many.books(),
  },
}));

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
  relations,
  type InsertBook,
  type SelectBook,
  type InsertBookGenre,
  type SelectBookGenre,
  type InsertBookToGenre,
  type SelectBookToGenre,
};
