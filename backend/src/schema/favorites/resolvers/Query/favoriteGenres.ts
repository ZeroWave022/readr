import { GraphQLError } from "graphql/error";
import { asc, count, desc, eq } from "drizzle-orm";
import type { QueryResolvers } from "~/schema/types.generated";
import { db } from "~/db";
import { assertLimit } from "~/schema/assertLimit";
import { bookGenres, bookToGenres, favoriteBooks } from "~/db/schema";

export const favoriteGenres: NonNullable<
  QueryResolvers["favoriteGenres"]
> = async (_parent, arg, ctx) => {
  if (!ctx.session) {
    throw new GraphQLError(
      "You must be logged in to view your favorite genres.",
      {
        extensions: { code: "UNAUTHENTICATED" },
      },
    );
  }

  assertLimit(arg.limit);

  const genres = await db
    .select({ genre: bookGenres.genre })
    .from(favoriteBooks)
    .innerJoin(bookToGenres, eq(favoriteBooks.bookId, bookToGenres.bookId))
    .innerJoin(bookGenres, eq(bookToGenres.genreId, bookGenres.id))
    .where(eq(favoriteBooks.userId, ctx.session.user.id))
    .groupBy(bookGenres.id, bookGenres.genre)
    .orderBy(desc(count()), asc(bookGenres.genre))
    .limit(arg.limit);

  return genres.map((g) => g.genre);
};
