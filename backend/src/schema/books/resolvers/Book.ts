import type { BookResolvers } from "~/schema/types.generated";
import { db } from "~/db";

export const Book: BookResolvers = {
  // Fetch the books genres for a given book if requested
  async genres(parent) {
    const book = await db.query.books.findFirst({
      // Do not fetch any columns from the books table, we don't need them
      columns: {},
      where: {
        id: parent.id,
      },
      with: {
        genres: true,
      },
    });
    return book?.genres.map((g) => g.genre) ?? [];
  },
};
