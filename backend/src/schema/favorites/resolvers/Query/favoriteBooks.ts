import { GraphQLError } from "graphql/error";
import { eq } from "drizzle-orm";
import type { QueryResolvers } from "~/schema/types.generated";
import { db } from "~/db";
import { favoriteBooks as favoriteBooksTable } from "~/db/schema";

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

  if (
    (arg.limit != null && arg.limit < 0) ||
    (arg.offset != null && arg.offset < 0)
  ) {
    throw new GraphQLError("Limit and offset cannot be negative.", {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  const [foundBooks, totalCount] = await Promise.all([
    db.query.favoriteBooks.findMany({
      where: {
        userId: ctx.session.user.id,
      },
      with: {
        book: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      limit: arg.limit,
      offset: arg.offset,
    }),
    db.$count(
      favoriteBooksTable,
      eq(favoriteBooksTable.userId, ctx.session.user.id),
    ),
  ]);

  const books = foundBooks.flatMap(({ book }) => (book ? [book] : []));

  return {
    books,
    totalCount,
  };
};
