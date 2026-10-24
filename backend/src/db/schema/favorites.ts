import {
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { books } from "./books";

const favoriteBooks = pgTable(
  "favorite_books",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    bookId: integer("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.bookId] })],
);

type InsertFavoriteBook = typeof favoriteBooks.$inferInsert;
type SelectFavoriteBook = typeof favoriteBooks.$inferSelect;

export { favoriteBooks, type InsertFavoriteBook, type SelectFavoriteBook };
