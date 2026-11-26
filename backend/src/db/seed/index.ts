import { createReadStream } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { parse } from "csv-parse";

import { db } from "~/db";
import {
  type InsertBook,
  bookGenres,
  bookToGenres,
  books,
} from "~/db/schema/books";
import { parsePublishYear } from "~/db/seed/parsePublishYear";
import { parseRating } from "~/db/seed/parseRatings";
import { emptyToNull } from "~/utils/emptyToNull";
import { auth, EXAMPLE_USER_EMAIL, EXAMPLE_USER_PASSWORD } from "~/auth";

interface BookRow {
  bookId: string;
  title: string;
  series: string | null;
  author: string;
  rating: number;
  description: string | null;
  language: string | null;
  isbn: string;
  genres: string;
  characters: string[];
  bookFormat: string | null;
  edition: string | null;
  pages: number | string;
  publisher: string | null;
  publishDate: string | null;
  firstPublishDate: string | null;
  awards: string[];
  numRatings: number;
  ratingsByStars: string[];
  likedPercent: number;
  setting: string | null;
  coverImg: string | null;
  bbeScore: number;
  bbeVotes: number;
  price: number;
}

const BATCH_SIZE = 500;
const BOOK_COUNT = 52_478;

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const parser = createReadStream(resolve(__dirname, "book-data.csv")).pipe(
  parse({ columns: true }),
);

let inserted = 0;
let booksToInsert: InsertBook[] = [];
let genresToInsert: string[][] = [];
const genreIds = new Map<string, number>();

async function insertBatch(batch: InsertBook[], batchGenres: string[][]) {
  const insertedBooks = await db
    .insert(books)
    .values(batch)
    .returning({ id: books.id });

  const newGenres = [...new Set(batchGenres.flat())].filter(
    (genre) => !genreIds.has(genre),
  );

  if (newGenres.length > 0) {
    const insertedGenres = await db
      .insert(bookGenres)
      .values(newGenres.map((genre) => ({ genre })))
      .returning();

    insertedGenres.forEach(({ id, genre }) => genreIds.set(genre, id));
  }

  const bookToGenreRows = insertedBooks.flatMap(({ id: bookId }, i) =>
    [...new Set(batchGenres[i])].map((genre) => {
      const genreId = genreIds.get(genre);

      if (genreId === undefined) {
        throw new Error(`Genre ID not found for genre "${genre}"`);
      }
      return { bookId, genreId };
    }),
  );

  if (bookToGenreRows.length > 0) {
    await db.insert(bookToGenres).values(bookToGenreRows);
  }
}

for await (const book of parser as AsyncIterable<BookRow>) {
  if (typeof book.pages === "string") {
    book.pages = parseInt(book.pages);

    if (isNaN(book.pages)) {
      book.pages = 0;
    }
  }

  const { rating, numRatings } = parseRating(book);

  // There are no user reviews yet, so the combined rating starts as the dataset rating
  const ratings = {
    initialRating: rating,
    initialNumRatings: numRatings,
    rating,
    numRatings,
  };

  booksToInsert.push({
    isbn: book.isbn,
    title: book.title,
    series: emptyToNull(book.series),
    author: book.author,
    description: emptyToNull(book.description),
    language: emptyToNull(book.language),
    bookFormat: emptyToNull(book.bookFormat),
    edition: emptyToNull(book.edition),
    pages: book.pages,
    publisher: emptyToNull(book.publisher),
    publishDate: emptyToNull(book.publishDate),
    publishYear: parsePublishYear(emptyToNull(book.publishDate)),
    coverImgUrl: emptyToNull(book.coverImg),
    ...ratings,
  });

  if (book.genres == "[]") {
    genresToInsert.push([]);
  } else {
    genresToInsert.push(book.genres.slice(2, -2).split("', '"));
  }

  try {
    if (booksToInsert.length >= BATCH_SIZE) {
      await insertBatch(booksToInsert, genresToInsert);
      booksToInsert = [];
      genresToInsert = [];
      inserted += BATCH_SIZE;

      if (inserted % 5000 === 0) {
        console.clear();
        console.log(
          `Inserted ${inserted} (${Math.round((inserted / BOOK_COUNT) * 100)}%) of ${BOOK_COUNT} books...`,
        );
      }
    }
  } catch (error) {
    console.error(`Error inserting book with ISBN ${book.isbn}:`, error);
    console.log(`Book data: ${JSON.stringify(book, null, 2)}`);
    process.exit(1);
  }
}

// Insert last batch if there are any remaining books to insert
if (booksToInsert.length > 0) {
  await insertBatch(booksToInsert, genresToInsert);
}

// Add example user
await auth.api.signUpEmail({
  body: {
    email: EXAMPLE_USER_EMAIL,
    password: EXAMPLE_USER_PASSWORD,
    name: "Example User",
  },
});

console.clear();
console.log("Seeding complete!");
process.exit(0);
