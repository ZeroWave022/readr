import type { MutationResolvers } from "~/schema/types.generated";
import { db } from "~/db";
import { GraphQLError } from "graphql/error";
import { favoriteBooks } from "~/db/schema";

export const addFavoriteBook: NonNullable<
  MutationResolvers["addFavoriteBook"]
> = async (_parent, arg, ctx) => {
  if (!ctx.session) {
    throw new GraphQLError(
      "You must be logged in to add a book to your favorites.",
      {
        extensions: { code: "UNAUTHENTICATED" },
      },
    );
  }

  const book = await db.query.books.findFirst({
    where: {
      id: arg.bookId,
    },
  });

  if (!book) {
    throw new GraphQLError("Book not found.", {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  await db
    .insert(favoriteBooks)
    .values({ userId: ctx.session.user.id, bookId: arg.bookId })
    .onConflictDoNothing();

  return book;
};
