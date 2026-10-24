import { GraphQLError } from "graphql/error";
import type { MutationResolvers } from "./../../../types.generated";
import { db } from "~/db";
import { favoriteBooks } from "~/db/schema";
import { and, eq } from "drizzle-orm";

export const removeFavoriteBook: NonNullable<
  MutationResolvers["removeFavoriteBook"]
> = async (_parent, arg, ctx) => {
  if (!ctx.session) {
    throw new GraphQLError(
      "You must be logged in to remove a book from your favorites.",
      {
        extensions: { code: "UNAUTHENTICATED" },
      },
    );
  }

  await db
    .delete(favoriteBooks)
    .where(
      and(
        eq(favoriteBooks.userId, ctx.session.user.id),
        eq(favoriteBooks.bookId, arg.bookId),
      ),
    );

  return true;
};
