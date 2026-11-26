import { eq } from "drizzle-orm";
import { GraphQLError } from "graphql/error";

import { db } from "~/db";
import { bookReviews as bookReviewsTable } from "~/db/schema";

import type { QueryResolvers } from "./../../../types.generated";

export const bookReviews: NonNullable<QueryResolvers["bookReviews"]> = async (
  _parent,
  args,
) => {
  if (args.offset < 0) {
    throw new GraphQLError("Offset must not be negative.", {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  const [reviews, totalCount] = await Promise.all([
    db.query.bookReviews.findMany({
      where: { bookId: args.bookId },
      with: { user: true },
      orderBy: { createdAt: "desc", id: "desc" },
      limit: args.limit,
      offset: args.offset,
    }),
    db.$count(bookReviewsTable, eq(bookReviewsTable.bookId, args.bookId)),
  ]);

  return { reviews, totalCount };
};
