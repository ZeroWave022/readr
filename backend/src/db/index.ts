import "dotenv/config";
import { defineRelations } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";

import {
  account,
  bookGenres,
  bookReviews,
  bookToGenres,
  books,
  favoriteBooks,
  session,
  user,
  verification,
} from "~/db/schema";

// We define all the relations in one place so the individual schema files don't have to import each other, which makes it easy to create circular dependencies.
const relations = defineRelations(
  {
    user,
    session,
    account,
    verification,
    favoriteBooks,
    books,
    bookGenres,
    bookToGenres,
    bookReviews,
  },
  (r) => ({
    // Auth
    user: {
      sessions: r.many.session({
        from: r.user.id,
        to: r.session.userId,
      }),
      accounts: r.many.account({
        from: r.user.id,
        to: r.account.userId,
      }),
      favoriteBooks: r.many.favoriteBooks({
        from: r.user.id,
        to: r.favoriteBooks.userId,
      }),
      bookReviews: r.many.bookReviews({
        from: r.user.id,
        to: r.bookReviews.userId,
      }),
    },
    session: {
      user: r.one.user({
        from: r.session.userId,
        to: r.user.id,
      }),
    },
    account: {
      user: r.one.user({
        from: r.account.userId,
        to: r.user.id,
      }),
    },
    // Books
    books: {
      genres: r.many.bookGenres({
        from: r.books.id.through(r.bookToGenres.bookId),
        to: r.bookGenres.id.through(r.bookToGenres.genreId),
      }),
      reviews: r.many.bookReviews({
        from: r.books.id,
        to: r.bookReviews.bookId,
      }),
    },
    bookGenres: {
      books: r.many.books(),
    },
    // Favorites
    favoriteBooks: {
      user: r.one.user({
        from: r.favoriteBooks.userId,
        to: r.user.id,
      }),
      book: r.one.books({
        from: r.favoriteBooks.bookId,
        to: r.books.id,
      }),
    },
    // Reviews
    bookReviews: {
      user: r.one.user({
        from: r.bookReviews.userId,
        to: r.user.id,
      }),
      book: r.one.books({
        from: r.bookReviews.bookId,
        to: r.books.id,
      }),
    },
  }),
);

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not defined");
}

const db = drizzle(process.env.DATABASE_URL, { relations });

export { db };
