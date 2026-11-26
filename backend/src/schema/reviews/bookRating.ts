import { count, eq, sum } from "drizzle-orm";
import { GraphQLError } from "graphql/error";

import { db } from "~/db";
import { type SelectBook, bookReviews, books } from "~/db/schema";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Locks the book's row until the transaction ends, so concurrent reviews of
 * the same book are handled one at a time and the combined rating stays correct.
 */
async function fetchBookAndLock(tx: Transaction, bookId: number) {
  const rows = await tx
    .select()
    .from(books)
    .where(eq(books.id, bookId))
    .for("update");
  const book = rows.at(0);

  if (!book) {
    throw new GraphQLError("Book not found.", {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  return book;
}

/**
 * Recalculates the combined rating from all reviews of the book.
 * We recalculate from scratch instead of adding or subtracting a single
 * review, so the stored rating is always up to date
 */
async function updateBookRating(tx: Transaction, book: SelectBook) {
  const [userReviews] = await tx
    .select({ count: count(), sum: sum(bookReviews.rating).mapWith(Number) })
    .from(bookReviews)
    .where(eq(bookReviews.bookId, book.id));

  let rating: number | null = book.initialRating;

  // Update the rating if there are some user reviews
  if (userReviews.count > 0 && userReviews.sum !== null) {
    const initRatingCount = book.initialNumRatings ?? 0;
    const initRatingSum = (book.initialRating ?? 0) * initRatingCount;

    const totalRatings = initRatingCount + userReviews.count;

    rating = (initRatingSum + userReviews.sum) / totalRatings;
  }

  const [updatedBook] = await tx
    .update(books)
    .set({
      rating,
      numRatings: (book.initialNumRatings ?? 0) + userReviews.count,
    })
    .where(eq(books.id, book.id))
    .returning();

  return updatedBook;
}

export { fetchBookAndLock, updateBookRating };
