/* This file was automatically generated. DO NOT UPDATE MANUALLY. */
    import type   { Resolvers } from './types.generated';
    import    { book as Query_book } from './books/resolvers/Query/book';
import    { bookFacets as Query_bookFacets } from './books/resolvers/Query/bookFacets';
import    { bookFormats as Query_bookFormats } from './books/resolvers/Query/bookFormats';
import    { bookReviews as Query_bookReviews } from './reviews/resolvers/Query/bookReviews';
import    { favoriteBookIds as Query_favoriteBookIds } from './favorites/resolvers/Query/favoriteBookIds';
import    { favoriteBooks as Query_favoriteBooks } from './favorites/resolvers/Query/favoriteBooks';
import    { favoriteGenres as Query_favoriteGenres } from './favorites/resolvers/Query/favoriteGenres';
import    { genres as Query_genres } from './books/resolvers/Query/genres';
import    { languages as Query_languages } from './books/resolvers/Query/languages';
import    { myReview as Query_myReview } from './reviews/resolvers/Query/myReview';
import    { myReviews as Query_myReviews } from './reviews/resolvers/Query/myReviews';
import    { searchBooks as Query_searchBooks } from './books/resolvers/Query/searchBooks';
import    { addFavoriteBook as Mutation_addFavoriteBook } from './favorites/resolvers/Mutation/addFavoriteBook';
import    { deleteReview as Mutation_deleteReview } from './reviews/resolvers/Mutation/deleteReview';
import    { removeFavoriteBook as Mutation_removeFavoriteBook } from './favorites/resolvers/Mutation/removeFavoriteBook';
import    { upsertReview as Mutation_upsertReview } from './reviews/resolvers/Mutation/upsertReview';
import    { Book } from './books/resolvers/Book';
import    { BookFacets } from './books/resolvers/BookFacets';
import    { BookSearchResult } from './books/resolvers/BookSearchResult';
import    { FacetValue } from './books/resolvers/FacetValue';
import    { Review } from './reviews/resolvers/Review';
import    { ReviewAuthor } from './reviews/resolvers/ReviewAuthor';
import    { ReviewSearchResult } from './reviews/resolvers/ReviewSearchResult';
    export const resolvers: Resolvers = {
      Query: { book: Query_book,bookFacets: Query_bookFacets,bookFormats: Query_bookFormats,bookReviews: Query_bookReviews,favoriteBookIds: Query_favoriteBookIds,favoriteBooks: Query_favoriteBooks,favoriteGenres: Query_favoriteGenres,genres: Query_genres,languages: Query_languages,myReview: Query_myReview,myReviews: Query_myReviews,searchBooks: Query_searchBooks },
      Mutation: { addFavoriteBook: Mutation_addFavoriteBook,deleteReview: Mutation_deleteReview,removeFavoriteBook: Mutation_removeFavoriteBook,upsertReview: Mutation_upsertReview },
      
      Book: Book,
BookFacets: BookFacets,
BookSearchResult: BookSearchResult,
FacetValue: FacetValue,
Review: Review,
ReviewAuthor: ReviewAuthor,
ReviewSearchResult: ReviewSearchResult
    }