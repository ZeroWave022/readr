/* This file was automatically generated. DO NOT UPDATE MANUALLY. */
    import type   { Resolvers } from './types.generated';
    import    { book as Query_book } from './books/resolvers/Query/book';
import    { bookFormats as Query_bookFormats } from './books/resolvers/Query/bookFormats';
import    { favoriteBookIds as Query_favoriteBookIds } from './favorites/resolvers/Query/favoriteBookIds';
import    { favoriteBooks as Query_favoriteBooks } from './favorites/resolvers/Query/favoriteBooks';
import    { favoriteGenres as Query_favoriteGenres } from './favorites/resolvers/Query/favoriteGenres';
import    { genres as Query_genres } from './books/resolvers/Query/genres';
import    { languages as Query_languages } from './books/resolvers/Query/languages';
import    { searchBooks as Query_searchBooks } from './books/resolvers/Query/searchBooks';
import    { addFavoriteBook as Mutation_addFavoriteBook } from './favorites/resolvers/Mutation/addFavoriteBook';
import    { removeFavoriteBook as Mutation_removeFavoriteBook } from './favorites/resolvers/Mutation/removeFavoriteBook';
import    { Book } from './books/resolvers/Book';
import    { BookSearchResult } from './books/resolvers/BookSearchResult';
    export const resolvers: Resolvers = {
      Query: { book: Query_book,bookFormats: Query_bookFormats,favoriteBookIds: Query_favoriteBookIds,favoriteBooks: Query_favoriteBooks,favoriteGenres: Query_favoriteGenres,genres: Query_genres,languages: Query_languages,searchBooks: Query_searchBooks },
      Mutation: { addFavoriteBook: Mutation_addFavoriteBook,removeFavoriteBook: Mutation_removeFavoriteBook },
      
      Book: Book,
BookSearchResult: BookSearchResult
    }