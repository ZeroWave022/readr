import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { books } from "./books";

const bookReviews = pgTable(
  "book_reviews",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    bookId: integer("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    rating: smallint("rating").notNull(),
    comment: text("comment"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (t) => [
    // A user can only have one review per book
    unique("book_reviews_user_id_book_id_unique").on(t.userId, t.bookId),
    check("book_reviews_rating_check", sql`${t.rating} BETWEEN 1 AND 5`),
    // Matches the sorting in bookReviews and myReviews (newest first)
    index("book_reviews_book_id_created_at_idx").on(t.bookId, t.createdAt),
    index("book_reviews_user_id_created_at_idx").on(t.userId, t.createdAt),
  ],
);

type InsertBookReview = typeof bookReviews.$inferInsert;
type SelectBookReview = typeof bookReviews.$inferSelect;

export { bookReviews, type InsertBookReview, type SelectBookReview };
