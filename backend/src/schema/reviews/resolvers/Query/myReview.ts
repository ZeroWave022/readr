import { GraphQLError } from "graphql/error";

import { db } from "~/db";

import type { QueryResolvers } from "./../../../types.generated";

export const myReview: NonNullable<QueryResolvers["myReview"]> = async (
  _parent,
  args,
  ctx,
) => {
  if (!ctx.session) {
    throw new GraphQLError("You must be logged in to view your review.", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  }

  const review = await db.query.bookReviews.findFirst({
    where: { userId: ctx.session.user.id, bookId: args.bookId },
    with: { user: true },
  });

  return review ?? null;
};
