import { createReadStream } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "csv-parse";
import { db } from "~/db";
import { parseRating } from "~/db/seed/parseRatings";
import {
  bookGenres,
  books,
  bookToGenres,
  type InsertBook,
} from "~/db/schema/books";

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

  const seriesTrimmed = book.series?.trim();
  const descriptionTrimmed = book.description?.trim();
  const languageTrimmed = book.language?.trim();
  const bookFormatTrimmed = book.bookFormat?.trim();
  const editionTrimmed = book.edition?.trim();
  const publisherTrimmed = book.publisher?.trim();
  const publishDateTrimmed = book.publishDate?.trim();
  const coverImgTrimmed = book.coverImg?.trim();

  booksToInsert.push({
    isbn: book.isbn,
    title: book.title,
    series: seriesTrimmed === "" ? null : seriesTrimmed,
    author: book.author,
    description: descriptionTrimmed === "" ? null : descriptionTrimmed,
    language: languageTrimmed === "" ? null : languageTrimmed,
    bookFormat: bookFormatTrimmed === "" ? null : bookFormatTrimmed,
    edition: editionTrimmed === "" ? null : editionTrimmed,
    pages: book.pages,
    publisher: publisherTrimmed === "" ? null : publisherTrimmed,
    publishDate: publishDateTrimmed === "" ? null : publishDateTrimmed,
    coverImgUrl: coverImgTrimmed === "" ? null : coverImgTrimmed,
    ...parseRating(book),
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
    }
  } catch (error) {
    console.error(`Error inserting book with ISBN ${book.isbn}:`, error);
    console.log(`Book data: ${JSON.stringify(book, null, 2)}`);
    process.exit(1);
  }

  if (inserted % 5000 === 0) {
    console.clear();
    console.log(
      `Inserted ${inserted} (${Math.round((inserted / BOOK_COUNT) * 100)}%) of ${BOOK_COUNT} books...`,
    );
  }
}

// Insert last batch if there are any remaining books to insert
await insertBatch(booksToInsert, genresToInsert);

console.clear();
console.log("Seeding complete!");
process.exit(0);
