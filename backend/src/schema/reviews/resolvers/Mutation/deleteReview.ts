import { and, eq } from "drizzle-orm";
import { GraphQLError } from "graphql/error";

import { db } from "~/db";
import { bookReviews } from "~/db/schema";
import {
  fetchBookAndLock,
  updateBookRating,
} from "~/schema/reviews/bookRating";

import type { MutationResolvers } from "./../../../types.generated";

export const deleteReview: NonNullable<
  MutationResolvers["deleteReview"]
> = async (_parent, args, ctx) => {
  if (!ctx.session) {
    throw new GraphQLError("You must be logged in to delete a review.", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  }

  const userId = ctx.session.user.id;

  return db.transaction(async (tx) => {
    const book = await fetchBookAndLock(tx, args.bookId);

    await tx
      .delete(bookReviews)
      .where(
        and(eq(bookReviews.userId, userId), eq(bookReviews.bookId, book.id)),
      );

    return updateBookRating(tx, book);
  });
};
