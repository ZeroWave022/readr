import { eq } from "drizzle-orm";
import { GraphQLError } from "graphql/error";

import { db } from "~/db";
import { bookReviews } from "~/db/schema";

import type { QueryResolvers } from "./../../../types.generated";

export const myReviews: NonNullable<QueryResolvers["myReviews"]> = async (
  _parent,
  args,
  ctx,
) => {
  if (!ctx.session) {
    throw new GraphQLError("You must be logged in to view your reviews.", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  }

  if (args.offset < 0) {
    throw new GraphQLError("Offset must not be negative.", {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  const [reviews, totalCount] = await Promise.all([
    db.query.bookReviews.findMany({
      where: { userId: ctx.session.user.id },
      with: { user: true, book: true },
      orderBy: { createdAt: "desc", id: "desc" },
      limit: args.limit,
      offset: args.offset,
    }),
    db.$count(bookReviews, eq(bookReviews.userId, ctx.session.user.id)),
  ]);

  return { reviews, totalCount };
};
