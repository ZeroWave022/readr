import { GraphQLError } from "graphql/error";
import type { QueryResolvers } from "./../../../types.generated";
import { db } from "~/db";

export const favoriteBooks: NonNullable<
  QueryResolvers["favoriteBooks"]
> = async (_parent, arg, ctx) => {
  if (!ctx.session) {
    throw new GraphQLError(
      "You must be logged in to view your favorite books.",
      {
        extensions: { code: "UNAUTHENTICATED" },
      },
    );
  }

  const favoriteBooks = await db.query.favoriteBooks.findMany({
    where: {
      userId: ctx.session.user.id,
    },
    with: {
      book: true,
    },
    orderBy: {
      createdAt: "desc",
    },
    limit: 12,
    offset: arg.offset,
  });

  return favoriteBooks
    .filter((favoriteBook) => favoriteBook.book)
    .map((favoriteBook) => favoriteBook.book!);
};
