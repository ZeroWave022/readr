import { eq } from "drizzle-orm";
import type { QueryResolvers } from "./../../../types.generated";
import { db } from "~/db";
import { bookReviews as bookReviewsTable } from "~/db/schema";

export const bookReviews: NonNullable<QueryResolvers["bookReviews"]> = async (
  _parent,
  args,
  _ctx,
) => {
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
