import { GraphQLError } from "graphql/error";
import { eq } from "drizzle-orm";
import type { QueryResolvers } from "~/schema/types.generated";
import { db } from "~/db";
import { assertLimit, assertOffset } from "~/schema/assertLimit";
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

  assertLimit(arg.limit);
  assertOffset(arg.offset);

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
