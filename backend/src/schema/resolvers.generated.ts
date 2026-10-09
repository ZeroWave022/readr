/* This file was automatically generated. DO NOT UPDATE MANUALLY. */
    import type   { Resolvers } from './types.generated';
    import    { book as Query_book } from './books/resolvers/Query/book';
import    { searchBooks as Query_searchBooks } from './books/resolvers/Query/searchBooks';
import    { Book } from './books/resolvers/Book';
import    { BookSearchResult } from './books/resolvers/BookSearchResult';
    export const resolvers: Resolvers = {
      Query: { book: Query_book,searchBooks: Query_searchBooks },
      
      
      Book: Book,
BookSearchResult: BookSearchResult
    }