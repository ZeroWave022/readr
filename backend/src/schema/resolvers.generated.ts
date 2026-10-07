/* This file was automatically generated. DO NOT UPDATE MANUALLY. */
    import type   { Resolvers } from './types.generated.ts';
    import    { books as Query_books } from './books/resolvers/Query/books.ts';
import    { Book } from './books/resolvers/Book.ts';
    export const resolvers: Resolvers = {
      Query: { books: Query_books },
      
      
      Book: Book
    }