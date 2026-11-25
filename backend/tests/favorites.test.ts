import assert from "node:assert";

import { beforeEach, describe, expect, it } from "vitest";

import { db } from "~/db";
import { favoriteBooks } from "~/db/schema";

import { execute } from "./server";

// Book ids and users come from tests/fixtures.ts.
const user = { userId: "user-1" };
const otherUser = { userId: "user-2" };

const ADD_FAVORITE = `
  mutation AddFavorite($bookId: Int!) {
    addFavoriteBook(bookId: $bookId) {
      id
    }
  }
`;
const REMOVE_FAVORITE = `
  mutation RemoveFavorite($bookId: Int!) {
    removeFavoriteBook(bookId: $bookId)
  }
`;
const FAVORITE_BOOK_IDS = `{ favoriteBookIds }`;

async function favoriteBookIds(as: { userId: string }) {
  const result = await execute<{ favoriteBookIds: number[] }>(
    FAVORITE_BOOK_IDS,
    {},
    as,
  );
  expect(result.errors).toBeUndefined();
  assert(result.data);
  return result.data.favoriteBookIds.toSorted();
}

describe("favorites", () => {
  // Every test starts without favorites.
  beforeEach(async () => {
    await db.delete(favoriteBooks);
  });

  it("rejects users who are not logged in", async () => {
    const add = await execute(ADD_FAVORITE, { bookId: 1 });
    const list = await execute(FAVORITE_BOOK_IDS);

    expect(add.errors?.[0].extensions?.code).toBe("UNAUTHENTICATED");
    expect(list.errors?.[0].extensions?.code).toBe("UNAUTHENTICATED");
  });

  it("adds and removes favorites for the logged-in user", async () => {
    await execute(ADD_FAVORITE, { bookId: 3 }, user);
    await execute(ADD_FAVORITE, { bookId: 1 }, user);
    // Adding the same book twice does not add it twice.
    await execute(ADD_FAVORITE, { bookId: 3 }, user);

    expect(await favoriteBookIds(user)).toEqual([1, 3]);

    await execute(REMOVE_FAVORITE, { bookId: 3 }, user);

    expect(await favoriteBookIds(user)).toEqual([1]);
  });

  it("only shows users their own favorites", async () => {
    await execute(ADD_FAVORITE, { bookId: 5 }, otherUser);

    expect(await favoriteBookIds(user)).toEqual([]);
    expect(await favoriteBookIds(otherUser)).toEqual([5]);
  });

  it("rejects a book that does not exist", async () => {
    const result = await execute(ADD_FAVORITE, { bookId: 999 }, user);

    expect(result.errors?.[0].extensions?.code).toBe("BAD_USER_INPUT");
    expect(await favoriteBookIds(user)).toEqual([]);
  });

  it("lists favorite books newest first, and the most common genres", async () => {
    for (const bookId of [3, 4, 5]) {
      await execute(ADD_FAVORITE, { bookId }, user);
    }

    const result = await execute(
      `{
        favoriteBooks(limit: 2) {
          totalCount
          books {
            title
          }
        }
        favoriteGenres
      }`,
      {},
      user,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data).toEqual({
      favoriteBooks: {
        totalCount: 3,
        books: [{ title: "Dune" }, { title: "Pride and Prejudice" }],
      },
      // The Hobbit and Pride and Prejudice are both classics. The rest have
      // one book each and are sorted alphabetically, limited to three.
      favoriteGenres: ["Classics", "Fantasy", "Romance"],
    });
  });
});
