import { GraphQLError } from "graphql/error";

import { db } from "~/db";
import type { QueryResolvers } from "~/schema/types.generated";

export const favoriteBookIds: NonNullable<
  QueryResolvers["favoriteBookIds"]
> = async (_parent, _arg, ctx) => {
  if (!ctx.session) {
    throw new GraphQLError(
      "You must be logged in to view your favorite books.",
      {
        extensions: { code: "UNAUTHENTICATED" },
      },
    );
  }

  const favorites = await db.query.favoriteBooks.findMany({
    columns: { bookId: true },
    where: {
      userId: ctx.session.user.id,
    },
  });

  return favorites.map((favorite) => favorite.bookId);
};
