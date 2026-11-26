import assert from "node:assert";

import type { NodePgDatabase } from "drizzle-orm/node-postgres";

import { bookGenres, bookToGenres, books, user } from "~/db/schema";

type BookFixture = Omit<typeof books.$inferInsert, "id" | "isbn"> & {
  genres: string[];
};

// A small, fixed dataset, chosen so the expected results of searching,
// filtering and sorting are easy to work out by hand. The database is created
// from scratch, so the books get the ids 1-7 in this order.
const testBooks: BookFixture[] = [
  {
    title: "The Blade Itself",
    author: "Joe Abercrombie",
    language: "English",
    bookFormat: "Paperback",
    pages: 515,
    rating: 4.2,
    numRatings: 1000,
    genres: ["Fantasy"],
  },
  {
    title: "Before They Are Hanged",
    author: "Joe Abercrombie",
    language: "English",
    bookFormat: "Hardcover",
    pages: 441,
    rating: 4.3,
    numRatings: 800,
    genres: ["Fantasy"],
  },
  {
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    language: "English",
    bookFormat: "Paperback",
    pages: 310,
    rating: 4.5,
    numRatings: 3000,
    genres: ["Fantasy", "Classics"],
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    language: "English",
    bookFormat: "Paperback",
    pages: 279,
    rating: 4.3,
    numRatings: 2500,
    genres: ["Romance", "Classics"],
  },
  {
    title: "Dune",
    author: "Frank Herbert",
    language: "English",
    bookFormat: "Hardcover",
    pages: 688,
    rating: 4.4,
    numRatings: 1500,
    genres: ["Science Fiction"],
  },
  {
    title: "Le Petit Prince",
    author: "Antoine de Saint-Exupéry",
    language: "French",
    bookFormat: "Hardcover",
    pages: 96,
    rating: 4.5,
    numRatings: 900,
    genres: ["Classics"],
  },
  {
    title: "An Unrated Book",
    author: "Unknown Author",
    language: "English",
    bookFormat: "Paperback",
    pages: 200,
    rating: null,
    numRatings: null,
    genres: ["Fantasy"],
  },
];

// Users that the tests log in as. Favorites reference a user, so they must exist.
const testUsers = [
  { id: "user-1", name: "Test User", email: "user1@example.com" },
  { id: "user-2", name: "Other User", email: "user2@example.com" },
];

async function seedTestData(db: NodePgDatabase) {
  const genreNames = [...new Set(testBooks.flatMap((book) => book.genres))];
  const insertedGenres = await db
    .insert(bookGenres)
    .values(genreNames.map((genre) => ({ genre })))
    .returning();
  const genreIds = new Map(insertedGenres.map((g) => [g.genre, g.id]));

  // Insert the books one at a time, so each book's genres can be linked to its
  // id.
  const genreLinks: (typeof bookToGenres.$inferInsert)[] = [];
  for (const [i, { genres, ...book }] of testBooks.entries()) {
    const [{ id: bookId }] = await db
      .insert(books)
      .values({ ...book, isbn: `978000000000${i}` })
      .returning({ id: books.id });

    for (const genre of genres) {
      const genreId = genreIds.get(genre);
      assert(genreId !== undefined, `Unknown genre "${genre}"`);
      genreLinks.push({ bookId, genreId });
    }
  }
  await db.insert(bookToGenres).values(genreLinks);

  await db.insert(user).values(testUsers);
}

export { seedTestData, testBooks };
