import type { SelectBook } from "~/db/schema/books";
import type { BookFilterArgs } from "~/schema/books/bookFilter";

// Resolvers return the DB row for a book.
// The genres are resolved by the Book field resolver instead
type BookMapper = SelectBook;

// bookFacets returns its arguments, and each list is counted by the BookFacets
// field resolvers. That way only the lists a query asks for are counted
type BookFacetsMapper = BookFilterArgs;

export { type BookMapper, type BookFacetsMapper };
