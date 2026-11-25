import DataLoader from "dataloader";

import { db } from "~/db";

const createBookGenresLoader = () =>
  new DataLoader(async (bookIds: readonly number[]) => {
    const bookIdsWithGenres = await db.query.books.findMany({
      columns: {
        id: true,
      },
      where: {
        id: { in: [...bookIds] },
      },
      with: {
        genres: true,
      },
    });

    const bookIdToGenres = new Map(
      bookIdsWithGenres.map((book) => [
        book.id,
        book.genres.map((g) => g.genre),
      ]),
    );

    return bookIds.map((id) => bookIdToGenres.get(id) ?? []);
  });

export { createBookGenresLoader };
