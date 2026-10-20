import { createReadStream } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "csv-parse";
import { db } from "~/db";
import { books, type InsertBook } from "~/db/schema/books";

type BookRow = {
  bookId: string;
  title: string;
  series: string | null;
  author: string;
  rating: number;
  description: string | null;
  language: string | null;
  isbn: string;
  genres: string[];
  characters: string[];
  bookFormat: string;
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
};

const BATCH_SIZE = 500;
const BOOK_COUNT = 52_478;

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const parser = createReadStream(resolve(__dirname, "book-data.csv")).pipe(
  parse({ columns: true }),
);

let inserted = 0;
let booksToInsert: InsertBook[] = [];

for await (const book of parser as AsyncIterable<BookRow>) {
  if (typeof book.pages === "string") {
    book.pages = parseInt(book.pages);

    if (isNaN(book.pages)) {
      book.pages = 0;
    }
  }

  booksToInsert.push({
    isbn: book.isbn,
    title: book.title,
    series: book.series || null,
    author: book.author,
    description: book.description || null,
    language: book.language || null,
    bookFormat: book.bookFormat,
    edition: book.edition || null,
    pages: book.pages,
    publisher: book.publisher || null,
    publishDate: book.publishDate || null,
    coverImgUrl: book.coverImg || null,
  });

  try {
    if (booksToInsert.length >= BATCH_SIZE) {
      await db.insert(books).values(booksToInsert);
      booksToInsert = [];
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
await db.insert(books).values(booksToInsert);

console.clear();
console.log("Seeding complete!");
process.exit(0);
