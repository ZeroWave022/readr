import { describe, expect, it } from "vitest";
import { execute } from "./server";

// The test books are listed in tests/fixtures.ts.

const SEARCH_BOOKS = `
  query SearchBooks(
    $title: String
    $genres: [String!]
    $language: String
    $bookFormat: String
    $minPages: Int
    $maxPages: Int
    $sortBy: BookSortField
    $sortDirection: SortDirection
    $limit: Int
    $offset: Int
  ) {
    searchBooks(
      title: $title
      genres: $genres
      language: $language
      bookFormat: $bookFormat
      minPages: $minPages
      maxPages: $maxPages
      sortBy: $sortBy
      sortDirection: $sortDirection
      limit: $limit
      offset: $offset
    ) {
      totalCount
      books {
        title
      }
    }
  }
`;

interface SearchBooksData {
  searchBooks: { totalCount: number; books: { title: string }[] };
}

async function searchBooks(variables: Record<string, unknown> = {}) {
  const result = await execute<SearchBooksData>(SEARCH_BOOKS, variables);
  expect(result.errors).toBeUndefined();
  const { totalCount, books } = result.data!.searchBooks;
  return { totalCount, titles: books.map((book) => book.title) };
}

describe("searchBooks", () => {
  it("returns all books in id order when nothing is selected", async () => {
    expect(await searchBooks()).toEqual({
      totalCount: 7,
      titles: [
        "The Blade Itself",
        "Before They Are Hanged",
        "The Hobbit",
        "Pride and Prejudice",
        "Dune",
        "Le Petit Prince",
        "An Unrated Book",
      ],
    });
  });

  it("matches a word in the title, ignoring case", async () => {
    expect((await searchBooks({ title: "hobbit" })).titles).toEqual([
      "The Hobbit",
    ]);
    expect((await searchBooks({ title: "BLADE" })).titles).toEqual([
      "The Blade Itself",
    ]);
  });

  it("returns no books when nothing matches", async () => {
    expect(await searchBooks({ title: "no such book" })).toEqual({
      totalCount: 0,
      titles: [],
    });
  });

  it("returns books in any of the selected genres", async () => {
    expect(
      (await searchBooks({ genres: ["Romance", "Science Fiction"] })).titles,
    ).toEqual(["Pride and Prejudice", "Dune"]);
  });

  it("combines language, format and page range filters", async () => {
    const result = await searchBooks({
      language: "English",
      bookFormat: "Paperback",
      minPages: 250,
      maxPages: 520,
    });

    expect(result.titles).toEqual([
      "The Blade Itself",
      "The Hobbit",
      "Pride and Prejudice",
    ]);
  });

  it("pages through the results and counts every match", async () => {
    const firstPage = await searchBooks({
      genres: ["Fantasy"],
      limit: 2,
      offset: 0,
    });
    const secondPage = await searchBooks({
      genres: ["Fantasy"],
      limit: 2,
      offset: 2,
    });

    expect(firstPage).toEqual({
      totalCount: 4,
      titles: ["The Blade Itself", "Before They Are Hanged"],
    });
    expect(secondPage).toEqual({
      totalCount: 4,
      titles: ["The Hobbit", "An Unrated Book"],
    });
  });

  // Books with the same rating are ordered by number of ratings, and books
  // without a rating come last in both directions.
  it("sorts all matches by rating before picking a page", async () => {
    expect(
      (await searchBooks({ sortBy: "RATING", sortDirection: "DESC" })).titles,
    ).toEqual([
      "The Hobbit",
      "Le Petit Prince",
      "Dune",
      "Pride and Prejudice",
      "Before They Are Hanged",
      "The Blade Itself",
      "An Unrated Book",
    ]);
    expect(
      (await searchBooks({ sortBy: "RATING", sortDirection: "ASC" })).titles,
    ).toEqual([
      "The Blade Itself",
      "Pride and Prejudice",
      "Before They Are Hanged",
      "Dune",
      "The Hobbit",
      "Le Petit Prince",
      "An Unrated Book",
    ]);
    expect(
      (
        await searchBooks({
          sortBy: "RATING",
          sortDirection: "DESC",
          limit: 2,
        })
      ).titles,
    ).toEqual(["The Hobbit", "Le Petit Prince"]);
  });
});

describe("book", () => {
  const BOOK = `
    query Book($id: Int!) {
      book(id: $id) {
        title
        author
        pages
        genres
      }
    }
  `;

  it("returns one book with its genres", async () => {
    const result = await execute<{
      book: { title: string; author: string; pages: number; genres: string[] };
    }>(BOOK, { id: 3 });

    expect(result.errors).toBeUndefined();
    const { genres, ...book } = result.data!.book;
    expect(book).toEqual({
      title: "The Hobbit",
      author: "J.R.R. Tolkien",
      pages: 310,
    });
    expect(genres.toSorted()).toEqual(["Classics", "Fantasy"]);
  });

  it("returns null for a book that does not exist", async () => {
    const result = await execute(BOOK, { id: 999 });

    expect(result.errors).toBeUndefined();
    expect(result.data).toEqual({ book: null });
  });
});

describe("filter options", () => {
  it("lists genres, languages and formats, most common first", async () => {
    const result = await execute(`{ genres languages bookFormats }`);

    expect(result.errors).toBeUndefined();
    expect(result.data).toEqual({
      genres: ["Fantasy", "Classics", "Romance", "Science Fiction"],
      languages: ["English", "French"],
      bookFormats: ["Paperback", "Hardcover"],
    });
  });
});
