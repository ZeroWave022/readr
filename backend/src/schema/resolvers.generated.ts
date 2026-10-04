/* This file was automatically generated. DO NOT UPDATE MANUALLY. */
    import type   { Resolvers } from './types.generated';
    import    { searchBooks as Query_searchBooks } from './books/resolvers/Query/searchBooks';
import    { Book } from './books/resolvers/Book';
    export const resolvers: Resolvers = {
      Query: { searchBooks: Query_searchBooks },
      
      
      Book: Book
    }