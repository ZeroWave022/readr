/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type BookSortField =
  | 'ID'
  | 'NUM_RATINGS'
  | 'PAGES'
  | 'PUBLISH_YEAR'
  | 'RATING'
  | 'RELEVANCE'
  | 'TITLE';

export type SortDirection =
  | 'ASC'
  | 'DESC';

export type BookQueryVariables = Exact<{
  id: number;
}>;


export type BookQuery = { book: { __typename: 'Book', id: number, isbn: string, title: string, author: string, language: string | null, publishYear: number | null, coverImgUrl: string | null, description: string | null, rating: number | null, numRatings: number | null } | null };

export type BookFacetsQueryVariables = Exact<{
  query?: string | null | undefined;
  genres?: Array<string> | string | null | undefined;
  language?: string | null | undefined;
  bookFormat?: string | null | undefined;
  minPages?: number | null | undefined;
  maxPages?: number | null | undefined;
  minRatings?: number | null | undefined;
}>;


export type BookFacetsQuery = { bookFacets: { __typename: 'BookFacets', genres: Array<{ __typename: 'FacetValue', value: string, count: number }>, languages: Array<{ __typename: 'FacetValue', value: string, count: number }>, bookFormats: Array<{ __typename: 'FacetValue', value: string, count: number }> } };

export type BookFiltersQueryVariables = Exact<{ [key: string]: never; }>;


export type BookFiltersQuery = { genres: Array<string>, languages: Array<string> };

export type FavoriteBooksQueryVariables = Exact<{
  limit: number;
  offset: number;
}>;


export type FavoriteBooksQuery = { favoriteGenres: Array<string>, favoriteBooks: { __typename: 'BookSearchResult', totalCount: number, books: Array<{ __typename: 'Book', id: number, title: string, author: string, publishYear: number | null, coverImgUrl: string | null, rating: number | null, numRatings: number | null }> } };

export type FavoriteBookIdsQueryVariables = Exact<{ [key: string]: never; }>;


export type FavoriteBookIdsQuery = { favoriteBookIds: Array<number> };

export type AddFavoriteBookMutationVariables = Exact<{
  bookId: number;
}>;


export type AddFavoriteBookMutation = { addFavoriteBook: { __typename: 'Book', id: number } };

export type RemoveFavoriteBookMutationVariables = Exact<{
  bookId: number;
}>;


export type RemoveFavoriteBookMutation = { removeFavoriteBook: boolean };

export type BookReviewsQueryVariables = Exact<{
  bookId: number;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type BookReviewsQuery = { bookReviews: { __typename: 'ReviewSearchResult', totalCount: number, reviews: Array<{ __typename: 'Review', id: number, rating: number, comment: string | null, createdAt: string, user: { __typename: 'ReviewAuthor', id: string, name: string } }> } };

export type MyReviewQueryVariables = Exact<{
  bookId: number;
}>;


export type MyReviewQuery = { myReview: { __typename: 'Review', id: number, rating: number, comment: string | null, updatedAt: string } | null };

export type MyReviewsQueryVariables = Exact<{
  limit?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type MyReviewsQuery = { myReviews: { __typename: 'ReviewSearchResult', totalCount: number, reviews: Array<{ __typename: 'Review', id: number, rating: number, comment: string | null, createdAt: string, book: { __typename: 'Book', id: number, title: string } }> } };

export type UpsertReviewMutationVariables = Exact<{
  bookId: number;
  rating: number;
  comment?: string | null | undefined;
}>;


export type UpsertReviewMutation = { upsertReview: { __typename: 'Review', id: number, book: { __typename: 'Book', id: number, rating: number | null, numRatings: number | null } } };

export type DeleteReviewMutationVariables = Exact<{
  bookId: number;
}>;


export type DeleteReviewMutation = { deleteReview: { __typename: 'Book', id: number, rating: number | null, numRatings: number | null } };

export type SearchBooksQueryVariables = Exact<{
  query?: string | null | undefined;
  fuzzy?: boolean;
  genres?: Array<string> | string | null | undefined;
  language?: string | null | undefined;
  bookFormat?: string | null | undefined;
  minPages?: number | null | undefined;
  maxPages?: number | null | undefined;
  minRatings?: number | null | undefined;
  sortBy?: BookSortField;
  sortDirection?: SortDirection;
  limit: number;
  offset: number;
}>;


export type SearchBooksQuery = { searchBooks: { __typename: 'BookSearchResult', totalCount: number, books: Array<{ __typename: 'Book', id: number, title: string, author: string, publishYear: number | null, coverImgUrl: string | null, rating: number | null, numRatings: number | null }> } };
