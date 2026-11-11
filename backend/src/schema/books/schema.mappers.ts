import type { SelectBook } from "~/db/schema/books";

// Resolvers return the DB row for a book.
// The genres are resolved by the Book field resolver instead
type BookMapper = SelectBook;

export { type BookMapper };
