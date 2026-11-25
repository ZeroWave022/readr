import { GraphQLError } from "graphql/error";

import { db } from "~/db";
import { bookReviews } from "~/db/schema";
import {
  fetchBookAndLock,
  updateBookRating,
} from "~/schema/reviews/bookRating";
import { emptyToNull } from "~/utils/emptyToNull";

import type { MutationResolvers } from "./../../../types.generated";

const MAX_COMMENT_LENGTH = 2000;

export const upsertReview: NonNullable<
  MutationResolvers["upsertReview"]
> = async (_parent, args, ctx) => {
  if (!ctx.session) {
    throw new GraphQLError("You must be logged in to review a book.", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  }

  if (!Number.isInteger(args.rating) || args.rating < 1 || args.rating > 5) {
    throw new GraphQLError("Rating must be a whole number from 1 to 5.", {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  // An empty comment should be stored as NULL, so avoid empty strings
  const comment = emptyToNull(args.comment);

  if (comment && comment.length > MAX_COMMENT_LENGTH) {
    throw new GraphQLError(
      `Comment must be at most ${MAX_COMMENT_LENGTH} characters.`,
      { extensions: { code: "BAD_USER_INPUT" } },
    );
  }

  const userId = ctx.session.user.id;

  return db.transaction(async (tx) => {
    const book = await fetchBookAndLock(tx, args.bookId);

    const [review] = await tx
      .insert(bookReviews)
      .values({ userId, bookId: book.id, rating: args.rating, comment })
      .onConflictDoUpdate({
        target: [bookReviews.userId, bookReviews.bookId],
        set: { rating: args.rating, comment, updatedAt: new Date() },
      })
      .returning();

    const updatedBook = await updateBookRating(tx, book);

    // Return the updated book so the client gets the new combined rating
    return { ...review, book: updatedBook };
  });
};
