/* This file was automatically generated. DO NOT UPDATE MANUALLY. */
    import type   { Resolvers } from './types.generated';
    import    { books as Query_books } from './books/resolvers/Query/books';
import    { Book } from './books/resolvers/Book';
    export const resolvers: Resolvers = {
      Query: { books: Query_books },
      
      
      Book: Book
    }