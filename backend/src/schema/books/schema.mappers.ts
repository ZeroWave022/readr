import type { SelectBook } from "~/db/schema/books";

// Resolvers return the DB row for a book.
// The genres are resolved by the Book field resolver instead
export type BookMapper = SelectBook;
